const express = require('express');
const router = express.Router();

const {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  addMember,
  removeMember,
  deleteProject,
  getProjectStats
} = require('../controllers/projectController');

const { protect } = require('../middleware/authMiddleware');
const { authorize, projectAccess, managerOrAdminOnly } = require('../middleware/rbacMiddleware');
const { validateProject, validateObjectId } = require('../middleware/validationMiddleware');

// ─── All routes require authentication ────────────────────────────────────────
router.use(protect);

// ─── Admin stats dashboard ────────────────────────────────────────────────────
router.get('/stats', authorize('admin'), getProjectStats);

// ─── Any authenticated user: view all accessible projects ─────────────────────
router.get('/', getAllProjects);

// ─── Admin + Manager: create project ─────────────────────────────────────────
router.post('/', authorize('admin', 'manager'), validateProject, createProject);

// ─── Project-specific routes (access checked via middleware) ──────────────────

// View single project — any project member, manager, or admin
router.get('/:id', validateObjectId('id'), projectAccess, getProjectById);

// Update project — only project manager or admin
router.put('/:id', validateObjectId('id'), managerOrAdminOnly, validateProject, updateProject);

// Delete project — admin only
router.delete('/:id', validateObjectId('id'), authorize('admin'), projectAccess, deleteProject);

// Add member — project manager or admin
router.post('/:id/members', validateObjectId('id'), managerOrAdminOnly, addMember);

// Remove member — project manager or admin
router.delete('/:id/members/:userId', validateObjectId('id'), managerOrAdminOnly, removeMember);

module.exports = router;
