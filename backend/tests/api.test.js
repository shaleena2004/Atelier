import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key_for_atelier_unit_tests_32chars';

import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Product } from '../src/models/Product.js';
import { Category } from '../src/models/Category.js';
import { Collection } from '../src/models/Collection.js';
import { Coupon } from '../src/models/Coupon.js';
import { StoreSettings } from '../src/models/StoreSettings.js';

let mongod;
let customerToken;
let adminToken;
let createdProductId;
let createdOrderId;

describe('ATELIER Backend API & Security Suite', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);

    await StoreSettings.create({
      key: 'default',
      defaultDeliveryFee: 650,
      freeDeliveryThreshold: 25000,
    });

    await User.create({
      name: 'Atelier Admin',
      email: 'admin@atelier.test',
      password: 'AdminPassword123!',
      role: 'ADMIN',
    });

    await Coupon.create({
      code: 'TEST10',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderAmount: 1000,
      isActive: true,
    });
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it('GET /api/health returns operational status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('POST /api/auth/register creates CUSTOMER and ignores privilege escalation', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Amaya Perera',
      email: 'amaya@example.com',
      password: 'Password123!',
      role: 'ADMIN', // attempt privilege escalation
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.role, 'CUSTOMER');
    customerToken = res.body.data.token;
  });

  it('Customer cannot access admin endpoints or admin login', async () => {
    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(dashRes.status, 403);

    const adminLoginRes = await request(app).post('/api/auth/admin/login').send({
      email: 'amaya@example.com',
      password: 'Password123!',
    });
    assert.equal(adminLoginRes.status, 403);
  });

  it('Admin can sign in via /api/auth/admin/login', async () => {
    const res = await request(app).post('/api/auth/admin/login').send({
      email: 'admin@atelier.test',
      password: 'AdminPassword123!',
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.role, 'ADMIN');
    adminToken = res.body.data.token;
  });

  it('Admin can create category, collection, and product; public can view it', async () => {
    const catRes = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dresses' });
    assert.equal(catRes.status, 201);

    const colRes = await request(app)
      .post('/api/admin/collections')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Evening Drape', season: 'AW26' });
    assert.equal(colRes.status, 201);

    const prodRes = await request(app)
      .post('/api/admin/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Silk Bias Dress',
        sku: 'ATL-TEST-01',
        description: 'Pure mulberry silk slip dress.',
        sellingPrice: 20000,
        category: catRes.body.data._id,
        collectionRef: colRes.body.data._id,
        sizes: ['S', 'M'],
        colors: [{ name: 'Ivory', hex: '#FAF7F2' }],
        variants: [
          { size: 'S', color: 'Ivory', stock: 3, sku: 'ATL-TEST-01-S' },
          { size: 'M', color: 'Ivory', stock: 2, sku: 'ATL-TEST-01-M' },
        ],
        isPublished: true,
      });

    assert.equal(prodRes.status, 201);
    assert.equal(prodRes.body.data.totalStock, 5);
    createdProductId = prodRes.body.data._id;

    const listRes = await request(app).get('/api/products');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
  });

  it('Checkout calculates server-side totals, applies coupon, and deducts stock atomically', async () => {
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        customerInfo: {
          fullName: 'Amaya Perera',
          email: 'amaya@example.com',
          phone: '0771234567',
        },
        shippingAddress: {
          addressLine: '12 Rosmead Place',
          city: 'Colombo 07',
          postalCode: '00700',
        },
        items: [
          {
            product: createdProductId,
            size: 'S',
            color: 'Ivory',
            quantity: 2,
          },
        ],
        couponCode: 'TEST10',
        paymentMethod: 'CASH_ON_DELIVERY',
      });

    assert.equal(orderRes.status, 201);
    // 2 * 20000 = 40000; 10% coupon = 4000; discounted = 36000 >= 25000 => free delivery (0)
    assert.equal(orderRes.body.data.subtotal, 40000);
    assert.equal(orderRes.body.data.discountAmount, 4000);
    assert.equal(orderRes.body.data.deliveryFee, 0);
    assert.equal(orderRes.body.data.totalAmount, 36000);
    createdOrderId = orderRes.body.data._id;

    const updatedProd = await Product.findById(createdProductId);
    const sVariant = updatedProd.variants.find((v) => v.size === 'S');
    assert.equal(sVariant.stock, 1);
    assert.equal(updatedProd.totalStock, 3);
  });

  it('Prevents overselling when requested quantity exceeds available stock', async () => {
    const oversellRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        customerInfo: {
          fullName: 'Amaya Perera',
          email: 'amaya@example.com',
          phone: '0771234567',
        },
        shippingAddress: {
          addressLine: '12 Rosmead Place',
          city: 'Colombo 07',
          postalCode: '00700',
        },
        items: [
          {
            product: createdProductId,
            size: 'S',
            color: 'Ivory',
            quantity: 2, // Only 1 left!
          },
        ],
        paymentMethod: 'CASH_ON_DELIVERY',
      });

    assert.equal(oversellRes.status, 400);
  });

  it('Admin cancelling order restores inventory stock', async () => {
    const cancelRes = await request(app)
      .patch(`/api/admin/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Cancelled', note: 'Customer requested cancellation' });

    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.status, 'Cancelled');

    const restoredProd = await Product.findById(createdProductId);
    const sVariant = restoredProd.variants.find((v) => v.size === 'S');
    assert.equal(sVariant.stock, 3);
    assert.equal(restoredProd.totalStock, 5);
  });

  it('Customer account profile, address, wishlist, and order history work', async () => {
    const profRes = await request(app)
      .put('/api/account/profile')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ name: 'Amaya S. Perera', phone: '0771234567' });
    assert.equal(profRes.status, 200);

    const addrRes = await request(app)
      .post('/api/account/addresses')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        label: 'Home',
        fullName: 'Amaya Perera',
        phone: '0771234567',
        addressLine: '12 Rosmead Place',
        city: 'Colombo',
        postalCode: '00700',
      });
    assert.equal(addrRes.status, 201);

    const wishRes = await request(app)
      .post('/api/wishlist/toggle')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: createdProductId });
    assert.equal(wishRes.status, 200);
    assert.equal(wishRes.body.data.action, 'added');

    const ordersRes = await request(app)
      .get('/api/orders/my-orders')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(ordersRes.status, 200);
    assert.equal(ordersRes.body.data.length, 1);
  });

  it('Rejects invalid checkout payload', async () => {
    const res = await request(app).post('/api/orders').send({
      customerInfo: { fullName: 'A', email: 'not-an-email', phone: '12' },
      shippingAddress: { addressLine: 'x', city: 'y', postalCode: '1' },
      items: [],
    });
    assert.equal(res.status, 400);
  });

  it('Admin can switch active season and non-admins are blocked', async () => {
    const s1 = await request(app)
      .post('/api/admin/collections')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Spring / Summer 2027', season: 'SS27', status: 'ACTIVE' });
    assert.equal(s1.status, 201);

    const s2 = await request(app)
      .post('/api/admin/collections')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Autumn / Winter 2027', season: 'AW27', status: 'UPCOMING' });
    assert.equal(s2.status, 201);

    // Customer cannot activate a season
    const forbidden = await request(app)
      .patch(`/api/admin/collections/${s2.body.data._id}/activate`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(forbidden.status, 403);

    // Admin switches active season to s2
    const switchRes = await request(app)
      .patch(`/api/admin/collections/${s2.body.data._id}/activate`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(switchRes.status, 200);
    assert.equal(switchRes.body.data.status, 'ACTIVE');

    const activeRes = await request(app).get('/api/collections/active');
    assert.equal(activeRes.status, 200);
    assert.equal(activeRes.body.data.season.name, 'Autumn / Winter 2027');
  });
});
