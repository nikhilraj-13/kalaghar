import mongoose from 'mongoose';
import { Product, CATEGORIES } from '../models/Product.js';
import { bad } from '../utils/ApiError.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findOwnedProductOrThrow(id, sellerId) {
  if (!mongoose.isValidObjectId(id)) {
    throw bad('Product not found.', 404);
  }
  const product = await Product.findById(id);
  if (!product) {
    throw bad('Product not found.', 404);
  }
  if (sellerId && product.seller.toString() !== sellerId) {
    throw bad('You can only modify your own products.', 403);
  }
  return product;
}

export async function listProducts({ q = '', category = '', sort = 'new' }) {
  const filter = {};
  const trimmedCategory = String(category).trim();
  const trimmedQuery = String(q).trim();

  if (trimmedCategory && trimmedCategory !== 'All') {
    if (!CATEGORIES.includes(trimmedCategory)) {
      throw bad('Invalid category filter.', 400);
    }
    filter.category = trimmedCategory;
  }

  if (trimmedQuery) {
    const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
    filter.$or = [{ name: regex }, { sellerName: regex }, { category: regex }];
  }

  let sortObj = { createdAt: -1 };
  if (sort === 'lo') {
    sortObj = { price: 1, createdAt: -1 };
  } else if (sort === 'hi') {
    sortObj = { price: -1, createdAt: -1 };
  }

  return Product.find(filter).sort(sortObj).limit(100).lean();
}

export async function listSellerProducts(sellerId) {
  return Product.find({ seller: sellerId }).sort({ createdAt: -1 }).lean();
}

export async function getProductById(id) {
  return findOwnedProductOrThrow(id, null);
}

export async function createProduct(data, user) {
  const name = typeof data?.name === 'string' ? data.name.trim() : '';
  const category =
    typeof data?.category === 'string' ? data.category.trim() : '';
  const price = Number(data?.price);
  const stock = Number(data?.stock);
  const story = typeof data?.story === 'string' ? data.story.trim() : '';
  const image = typeof data?.image === 'string' ? data.image.trim() : '';
  const handmadeConfirmed = data?.handmadeConfirmed === true;

  if (!handmadeConfirmed) {
    throw bad('You must confirm this item is handmade.', 400);
  }
  if (name.length < 3 || name.length > 60) {
    throw bad('Product name must be 3–60 characters.', 400);
  }
  if (!CATEGORIES.includes(category)) {
    throw bad('Please choose a valid craft category.', 400);
  }
  if (!Number.isFinite(price) || price < 1 || price > 500000) {
    throw bad('Price must be between ₹1 and ₹5,00,000.', 400);
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 9999) {
    throw bad('Stock must be a whole number between 0 and 9999.', 400);
  }
  if (story.length < 10 || story.length > 300) {
    throw bad('Maker story must be 10–300 characters.', 400);
  }

  return Product.create({
    name,
    category,
    price: Math.round(price),
    stock,
    story,
    image,
    seller: user.id,
    sellerName: user.name,
    handmadeConfirmed: true,
  });
}

export async function updateProduct(id, data, sellerId) {
  const product = await findOwnedProductOrThrow(id, sellerId);

  if (data?.name !== undefined) {
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    if (name.length < 3 || name.length > 60) {
      throw bad('Product name must be 3–60 characters.', 400);
    }
    product.name = name;
  }

  if (data?.price !== undefined) {
    const price = Number(data.price);
    if (!Number.isFinite(price) || price < 1 || price > 500000) {
      throw bad('Price must be between ₹1 and ₹5,00,000.', 400);
    }
    product.price = Math.round(price);
  }

  if (data?.stock !== undefined) {
    const stock = Number(data.stock);
    if (!Number.isInteger(stock) || stock < 0 || stock > 9999) {
      throw bad('Stock must be a whole number between 0 and 9999.', 400);
    }
    product.stock = stock;
  }

  if (data?.story !== undefined) {
    const story = typeof data.story === 'string' ? data.story.trim() : '';
    if (story.length < 10 || story.length > 300) {
      throw bad('Maker story must be 10–300 characters.', 400);
    }
    product.story = story;
  }

  await product.save();
  return product;
}

export async function deleteProduct(id, sellerId) {
  const product = await findOwnedProductOrThrow(id, sellerId);
  await product.deleteOne();
}
