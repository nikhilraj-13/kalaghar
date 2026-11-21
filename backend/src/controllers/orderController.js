import {
  listOrdersForUser,
  createOrder,
  advanceOrderStatus,
} from '../services/orderService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const orders = await listOrdersForUser(req.user);
  res.json({ orders });
});

export const create = asyncHandler(async (req, res) => {
  const order = await createOrder(req.body, req.user);
  res.status(201).json({ order });
});

export const advanceStatus = asyncHandler(async (req, res) => {
  const order = await advanceOrderStatus(req.params.id, req.user.id);
  res.json({ order });
});
