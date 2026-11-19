import mongoose from 'mongoose';

export const PAYMENT_METHODS = ['COD', 'UPI', 'Card'];
export const ORDER_STATUSES = ['Placed', 'Shipped', 'Delivered'];

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 1 },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    buyerName: {
      type: String,
      required: true,
      trim: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Order must contain at least one item.',
      },
    },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0 },
    address: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      line: { type: String, required: true, trim: true },
      pin: { type: String, required: true, trim: true },
    },
    payment: {
      type: String,
      enum: {
        values: PAYMENT_METHODS,
        message: 'Payment must be COD, UPI, or Card.',
      },
      required: true,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Placed',
    },
  },
  { timestamps: true }
);

export const Order =
  mongoose.models.Order || mongoose.model('Order', orderSchema);
