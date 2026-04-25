const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const {
  getUsers,
  getUserById,
  updateProfile,
  changePassword,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  updateUserManager,
} = require('../controllers/userController');

const router = express.Router();

// Public routes (none)

// Protected routes (all users)
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.get('/:id', protect, getUserById);

// Admin only routes
router.get('/', protect, getUsers); // Scoped in controller
router.put('/:id/role', protect, authorize('Admin'), updateUserRole);
router.put('/:id/status', protect, authorize('Admin'), updateUserStatus);
router.put('/:id/manager', protect, authorize('Admin'), updateUserManager);
router.delete('/:id', protect, authorize('Admin'), deleteUser);

module.exports = router;
