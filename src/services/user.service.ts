import api from './api';
import { Usuario, CreateUserData, UpdateUserData } from '../types';

export const userService = {
  // Listar todos os usuários (Admin apenas)
  async getUsers(): Promise<Usuario[]> {
    const response = await api.get('/users');
    return response.data.data || response.data || [];
  },

  // Obter usuário por ID (Admin apenas)
  async getUserById(id: number): Promise<Usuario> {
    const response = await api.get(`/users/${id}`);
    return response.data.data || response.data;
  },

  // Criar novo usuário (Admin apenas)
  async createUser(data: CreateUserData): Promise<Usuario> {
    const response = await api.post('/users', data);
    return response.data.data || response.data;
  },

  // Atualizar usuário (Admin apenas)
  async updateUser(id: number, data: UpdateUserData): Promise<Usuario> {
    const response = await api.put(`/users/${id}`, data);
    return response.data.data || response.data;
  },

  // Deletar usuário (Admin apenas)
  async deleteUser(id: number): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};
