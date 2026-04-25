import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const useSocket = (token) => {
  const socket = useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!token) return;

    socket.current = io(SOCKET_URL, {
      auth: { token },
    });

    socket.current.on('connect', () => {
      console.log('Socket connected:', socket.current.id);
    });

    socket.current.on('task_moved', (data) => {
      toast.info(`${data.userName} moved task ${data.taskTitle} to ${data.newStatus}`);
    });

    socket.current.on('project_updated', (data) => {
      toast.success(`${data.userName} updated project ${data.projectName}`);
    });

    return () => {
      if (socket.current) {
        socket.current.disconnect();
      }
    };
  }, [token, dispatch]);

  return socket.current;
};

export default useSocket;
