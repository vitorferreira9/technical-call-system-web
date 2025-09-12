import api from './api';
import { LoginData, LoginResponse } from '../types';

export const authService = {
  // Login do usuário
  async login(data: LoginData): Promise<LoginResponse> {
    const response = await api.post('/auth/login', data);
    // A API retorna { data: { user: {...}, token: "..." } }
    return {
      token: response.data.data.token,
      usuario: response.data.data.user
    };
  },

  // Obter dados do usuário logado
  async getMe() {
    const response = await api.get('/auth/me');
    // Retorna diretamente os dados do usuário
    return response.data.data || response.data;
  },
};
