import api from './client';
import { Task, TaskStatus } from '../types';

export const tasksApi = {
  getAll: async (): Promise<Task[]> => {
    const { data } = await api.get<Task[]>('/tasks');
    return data;
  },

  create: async (title: string, description?: string): Promise<Task> => {
    const { data } = await api.post<Task>('/tasks', { title, description });
    return data;
  },

  update: async (id: number, payload: { title?: string; description?: string; status?: TaskStatus }): Promise<Task> => {
    const { data } = await api.patch<Task>(`/tasks/${id}`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};
