# ATELIER — Luxury Fashion E-Commerce Platform

A full-stack luxury women's fashion e-commerce platform built with **React, Vite, Tailwind CSS, Node.js, Express, and MongoDB (Mongoose)**, featuring an editorial customer storefront and a separate executive admin dashboard.

---

## Project Structure

```text
Atelier/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment, MongoDB, Cloudinary configuration
│   │   ├── controllers/     # Route handlers (auth, products, orders, admin, cart, wishlist)
│   │   ├── middleware/      # JWT auth, role guard, Zod validation, Multer upload, rate limiters
│   │   ├── models/          # Mongoose schemas (User, Product, Category, Collection, Order, Cart, Wishlist, Coupon, NewsletterSubscriber, StoreSettings)
│   │   ├── routes/          # Express REST API routes
│   │   ├── scripts/         # Seed script (initial admin, categories, collections, sample products)
│   │   ├── services/        # Atomic inventory, Cloudinary/local image upload, Nodemailer emails
│   │   ├── utils/           # Response helpers and slug/order-number generators
│   │   ├── validators/      # Zod request validation schemas
│   │   ├── app.js           # Express application setup
│   │   └── server.js        # HTTP server & DB connection entry point
│   ├── tests/               # API, auth, role guard, inventory, and checkout tests
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── admin/           # Separate Admin Executive Suite (/admin)
│   │   ├── components/      # Reusable UI, Header, Footer, ProductCard, ProtectedRoute
│   │   ├── context/         # AuthContext, CartContext, WishlistContext, ToastContext
│   │   ├── layouts/         # StorefrontLayout
│   │   ├── pages/           # Storefront, Auth, Account, and Info pages
│   │   ├── services/        # Axios API client
│   │   └── utils/           # LKR currency & date formatters
│   └── .env.example
└── README.md
```

---

## Prerequisites

- **Node.js** v20+ (`v20.18.0` verified)
- **npm** v10+ (`10.8.2` verified)
- **MongoDB Atlas** account (or local MongoDB instance)

---

## Setup & Installation

### 1. Configure Environment Variables

**Backend (`backend/.env`):**
```bash
cd ~/Documents/Atelier/backend
cp .env.example .env
```
Edit `backend/.env` and set:
- `MONGODB_URI`: Your MongoDB Atlas connection string.
- `JWT_SECRET`: A strong random string (32+ characters).
- `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Credentials for the initial admin account.
- *(Optional)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (if omitted, uploads save locally to `backend/uploads/`).
- *(Optional)* `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` (if omitted, emails log cleanly to the server console).

**Frontend (`frontend/.env`):**
```bash
cd ~/Documents/Atelier/frontend
cp .env.example .env
```
Set `VITE_API_URL=http://localhost:5000/api` for local development.

### 2. Install Dependencies

```bash
cd ~/Documents/Atelier/backend && npm install
cd ~/Documents/Atelier/frontend && npm install
```

### 3. Seed Initial Admin & Sample Catalog

Ensure `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are set in `backend/.env`, then run:

```bash
cd ~/Documents/Atelier/backend
npm run seed
```

### 4. Run Development Servers

Terminal 1 (Backend):
```bash
cd ~/Documents/Atelier/backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd ~/Documents/Atelier/frontend
npm run dev
```

- Storefront: `http://localhost:5173`
- Admin Portal: `http://localhost:5173/admin/login`

---

## Testing & Production Build

Run the backend API, security, and inventory test suite:
```bash
cd ~/Documents/Atelier/backend
npm test
```

Build the frontend for production:
```bash
cd ~/Documents/Atelier/frontend
npm run build
```

---

## Deployment

### Frontend (Vercel)
1. Import `frontend/` as the root directory on Vercel.
2. Set `VITE_API_URL` to your deployed backend URL (e.g. `https://atelier-api.onrender.com/api`).
3. Build command: `npm run build` | Output directory: `dist`.

### Backend (Render)
1. Deploy `backend/` as a Web Service on Render.
2. Build command: `npm install` | Start command: `npm start`.
3. Set all environment variables from `backend/.env.example`, including `NODE_ENV=production`, `COOKIE_SECURE=true`, `CLIENT_URL=https://your-vercel-domain.vercel.app`, and `MONGODB_URI`.
