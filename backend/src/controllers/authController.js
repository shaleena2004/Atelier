import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { AppError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { sendPasswordResetEmail, sendWelcomeEmail } from '../services/emailService.js';

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

const setAuthCookie = (res, token) => {
  res.cookie('atelier_token', token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  addresses: user.addresses,
  createdAt: user.createdAt,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  // Strictly enforce CUSTOMER role on public registration
  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: 'CUSTOMER',
  });

  const token = signToken(user);
  setAuthCookie(res, token);

  sendWelcomeEmail(user).catch(() => {});

  return sendSuccess(res, 201, 'Account created successfully.', {
    user: sanitizeUser(user),
    token,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated.', 403);
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  return sendSuccess(res, 200, 'Signed in successfully.', {
    user: sanitizeUser(user),
    token,
  });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid administrator credentials.', 401);
  }

  if (user.role !== 'ADMIN') {
    throw new AppError('Access denied. Administrator privileges required.', 403);
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  return sendSuccess(res, 200, 'Admin authenticated successfully.', {
    user: sanitizeUser(user),
    token,
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('atelier_token', {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? 'none' : 'lax',
  });
  return sendSuccess(res, 200, 'Signed out successfully.');
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Current user fetched.', {
    user: sanitizeUser(req.user),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
    await sendPasswordResetEmail(user, resetUrl);
  }

  return sendSuccess(
    res,
    200,
    'If an account with that email exists, a password reset link has been sent.'
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Reset token is invalid or has expired.', 400);
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return sendSuccess(res, 200, 'Password reset successful. You may now sign in.');
});
