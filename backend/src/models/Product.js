import mongoose from 'mongoose';

export const CATEGORIES = [
  'Pottery',
  'Textiles',
  'Woodcraft',
  'Jewellery',
  'Home Decor',
];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required.'],
      trim: true,
      minlength: [3, 'Product name must be at least 3 characters.'],
      maxlength: [60, 'Product name cannot exceed 60 characters.'],
    },
    category: {
      type: String,
      enum: {
        values: CATEGORIES,
        message: 'Invalid craft category.',
      },
      required: [true, 'Category is required.'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required.'],
      min: [1, 'Price must be at least ₹1.'],
      max: [500000, 'Price cannot exceed ₹5,00,000.'],
    },
    stock: {
      type: Number,
      required: [true, 'Stock is required.'],
      min: [0, 'Stock cannot be negative.'],
      max: [9999, 'Stock cannot exceed 9999.'],
    },
    story: {
      type: String,
      required: [true, 'Maker story is required.'],
      trim: true,
      minlength: [10, 'Story must be at least 10 characters.'],
      maxlength: [300, 'Story cannot exceed 300 characters.'],
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sellerName: {
      type: String,
      required: true,
      trim: true,
    },
    handmadeConfirmed: {
      type: Boolean,
      required: true,
      validate: {
        validator: (v) => v === true,
        message: 'You must confirm the item is handmade.',
      },
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

export const Product =
  mongoose.models.Product || mongoose.model('Product', productSchema);
