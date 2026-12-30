import { User } from '../models/User.js';
import { AppError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone },
    { new: true, runValidators: true }
  );

  return sendSuccess(res, 200, 'Profile updated successfully.', { user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.password = newPassword;
  await user.save();

  return sendSuccess(res, 200, 'Password updated successfully.');
});

export const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }
  if (user.addresses.length === 0) {
    req.body.isDefault = true;
  }
  user.addresses.push(req.body);
  await user.save();

  return sendSuccess(res, 201, 'Address added.', { addresses: user.addresses });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.addressId);
  if (!addr) {
    throw new AppError('Address not found.', 404);
  }

  if (req.body.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  Object.assign(addr, req.body);
  await user.save();

  return sendSuccess(res, 200, 'Address updated.', { addresses: user.addresses });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.addressId);
  if (!addr) {
    throw new AppError('Address not found.', 404);
  }

  addr.deleteOne();
  await user.save();

  return sendSuccess(res, 200, 'Address removed.', { addresses: user.addresses });
});
