import { io } from 'socket.io-client';

// Vercel/Prod-ready: point to deployed backend, fallback to localhost
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  withCredentials: true,
});
