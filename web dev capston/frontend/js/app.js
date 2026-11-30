// ─── API Base URL ──────────────────────────────────────────────────────────────
const BASE_URL = 'http://localhost:5000/api';

// ─── Token Management ──────────────────────────────────────────────────────────
const getAccessToken = () => localStorage.getItem('accessToken');
const getRefreshToken = () => localStorage.getItem('refreshToken');
const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');

const setTokens = (accessToken, refreshToken) => {
  localStorage.setItem('accessToken', accessToken);
  if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
};

const clearSession = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

// ─── Refresh Token Logic ───────────────────────────────────────────────────────
let isRefreshing = false;
let refreshQueue = [];

const processQueue = (error, token) => {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  refreshQueue = [];
};

const refreshAccessToken = async () => {
  const token = getRefreshToken();
  if (!token) throw new Error('No refresh token available.');

  const res = await fetch(`${BASE_URL}/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: token })
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Token refresh failed.');

  setTokens(data.data.accessToken, data.data.refreshToken);
  return data.data.accessToken;
};

// ─── Core API Helper ───────────────────────────────────────────────────────────
const apiRequest = async (method, path, body = null, retry = true) => {
  const headers = { 'Content-Type': 'application/json' };
  const token = getAccessToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body && method !== 'GET') options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json();

  // Access token expired — try refresh once
  if (res.status === 401 && data.message?.includes('expired') && retry) {
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        refreshQueue.push({ resolve, reject });
      }).then(newToken => {
        headers['Authorization'] = `Bearer ${newToken}`;
        return apiRequest(method, path, body, false);
      });
    }

    isRefreshing = true;
    try {
      const newToken = await refreshAccessToken();
      processQueue(null, newToken);
      return apiRequest(method, path, body, false);
    } catch (err) {
      processQueue(err, null);
      clearSession();
      window.location.href = 'index.html';
      throw err;
    } finally {
      isRefreshing = false;
    }
  }

  if (!res.ok) {
    const errMsg = data.errors
      ? data.errors.map(e => e.message).join(', ')
      : (data.message || 'Request failed.');
    throw new Error(errMsg);
  }

  return data;
};

// ─── Shorthand API methods ─────────────────────────────────────────────────────
const API = {
  get: (path) => apiRequest('GET', path),
  post: (path, body) => apiRequest('POST', path, body),
  put: (path, body) => apiRequest('PUT', path, body),
  delete: (path) => apiRequest('DELETE', path)
};

// ─── Auth Guard ────────────────────────────────────────────────────────────────
const requireAuth = () => {
  if (!getAccessToken()) {
    window.location.href = 'index.html';
  }
};

// ─── Init sidebar with user info ───────────────────────────────────────────────
const initUser = () => {
  const user = getUser();
  if (!user) return;

  // Sidebar user info
  const avatarEl = document.getElementById('sidebarAvatar');
  const nameEl = document.getElementById('sidebarName');
  const roleEl = document.getElementById('sidebarRole');

  if (avatarEl) avatarEl.textContent = user.name[0].toUpperCase();
  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);

  // Show admin-only nav items
  if (user.role === 'admin') {
    document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
  }

  // Logout button
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await API.post('/auth/logout', {});
      } catch { /* silent */ }
      clearSession();
      window.location.href = 'index.html';
    });
  }
};

// ─── Utility: Escape HTML to prevent XSS ──────────────────────────────────────
const escHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// ─── Utility: Relative time (e.g. "2 hours ago") ──────────────────────────────
const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
};
