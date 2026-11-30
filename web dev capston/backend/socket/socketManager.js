const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Track online users: userId -> Set of socket IDs
const onlineUsers = new Map();

// ─── Initialize Socket.IO ──────────────────────────────────────────────────────
const initSocket = (io) => {

  // ── Middleware: Authenticate socket connection with JWT ──────────────────────
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;

      if (!token) {
        return next(new Error('Authentication token required.'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name email role avatar');

      if (!user) {
        return next(new Error('User not found.'));
      }

      socket.user = user; // attach user to socket
      next();
    } catch (error) {
      next(new Error('Invalid or expired token.'));
    }
  });

  // ── Connection Handler ───────────────────────────────────────────────────────
  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    console.log(`Socket connected: ${socket.user.name} (${userId})`);

    // Join user's personal room for targeted notifications
    socket.join(`user_${userId}`);

    // Track online status
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId).add(socket.id);

    // Broadcast updated online users list to all clients
    io.emit('online_users', getOnlineUserIds());

    // ── Join a project room ────────────────────────────────────────────────────
    socket.on('join_project', (projectId) => {
      socket.join(`project_${projectId}`);
      console.log(`${socket.user.name} joined project room: ${projectId}`);
    });

    // ── Leave a project room ───────────────────────────────────────────────────
    socket.on('leave_project', (projectId) => {
      socket.leave(`project_${projectId}`);
      console.log(`${socket.user.name} left project room: ${projectId}`);
    });

    // ── Task status update broadcast (real-time kanban) ───────────────────────
    socket.on('task_status_changed', (data) => {
      // data: { projectId, taskId, newStatus, taskTitle }
      socket.to(`project_${data.projectId}`).emit('task_updated', {
        taskId: data.taskId,
        newStatus: data.newStatus,
        taskTitle: data.taskTitle,
        updatedBy: {
          id: userId,
          name: socket.user.name
        },
        timestamp: new Date()
      });
    });

    // ── New comment broadcast ─────────────────────────────────────────────────
    socket.on('new_comment', (data) => {
      // data: { projectId, taskId, comment }
      socket.to(`project_${data.projectId}`).emit('comment_received', {
        taskId: data.taskId,
        comment: data.comment,
        author: {
          id: userId,
          name: socket.user.name,
          avatar: socket.user.avatar
        },
        timestamp: new Date()
      });
    });

    // ── Typing indicator ──────────────────────────────────────────────────────
    socket.on('typing_start', (data) => {
      socket.to(`project_${data.projectId}`).emit('user_typing', {
        userId,
        name: socket.user.name,
        taskId: data.taskId
      });
    });

    socket.on('typing_stop', (data) => {
      socket.to(`project_${data.projectId}`).emit('user_stopped_typing', {
        userId,
        taskId: data.taskId
      });
    });

    // ── Ping / Pong (keep-alive check) ────────────────────────────────────────
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: new Date() });
    });

    // ── Disconnect ────────────────────────────────────────────────────────────
    socket.on('disconnect', (reason) => {
      console.log(`Socket disconnected: ${socket.user.name} — reason: ${reason}`);

      const userSockets = onlineUsers.get(userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(userId);
        }
      }

      // Broadcast updated online users list
      io.emit('online_users', getOnlineUserIds());
    });
  });
};

// ─── Helper: Get all currently online user IDs ────────────────────────────────
const getOnlineUserIds = () => Array.from(onlineUsers.keys());

// ─── Helper: Emit to a specific user (callable from controllers) ───────────────
const emitToUser = (io, userId, event, data) => {
  io.to(`user_${userId}`).emit(event, data);
};

// ─── Helper: Emit to all members of a project room ────────────────────────────
const emitToProject = (io, projectId, event, data) => {
  io.to(`project_${projectId}`).emit(event, data);
};

module.exports = { initSocket, emitToUser, emitToProject, getOnlineUserIds };
