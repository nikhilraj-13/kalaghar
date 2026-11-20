import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { Order, PAYMENT_METHODS } from '../models/Order.js';
import { bad } from '../utils/ApiError.js';

const PHONE_RE = /^[6-9]\d{9}$/;
const PIN_RE = /^[1-9]\d{5}$/;

const NEXT_STATUS = {
  Placed: 'Shipped',
  Shipped: 'Delivered',
};

async function restoreStock(decremented) {
  for (const entry of decremented) {
    try {
      await Product.updateOne(
        { _id: entry.productId },
        { $inc: { stock: entry.qty } }
      );
    } catch (restoreErr) {
      console.error('Failed to restore stock for', entry.productId, restoreErr);
    }
  }
}

export async function listOrdersForUser(user) {
  if (user.role === 'buyer') {
    return Order.find({ buyer: user.id }).sort({ createdAt: -1 }).lean();
  }

  const rawOrders = await Order.find({ 'items.seller': user.id })
    .sort({ createdAt: -1 })
    .lean();

  return rawOrders.map((order) => ({
    ...order,
    items: order.items.filter((item) => item.seller.toString() === user.id),
  }));
}

export async function createOrder(data, user) {
  if (!Array.isArray(data?.items) || data.items.length === 0) {
    throw bad('Your cart is empty.', 400);
  }

  const address = data.address || {};
  const name = typeof address.name === 'string' ? address.name.trim() : '';
  const phone = typeof address.phone === 'string' ? address.phone.trim() : '';
  const line = typeof address.line === 'string' ? address.line.trim() : '';
  const pin = typeof address.pin === 'string' ? address.pin.trim() : '';
  const payment = data.payment;

  if (name.length < 2) {
    throw bad('Recipient name must be at least 2 characters.', 400);
  }
  if (!PHONE_RE.test(phone)) {
    throw bad('Enter a valid 10-digit Indian mobile number.', 400);
  }
  if (line.length < 8) {
    throw bad('Delivery address must be at least 8 characters.', 400);
  }
  if (!PIN_RE.test(pin)) {
    throw bad('Enter a valid 6-digit PIN code.', 400);
  }
  if (!PAYMENT_METHODS.includes(payment)) {
    throw bad('Select a valid payment method (COD, UPI, or Card).', 400);
  }

  const merged = new Map();
  for (const item of data.items) {
    const productId = String(item?.productId || '');
    const qty = Number(item?.qty);
    if (!mongoose.isValidObjectId(productId)) {
      throw bad('Invalid product in cart.', 400);
    }
    if (!Number.isInteger(qty) || qty < 1) {
      throw bad('Item quantity must be at least 1.', 400);
    }
    merged.set(productId, (merged.get(productId) || 0) + qty);
  }

  const decremented = [];
  const orderItems = [];

  for (const [productId, qty] of merged.entries()) {
    const product = await Product.findOneAndUpdate(
      { _id: productId, stock: { $gte: qty } },
      { $inc: { stock: -qty } },
      { new: true }
    );

    if (!product) {
      await restoreStock(decremented);
      throw bad('One or more items are sold out or too little stock.', 409);
    }

    decremented.push({ productId, qty });
    orderItems.push({
      product: product._id,
      name: product.name,
      qty,
      price: product.price,
      seller: product.seller,
    });
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const shipping = subtotal >= 999 ? 0 : 60;

  try {
    return await Order.create({
      buyer: user.id,
      buyerName: user.name,
      items: orderItems,
      subtotal,
      shipping,
      address: { name, phone, line, pin },
      payment,
      status: 'Placed',
    });
  } catch (err) {
    await restoreStock(decremented);
    throw err;
  }
}

export async function advanceOrderStatus(orderId, sellerId) {
  if (!mongoose.isValidObjectId(orderId)) {
    throw bad('Order not found.', 404);
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw bad('Order not found.', 404);
  }

  const hasSellerItem = order.items.some(
    (item) => item.seller.toString() === sellerId
  );
  if (!hasSellerItem) {
    throw bad('You do not have items in this order.', 403);
  }

  const next = NEXT_STATUS[order.status];
  if (!next) {
    throw bad('Order is already delivered.', 400);
  }

  order.status = next;
  await order.save();

  return {
    ...order.toObject(),
    items: order.items.filter((item) => item.seller.toString() === sellerId),
  };
}
