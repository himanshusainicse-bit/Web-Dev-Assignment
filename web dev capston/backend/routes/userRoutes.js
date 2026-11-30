const express = require('express');
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  getProfile,
  updateProfile,
  updateUserRole,
  toggleUserStatus,
  deleteUser,
  getEmployees
} = require('../controllers/userController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/rbacMiddleware');
const { validateObjectId } = require('../middleware/validationMiddleware');

// ─── All routes require authentication ────────────────────────────────────────
router.use(protect);

// ─── Any logged-in user ────────────────────────────────────────────────────────
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

// ─── Admin + Manager: view employees list (for assigning tasks) ───────────────
router.get('/employees', authorize('admin', 'manager'), getEmployees);

// ─── Admin only ───────────────────────────────────────────────────────────────
router.get('/', authorize('admin'), getAllUsers);
router.get('/:id', authorize('admin'), validateObjectId('id'), getUserById);
router.put('/:id/role', authorize('admin'), validateObjectId('id'), updateUserRole);
router.put('/:id/status', authorize('admin'), validateObjectId('id'), toggleUserStatus);
router.delete('/:id', authorize('admin'), validateObjectId('id'), deleteUser);

module.exports = router;
