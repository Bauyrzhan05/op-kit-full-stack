export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  userId: number;
}

export interface User {
  id: number;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  userId: number;
  email: string;
}

export interface TaskUpdatedEvent {
  taskId: number;
  status: TaskStatus;
  timestamp: string;
  userId: number;
}
