const Project = require('../models/Project');

// ─── Role-Based Access Control ─────────────────────────────────────────────────
// Usage: authorize('admin', 'manager')
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this resource.`
      });
    }

    next();
  };
};

// ─── Project Access: Check if user is manager or member of project ─────────────
const projectAccess = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId || req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.'
      });
    }

    const userId = req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isManager = project.manager.toString() === userId;
    const isMember = project.members.some(m => m.user.toString() === userId);

    if (!isAdmin && !isManager && !isMember) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this project.'
      });
    }

    // Attach project and access flags to req for controllers to use
    req.project = project;
    req.isProjectManager = isManager;
    req.isAdmin = isAdmin;

    next();
  } catch (error) {
    next(error);
  }
};

// ─── Manager-Only Project Access ──────────────────────────────────────────────
const managerOrAdminOnly = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId || req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.'
      });
    }

    const userId = req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isManager = project.manager.toString() === userId;

    if (!isAdmin && !isManager) {
      return res.status(403).json({
        success: false,
        message: 'Only the project manager or admin can perform this action.'
      });
    }

    req.project = project;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { authorize, projectAccess, managerOrAdminOnly };
