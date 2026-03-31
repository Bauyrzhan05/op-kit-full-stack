import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { TaskUpdatedEvent } from '../types';

interface UseSocketOptions {
  onTaskUpdated?: (event: TaskUpdatedEvent) => void;
  onTaskCreated?: (task: any) => void;
  onTaskDeleted?: (event: { taskId: number; userId: number; timestamp: string }) => void;
}

export const useSocket = (options: UseSocketOptions) => {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io('http://localhost:3001', {
      transports: ['websocket'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('WebSocket connected:', socket.id);
    });

    socket.on('task:updated', (event: TaskUpdatedEvent) => {
      options.onTaskUpdated?.(event);
    });

    socket.on('task:created', (task: any) => {
      options.onTaskCreated?.(task);
    });

    socket.on('task:deleted', (event: { taskId: number; userId: number; timestamp: string }) => {
      options.onTaskDeleted?.(event);
    });

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return socketRef.current;
};
