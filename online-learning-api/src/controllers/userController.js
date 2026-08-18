const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/apiResponse');

// @desc    Get current logged-in user's profile
// @route   GET /api/v1/users/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, 'Profile fetched successfully', { user: req.user });
});

// @desc    Update current logged-in user's profile
// @route   PUT /api/v1/users/me
// @access  Private
const updateMe = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'bio', 'avatar'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  return sendResponse(res, 200, 'Profile updated successfully', { user });
});

// @desc    Change current logged-in user's password
// @route   PUT /api/v1/users/me/password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  return sendResponse(res, 200, 'Password changed successfully');
});

// @desc    Get a public instructor/user profile by id
// @route   GET /api/v1/users/:id
// @access  Public
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw ApiError.notFound('User not found');
  }
  return sendResponse(res, 200, 'User fetched successfully', { user });
});

// @desc    Delete current logged-in user's account
// @route   DELETE /api/v1/users/me
// @access  Private
const deleteMe = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.user._id);
  return sendResponse(res, 200, 'Account deleted successfully');
});

module.exports = { getMe, updateMe, changePassword, getUserById, deleteMe };
