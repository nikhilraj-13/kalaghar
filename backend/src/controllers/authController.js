import {
  registerUser,
  loginUser,
  switchUserRole,
  updateUserProfile,
} from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  res.json(result);
});

export const switchRole = asyncHandler(async (req, res) => {
  const result = await switchUserRole(req.user.id, req.body?.role);
  res.json(result);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const result = await updateUserProfile(req.user.id, req.body);
  res.json(result);
});
