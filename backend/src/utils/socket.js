const socketio = require('socket.io');

let io;

module.exports = {
  init: (server) => {
    // Socket.io CORS configuration - accepts both production and development URLs
    const corsOrigins = process.env.CLIENT_URL
      ? [process.env.CLIENT_URL, 'http://localhost:5173']
      : 'http://localhost:5173';
    
    io = socketio(server, {
      cors: {
        origin: corsOrigins,
        methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
        credentials: true // Allow credentials for auth tokens/cookies
      },
    });

    io.on('connection', (socket) => {
      console.log(`[Socket.io] ✓ Client connected: ${socket.id}`);

      /**
       * JOIN PROJECT ROOM
       * Clients emit 'join_project' with projectId to subscribe to real-time updates
       * Only users viewing a specific project board will receive updates for that project
       */
      socket.on('join_project', (projectId) => {
        if (!projectId) {
          console.warn(`[Socket.io] ⚠ Invalid projectId received for join_project`);
          return;
        }
        socket.join(projectId);
        console.log(`[Socket.io] → Socket ${socket.id} joined project room: ${projectId}`);
      });

      /**
       * LEAVE PROJECT ROOM
       * Clients emit 'leave_project' when navigating away from a project
       */
      socket.on('leave_project', (projectId) => {
        if (!projectId) {
          console.warn(`[Socket.io] ⚠ Invalid projectId received for leave_project`);
          return;
        }
        socket.leave(projectId);
        console.log(`[Socket.io] ← Socket ${socket.id} left project room: ${projectId}`);
      });

      /**
       * DISCONNECT
       */
      socket.on('disconnect', () => {
        console.log(`[Socket.io] ✗ Client disconnected: ${socket.id}`);
      });

      /**
       * ERROR HANDLING
       */
      socket.on('error', (error) => {
        console.error(`[Socket.io] ✗ Error from ${socket.id}:`, error);
      });
    });

    return io;
  },
  getIO: () => {
    if (!io) {
      throw new Error('[Socket.io] ERROR: Socket.io not initialized!');
    }
    return io;
  },
};
