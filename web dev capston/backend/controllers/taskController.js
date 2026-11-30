const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

// ─── Helper: Emit socket notification ─────────────────────────────────────────
const emitNotification = (req, recipientId, notification) => {
  const io = req.app.get('io');
  if (io && recipientId) {
    io.to(`user_${recipientId}`).emit('notification', notification);
  }
};

// ─── @desc    Create a task inside a project
// ─── @route   POST /api/projects/:projectId/tasks
// ─── @access  Private/Manager/Admin
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, deadline, assignedTo } = req.body;
    const { projectId } = req.params;

    // Verify project exists and user has access
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    // Only project manager or admin can create tasks
    const isManager = project.manager.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isManager && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the project manager or admin can create tasks.'
      });
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      deadline,
      assignedTo: assignedTo || null,
      project: projectId,
      createdBy: req.user._id
    });

    await task.populate('assignedTo', 'name email avatar');
    await task.populate('createdBy', 'name email');

    // Send real-time notification to assigned employee
    if (assignedTo) {
      const notification = await Notification.create({
        recipient: assignedTo,
        sender: req.user._id,
        type: 'task_assigned',
        title: 'New Task Assigned',
        message: `You have been assigned a new task: "${title}" in project "${project.title}"`,
        reference: { model: 'Task', id: task._id }
      });
      emitNotification(req, assignedTo, notification);
    }

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: { task }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get all tasks for a project
// ─── @route   GET /api/projects/:projectId/tasks
// ─── @access  Private (project members)
const getTasksByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { status, priority, assignedTo, page = 1, limit = 20 } = req.query;

    const filter = { project: projectId };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;

    // Employees only see their own tasks
    if (req.user.role === 'employee') {
      filter.assignedTo = req.user._id;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Task.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: {
        tasks,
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

// ─── @desc    Get all tasks assigned to logged-in employee
// ─── @route   GET /api/tasks/my-tasks
// ─── @access  Private
const getMyTasks = async (req, res, next) => {
  try {
    const { status, priority } = req.query;
    const filter = { assignedTo: req.user._id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const tasks = await Task.find(filter)
      .populate('project', 'title status')
      .populate('createdBy', 'name email')
      .sort({ deadline: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { tasks }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get single task by ID
// ─── @route   GET /api/tasks/:id
// ─── @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar department')
      .populate('createdBy', 'name email')
      .populate('project', 'title status manager')
      .populate('comments.author', 'name email avatar');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Access check: admin, project manager, or assigned employee
    const project = await Project.findById(task.project._id);
    const isAdmin = req.user.role === 'admin';
    const isManager = project.manager.toString() === req.user._id.toString();
    const isAssigned = task.assignedTo?._id.toString() === req.user._id.toString();
    const isMember = project.members.some(m => m.user.toString() === req.user._id.toString());

    if (!isAdmin && !isManager && !isAssigned && !isMember) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this task.'
      });
    }

    res.status(200).json({
      success: true,
      data: { task }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Update task
// ─── @route   PUT /api/tasks/:id
// ─── @access  Private/Manager(owner)/Admin/AssignedEmployee(status only)
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const project = await Project.findById(task.project);
    const isAdmin = req.user.role === 'admin';
    const isManager = project.manager.toString() === req.user._id.toString();
    const isAssigned = task.assignedTo?.toString() === req.user._id.toString();

    if (!isAdmin && !isManager && !isAssigned) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this task.'
      });
    }

    // Employees can only update status
    const allowedFields = isAdmin || isManager
      ? ['title', 'description', 'status', 'priority', 'deadline', 'assignedTo']
      : ['status'];

    const previousStatus = task.status;
    const previousAssignee = task.assignedTo?.toString();

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });

    await task.save();
    await task.populate('assignedTo', 'name email avatar');
    await task.populate('createdBy', 'name email');

    // Notify new assignee if changed
    const newAssignee = task.assignedTo?._id?.toString();
    if (newAssignee && newAssignee !== previousAssignee) {
      const notification = await Notification.create({
        recipient: newAssignee,
        sender: req.user._id,
        type: 'task_assigned',
        title: 'Task Assigned to You',
        message: `You have been assigned the task: "${task.title}"`,
        reference: { model: 'Task', id: task._id }
      });
      emitNotification(req, newAssignee, notification);
    }

    // Notify task creator if employee marks as completed
    if (task.status === 'completed' && previousStatus !== 'completed' && isAssigned) {
      const notification = await Notification.create({
        recipient: task.createdBy,
        sender: req.user._id,
        type: 'task_completed',
        title: 'Task Completed',
        message: `Task "${task.title}" has been marked as completed.`,
        reference: { model: 'Task', id: task._id }
      });
      emitNotification(req, task.createdBy.toString(), notification);
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: { task }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Delete task
// ─── @route   DELETE /api/tasks/:id
// ─── @access  Private/Manager/Admin
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const project = await Project.findById(task.project);
    const isAdmin = req.user.role === 'admin';
    const isManager = project.manager.toString() === req.user._id.toString();

    if (!isAdmin && !isManager) {
      return res.status(403).json({
        success: false,
        message: 'Only manager or admin can delete tasks.'
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Add comment to task
// ─── @route   POST /api/tasks/:id/comments
// ─── @access  Private
const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    task.comments.push({ author: req.user._id, text });
    await task.save();
    await task.populate('comments.author', 'name email avatar');

    const latestComment = task.comments[task.comments.length - 1];

    res.status(201).json({
      success: true,
      message: 'Comment added.',
      data: { comment: latestComment }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Delete comment from task
// ─── @route   DELETE /api/tasks/:id/comments/:commentId
// ─── @access  Private (comment author or admin)
const deleteComment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const comment = task.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }

    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own comments.'
      });
    }

    comment.deleteOne();
    await task.save();

    res.status(200).json({
      success: true,
      message: 'Comment deleted.'
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Get notifications for logged-in user
// ─── @route   GET /api/tasks/notifications
// ─── @access  Private
const getNotifications = async (req, res, next) => {
  try {
    const Notification = require('../models/Notification');
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate('sender', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(20);

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    res.status(200).json({
      success: true,
      data: { notifications, unreadCount }
    });
  } catch (error) {
    next(error);
  }
};

// ─── @desc    Mark notification as read
// ─── @route   PUT /api/tasks/notifications/:id/read
// ─── @access  Private
const markNotificationRead = async (req, res, next) => {
  try {
    const Notification = require('../models/Notification');
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true }
    );
    res.status(200).json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
