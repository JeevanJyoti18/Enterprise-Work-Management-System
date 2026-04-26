const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const socketUtils = require('./utils/socket');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');

// Load environment variables from your .env file
dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.io with secure CORS configuration
const io = socketUtils.init(server);

// Store io instance on app for access in controllers via req.app.get('io')
app.set('io', io);

// Middleware
// Configure CORS to accept both production and development URLs
const corsOrigins = process.env.CLIENT_URL
  ? [process.env.CLIENT_URL, 'http://localhost:5173']
  : 'http://localhost:5173';

const corsOptions = {
  origin: corsOrigins,
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json());

// Basic test route
app.get('/', (req, res) => {
  res.send('WorkZen API is running successfully!');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

const PORT = process.env.PORT || 5000;

// Connect to MongoDB using the URI from your .env file
// Render: MongoDB will retry connection automatically; server starts regardless
mongoose.connect(process.env.MONGO_URI, {
  retryWrites: true,
  w: 'majority'
})
  .then(() => {
    console.log('[MongoDB] ✓ Connected Successfully!');
  })
  .catch((error) => {
    console.error('[MongoDB] ✗ Connection Error: ', error.message);
    console.warn('[MongoDB] ⚠ Server continuing without DB connection - requests will fail gracefully');
  });

// Start the server regardless of DB connection so frontend receives actual errors
// This allows Render to detect the app is running, even if DB is still booting
server.listen(PORT, () => {
  console.log(`[Server] ✓ Running on http://localhost:${PORT}`);
  console.log(`[Socket.io] ✓ WebSocket server initialized with CORS origin: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
});