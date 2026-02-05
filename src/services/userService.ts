import api from './api';
import { User, CreateUserData } from '../types';

export const userService = {
  async getUsers(): Promise<User[]> {
    const response = await api.get<{ users: User[] }>('/api/users');
    // Backend retorna { users: [...] }
    return response.data.users || [];
  },

  async getUser(id: string): Promise<User> {
    const response = await api.get<User>(`/api/users/${id}`);
    return response.data;
  },

  async createUser(data: CreateUserData): Promise<User> {
    const response = await api.post<User>('/api/users', data);
    return response.data;
  },

  async updateUser(id: string, data: Partial<CreateUserData>): Promise<User> {
    const response = await api.patch<User>(`/api/users/${id}`, data);
    return response.data;
  },

  async deleteUser(id: string): Promise<void> {
    await api.delete(`/api/users/${id}`);
  },
};
