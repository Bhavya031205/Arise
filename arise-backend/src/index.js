const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const config = require('./config');
const { securityMiddleware, apiLimiter, errorHandler, notFoundHandler } = require('./middleware/error');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const questRoutes = require('./routes/quest');
const planRoutes = require('./routes/plan');
const healthRoutes = require('./routes/health');
const assistantRoutes = require('./routes/assistant');
const appUsageRoutes = require('./routes/appUsage');
const punishmentRoutes = require('./routes/punishment');
const studyRoutes = require('./routes/study');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: config.cors.origin,
    methods: ['GET', 'POST']
  }
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

securityMiddleware.forEach(middleware => app.use(middleware));

app.use('/api/auth', apiLimiter, authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/quests', questRoutes);
app.use('/api/plan', planRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/appusage', appUsageRoutes);
app.use('/api/punishment', punishmentRoutes);
app.use('/api/study', studyRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(notFoundHandler);
app.use(errorHandler);

const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('authenticate', (userId) => {
    connectedUsers.set(userId, socket.id);
    socket.userId = userId;
    console.log('User authenticated:', userId);
  });

  socket.on('request_rank_up', async (data) => {
    console.log('Rank up request:', data);
    io.emit('rank_up_broadcast', data);
  });

  socket.on('quest_completed', (data) => {
    console.log('Quest completed:', data);
    io.emit('quest_update', data);
  });

  socket.on('disconnect', () => {
    if (socket.userId) {
      connectedUsers.delete(socket.userId);
    }
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = config.port || 3000;

server.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║          ARISE SERVER RUNNING                      ║
║═══════════════════════════════════════════════════║
║  Port: ${PORT}
║  Environment: ${config.env}
║  Socket.io: Enabled
╚═══════════════════════════════════════════════════╝
  `);
});

module.exports = { app, server, io };