require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./socket/socketManager');

const PORT = process.env.PORT || 5000;

// ─── Create HTTP Server ────────────────────────────────────────────────────────
const server = http.createServer(app);

// ─── Attach Socket.IO ─────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST']
  }
});

// Make io accessible throughout the app
app.set('io', io);

// Initialize socket event handlers
initSocket(io);

// ─── Connect DB then Start Server ─────────────────────────────────────────────
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    console.log(`API Base URL: http://localhost:${PORT}/api`);
  });
});
