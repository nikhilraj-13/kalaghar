import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { bad } from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;

function formatAuthResponse(user) {
  return {
    token: signToken(user),
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      avatar: user.avatar || '',
    },
  };
}

export async function registerUser(data) {
  const name = typeof data?.name === 'string' ? data.name.trim() : '';
  const email =
    typeof data?.email === 'string' ? data.email.trim().toLowerCase() : '';
  const password = typeof data?.password === 'string' ? data.password : '';
  const role = data?.role;

  if (name.length < 2) {
    throw bad('Name must be at least 2 characters.', 400);
  }
  if (!EMAIL_RE.test(email)) {
    throw bad('Please enter a valid email address.', 400);
  }
  if (password.length < 6) {
    throw bad('Password must be at least 6 characters.', 400);
  }
  if (role !== 'buyer' && role !== 'seller') {
    throw bad('Role must be buyer or seller.', 400);
  }

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw bad('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: passwordHash,
    role,
  });

  return formatAuthResponse(user);
}

export async function loginUser(data) {
  const email =
    typeof data?.email === 'string' ? data.email.trim().toLowerCase() : '';
  const password = typeof data?.password === 'string' ? data.password : '';

  if (!email || !password) {
    throw bad('Wrong email or password.', 401);
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw bad('Wrong email or password.', 401);
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw bad('Wrong email or password.', 401);
  }

  return formatAuthResponse(user);
}

export async function switchUserRole(userId, nextRole) {
  if (nextRole !== 'buyer' && nextRole !== 'seller') {
    throw bad('Role must be buyer or seller.', 400);
  }
  const user = await User.findByIdAndUpdate(
    userId,
    { role: nextRole },
    { new: true }
  );
  if (!user) {
    throw bad('Session expired. Please log in again.', 401);
  }
  return formatAuthResponse(user);
}

export async function updateUserProfile(userId, data) {
  const user = await User.findById(userId);
  if (!user) {
    throw bad('Session expired. Please log in again.', 401);
  }

  let nameChanged = false;
  if (data?.name !== undefined) {
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    if (name.length < 2) {
      throw bad('Name must be at least 2 characters.', 400);
    }
    if (name !== user.name) {
      user.name = name;
      nameChanged = true;
    }
  }

  if (data?.phone !== undefined) {
    const phone = typeof data.phone === 'string' ? data.phone.trim() : '';
    if (phone && !PHONE_RE.test(phone)) {
      throw bad('Enter a valid 10-digit Indian mobile number.', 400);
    }
    user.phone = phone;
  }

  if (data?.avatar !== undefined) {
    const avatar = typeof data.avatar === 'string' ? data.avatar.trim() : '';
    user.avatar = avatar;
  }

  await user.save();

  if (nameChanged) {
    await Product.updateMany(
      { seller: user._id },
      { $set: { sellerName: user.name } }
    );
  }

  return formatAuthResponse(user);
}
