const express = require('express');
const router = express.Router();

const {
  createTask,
  getTasksByProject,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
  addComment,
  deleteComment,
  getNotifications,
  markNotificationRead
} = require('../controllers/taskController');

const { protect } = require('../middleware/authMiddleware');
const { validateTask, validateComment, validateObjectId } = require('../middleware/validationMiddleware');

// ─── All routes require authentication ────────────────────────────────────────
router.use(protect);

// ─── Tasks scoped to a project ────────────────────────────────────────────────
// GET  /api/projects/:projectId/tasks     — get all tasks in a project
// POST /api/projects/:projectId/tasks     — create task in a project
// These are mounted in app.js via express.Router({ mergeParams: true })

// ─── Standalone task routes ───────────────────────────────────────────────────

// Employee: view all my assigned tasks
router.get('/my-tasks', getMyTasks);

// Notifications
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', validateObjectId('id'), markNotificationRead);

// Single task CRUD
router.get('/:id', validateObjectId('id'), getTaskById);
router.put('/:id', validateObjectId('id'), validateTask, updateTask);
router.delete('/:id', validateObjectId('id'), deleteTask);

// Comments on a task
router.post('/:id/comments', validateObjectId('id'), validateComment, addComment);
router.delete('/:id/comments/:commentId', validateObjectId('id'), deleteComment);

module.exports = router;
