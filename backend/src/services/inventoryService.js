import { Product } from '../models/Product.js';
import { AppError } from '../utils/apiResponse.js';

/**
 * Atomically deducts stock for every item in an order.
 * If any item fails stock check, rolls back all previously deducted items in this batch.
 */
export const deductOrderStock = async (items) => {
  const deducted = [];

  try {
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isPublished) {
        throw new AppError(`Product "${item.name}" is no longer available.`, 400);
      }

      if (product.variants && product.variants.length > 0) {
        const updated = await Product.findOneAndUpdate(
          {
            _id: item.product,
            variants: {
              $elemMatch: {
                size: item.size,
                color: item.color,
                stock: { $gte: item.quantity },
              },
            },
          },
          {
            $inc: {
              'variants.$.stock': -item.quantity,
              totalStock: -item.quantity,
              soldCount: item.quantity,
            },
          },
          { new: true }
        );

        if (!updated) {
          throw new AppError(
            `Insufficient stock for "${product.name}" (${item.size} / ${item.color}).`,
            400
          );
        }
        deducted.push({ ...item, hasVariants: true });
      } else {
        const updated = await Product.findOneAndUpdate(
          {
            _id: item.product,
            totalStock: { $gte: item.quantity },
          },
          {
            $inc: {
              totalStock: -item.quantity,
              soldCount: item.quantity,
            },
          },
          { new: true }
        );

        if (!updated) {
          throw new AppError(`Insufficient stock for "${product.name}".`, 400);
        }
        deducted.push({ ...item, hasVariants: false });
      }
    }
  } catch (err) {
    // Rollback any partial deductions
    for (const d of deducted) {
      if (d.hasVariants) {
        await Product.updateOne(
          {
            _id: d.product,
            'variants.size': d.size,
            'variants.color': d.color,
          },
          {
            $inc: {
              'variants.$.stock': d.quantity,
              totalStock: d.quantity,
              soldCount: -d.quantity,
            },
          }
        );
      } else {
        await Product.updateOne(
          { _id: d.product },
          {
            $inc: {
              totalStock: d.quantity,
              soldCount: -d.quantity,
            },
          }
        );
      }
    }
    throw err;
  }
};

/**
 * Restores stock when an order is cancelled.
 */
export const restoreOrderStock = async (items) => {
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) continue;

    if (product.variants && product.variants.length > 0) {
      const res = await Product.updateOne(
        {
          _id: item.product,
          'variants.size': item.size,
          'variants.color': item.color,
        },
        {
          $inc: {
            'variants.$.stock': item.quantity,
            totalStock: item.quantity,
            soldCount: -item.quantity,
          },
        }
      );
      if (res.matchedCount === 0) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { totalStock: item.quantity, soldCount: -item.quantity } }
        );
      }
    } else {
      await Product.updateOne(
        { _id: item.product },
        {
          $inc: {
            totalStock: item.quantity,
            soldCount: -item.quantity,
          },
        }
      );
    }
  }
};
