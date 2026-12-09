require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const { Server } = require('socket.io');

const { connectDB } = require('./config/db');
const { addMessageToChat } = require('./data/dataService');

const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes');
const chatRoutes = require('./routes/chatRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io with permissive CORS for development
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure DB is connected (important for Vercel serverless cold starts)
let dbInitPromise = null;
const ensureDbConnected = () => {
  if (!dbInitPromise) {
    dbInitPromise = connectDB();
  }
  return dbInitPromise;
};

app.use(async (req, res, next) => {
  await ensureDbConnected();
  next();
});

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'Chitkara University Lost and Found System',
    campus: 'Rajpura, Punjab',
    timestamp: new Date().toISOString()
  });
});

// Serve built React frontend in single-service production (e.g. Render)
const clientDistPath = path.join(__dirname, '../client/dist');
if (!process.env.VERCEL && fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Real-time Chat via Socket.io
io.on('connection', (socket) => {
  console.log(`⚡ Student connected to live chat socket: ${socket.id}`);

  // Join item chat room
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`Student ${socket.id} joined room: ${roomId}`);
  });

  // Handle incoming chat message
  socket.on('send_message', async (data) => {
    try {
      const { roomId, senderId, senderName, text, isVerificationProof } = data;
      if (!roomId || !text) return;

      const messageObj = {
        senderId,
        senderName,
        text,
        isVerificationProof: !!isVerificationProof,
        createdAt: new Date()
      };

      // Persist in database
      await addMessageToChat(roomId, messageObj);

      // Broadcast to everyone in the room (including sender)
      io.to(roomId).emit('receive_message', messageObj);
    } catch (err) {
      console.error('Socket message error:', err);
    }
  });

  // User typing indicator
  socket.on('typing', ({ roomId, userName }) => {
    socket.to(roomId).emit('user_typing', { userName });
  });

  socket.on('stop_typing', ({ roomId }) => {
    socket.to(roomId).emit('user_stop_typing');
  });

  // Item returned event
  socket.on('item_resolved_event', ({ roomId }) => {
    io.to(roomId).emit('item_resolved_event', { roomId });
  });

  socket.on('disconnect', () => {
    // disconnected
  });
});

const PORT = process.env.PORT || 5000;

// Connect DB & start server (skip listen on Vercel serverless)
if (!process.env.VERCEL) {
  ensureDbConnected().then(() => {
    server.listen(PORT, () => {
      console.log(`
================================================================
🎓 CHITKARA UNIVERSITY - LOST & FOUND CAMPUS PORTAL
📍 Campus: Chandigarh-Patiala National Highway (NH-64), Rajpura
🚀 Backend REST API & Socket.io Server running on port: ${PORT}
🔗 Health Check: http://localhost:${PORT}/api/health
================================================================
      `);
    });
  });
}

module.exports = app;
