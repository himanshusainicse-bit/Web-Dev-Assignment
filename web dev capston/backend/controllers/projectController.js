const Project = require('../models/Project');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

// ─── Helper: Emit socket event ────────────────────────────────────────────────
const emitNotification = (req, recipientId, notification) => {
  const io = req.app.get('io');
  if (io) {
    io.to(`user_${recipientId}`).emit('notification', notification);
  }
};

// ─── @desc    Create a new project
// ─── @route   POST /api/projects
// ─── @access  Private/Admin/Manager
const createProject = async (req, res, next) => {
  try {
    const { title, description, status, priority, deadline, tags } = req.body;

    const project = await Project.create({
      title,
      description,
      status,
      priority,
      deadline,
      tags,
      manager: req.user._id
    });

    await project.populate('manager', 'name email role');

    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      data: { project }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get all projects (filtered by role)
// ─── @route   GET /api/projects
// ─── @access  Private
const getAllProjects = async (req, res, next) => {
  try {
    const { status, priority, search, page = 1, limit = 10 } = req.query;

    let filter = { isArchived: false };

    // Employees see only projects they are members of
    // Managers see only their own projects
    // Admins see all projects
    if (req.user.role === 'employee') {
      filter['members.user'] = req.user._id;
    } else if (req.user.role === 'manager') {
      filter.manager = req.user._id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('manager', 'name email avatar')
        .populate('members.user', 'name email avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Project.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: {
        projects,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit)),
          limit: Number(limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get single project by ID
// ─── @route   GET /api/projects/:id
// ─── @access  Private (project members/manager/admin)
const getProjectById = async (req, res, next) => {
  try {
    // req.project is already attached by projectAccess middleware
    await req.project.populate('manager', 'name email avatar role');
    await req.project.populate('members.user', 'name email avatar role department');

    // Also get task summary using aggregation pipeline
    const taskSummary = await Task.aggregate([
      { $match: { project: req.project._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        project: req.project,
        taskSummary: taskSummary.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Update project
// ─── @route   PUT /api/projects/:id
// ─── @access  Private/Manager(owner)/Admin
const updateProject = async (req, res, next) => {
  try {
    const allowedFields = ['title', 'description', 'status', 'priority', 'deadline', 'tags'];
    const updates = {};

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const project = await Project.findByIdAndUpdate(
      req.project._id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('manager', 'name email')
      .populate('members.user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      data: { project }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Add member to project
// ─── @route   POST /api/projects/:id/members
// ─── @access  Private/Manager(owner)/Admin
const addMember = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required.' });
    }

    // Check if already a member
    const alreadyMember = req.project.members.some(
      m => m.user.toString() === userId
    );
    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: 'User is already a member of this project.'
      });
    }

    req.project.members.push({ user: userId });
    await req.project.save();

    await req.project.populate('members.user', 'name email avatar');

    // Create notification for added member
    const notification = await Notification.create({
      recipient: userId,
      sender: req.user._id,
      type: 'member_added',
      title: 'Added to Project',
      message: `You have been added to the project: "${req.project.title}"`,
      reference: { model: 'Project', id: req.project._id }
    });

    emitNotification(req, userId, notification);

    res.status(200).json({
      success: true,
      message: 'Member added to project.',
      data: { project: req.project }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Remove member from project
// ─── @route   DELETE /api/projects/:id/members/:userId
// ─── @access  Private/Manager(owner)/Admin
const removeMember = async (req, res, next) => {
  try {
    const { userId } = req.params;

    req.project.members = req.project.members.filter(
      m => m.user.toString() !== userId
    );
    await req.project.save();

    res.status(200).json({
      success: true,
      message: 'Member removed from project.',
      data: { project: req.project }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Delete project
// ─── @route   DELETE /api/projects/:id
// ─── @access  Private/Admin only
const deleteProject = async (req, res, next) => {
  try {
    // Also delete all tasks under this project
    await Task.deleteMany({ project: req.project._id });
    await Project.findByIdAndDelete(req.project._id);

    res.status(200).json({
      success: true,
      message: 'Project and all associated tasks deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get project stats (Admin dashboard)
// ─── @route   GET /api/projects/stats
// ─── @access  Private/Admin
const getProjectStats = async (req, res, next) => {
  try {
    const stats = await Project.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalProjects = await Project.countDocuments();
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: 'completed' });

    res.status(200).json({
      success: true,
      data: {
        totalProjects,
        totalTasks,
        completedTasks,
        projectsByStatus: stats.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  addMember,
  removeMember,
  deleteProject,
  getProjectStats
};
