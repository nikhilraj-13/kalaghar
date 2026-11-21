import {
  listProducts,
  listSellerProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/productService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAll = asyncHandler(async (req, res) => {
  const products = await listProducts(req.query);
  res.json({ products });
});

export const getMine = asyncHandler(async (req, res) => {
  const products = await listSellerProducts(req.user.id);
  res.json({ products });
});

export const getOne = asyncHandler(async (req, res) => {
  const product = await getProductById(req.params.id);
  res.json({ product });
});

export const create = asyncHandler(async (req, res) => {
  const product = await createProduct(req.body, req.user);
  res.status(201).json({ product });
});

export const update = asyncHandler(async (req, res) => {
  const product = await updateProduct(req.params.id, req.body, req.user.id);
  res.json({ product });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteProduct(req.params.id, req.user.id);
  res.json({ ok: true });
});
