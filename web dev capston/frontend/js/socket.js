// ─── Socket.IO Client Manager ─────────────────────────────────────────────────
let socket = null;

const initSocket = () => {
  const token = getAccessToken();
  if (!token || socket?.connected) return;

  socket = io('http://localhost:5000', {
    auth: { token },
    reconnection: true,
    reconnectionDelay: 2000,
    reconnectionAttempts: 5
  });

  // ── Connection events ──────────────────────────────────────────────────────
  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
  });

  socket.on('connect_error', (err) => {
    console.warn('Socket connection error:', err.message);
  });

  // ── Real-time notification ─────────────────────────────────────────────────
  socket.on('notification', (notification) => {
    showToast(notification.title, notification.message, 'info');

    // Update badge
    const badge = document.getElementById('notifBadge');
    if (badge) {
      const current = parseInt(badge.textContent) || 0;
      badge.textContent = current + 1 > 9 ? '9+' : current + 1;
      badge.classList.remove('hidden');
    }
  });

  // ── Online users update ────────────────────────────────────────────────────
  socket.on('online_users', (userIds) => {
    const countEl = document.getElementById('onlineCount');
    if (countEl) countEl.textContent = `${userIds.length} online`;
  });

  // ── Task updated in project room ───────────────────────────────────────────
  socket.on('task_updated', (data) => {
    showToast(
      'Task Updated',
      `"${data.taskTitle}" moved to ${data.newStatus} by ${data.updatedBy.name}`,
      'success'
    );
  });

  // ── New comment in project room ────────────────────────────────────────────
  socket.on('comment_received', (data) => {
    showToast(
      'New Comment',
      `${data.author.name} commented on a task`,
      'info'
    );
  });

  // ── User typing indicator ──────────────────────────────────────────────────
  socket.on('user_typing', (data) => {
    const typingEl = document.getElementById('typingIndicator');
    if (typingEl) {
      typingEl.textContent = `${data.name} is typing...`;
      typingEl.classList.remove('hidden');
    }
  });

  socket.on('user_stopped_typing', () => {
    const typingEl = document.getElementById('typingIndicator');
    if (typingEl) typingEl.classList.add('hidden');
  });

  return socket;
};

// ─── Join a project room ───────────────────────────────────────────────────────
const joinProjectRoom = (projectId) => {
  if (socket?.connected) {
    socket.emit('join_project', projectId);
  }
};

const leaveProjectRoom = (projectId) => {
  if (socket?.connected) {
    socket.emit('leave_project', projectId);
  }
};

// ─── Emit task status change ───────────────────────────────────────────────────
const emitTaskStatusChange = (projectId, taskId, newStatus, taskTitle) => {
  if (socket?.connected) {
    socket.emit('task_status_changed', { projectId, taskId, newStatus, taskTitle });
  }
};

// ─── Toast Notification ────────────────────────────────────────────────────────
const showToast = (title, message, type = 'info') => {
  // Create toast container if it doesn't exist
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div class="toast-title">${escHtml(title)}</div>
    <div class="toast-msg">${escHtml(message)}</div>
  `;

  container.appendChild(toast);

  // Animate in
  setTimeout(() => toast.classList.add('toast-show'), 50);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    toast.classList.remove('toast-show');
    setTimeout(() => toast.remove(), 400);
  }, 4000);

  // Click to dismiss
  toast.addEventListener('click', () => toast.remove());
};

// Auto-initialize socket on pages that include this file
document.addEventListener('DOMContentLoaded', () => {
  if (getAccessToken()) {
    initSocket();
  }
});
