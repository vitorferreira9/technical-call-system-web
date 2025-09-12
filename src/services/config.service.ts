import api from './api';
import { SystemConfig } from '../types';

export const configService = {
  // Obter todas as configurações (Admin apenas)
  async getAllConfigs(): Promise<SystemConfig> {
    const response = await api.get('/config');
    return response.data.data || response.data;
  },

  // Buscar prioridades
  async getPrioridades(): Promise<string[]> {
    const response = await api.get('/config/prioridades');
    return response.data.data || response.data;
  },

  // Obter setores disponíveis (Admin apenas)
  async getSetores(): Promise<string[]> {
    const response = await api.get('/config/setores');
    return response.data.data || response.data || [];
  },

  // Obter categorias de chamados (Admin apenas)
  async getCategorias(): Promise<string[]> {
    const response = await api.get('/config/categorias');
    return response.data.data || response.data || [];
  },

  // Obter prioridades (Admin apenas)
  async getPrioridades(): Promise<string[]> {
    const response = await api.get('/config/prioridades');
    return response.data.data || response.data || [];
  },

  // Obter status possíveis (Admin apenas)
  async getStatus(): Promise<string[]> {
    const response = await api.get('/config/status');
    return response.data.data || response.data || [];
  },
};
