import api from './api';
import { Chamado, CreateChamadoData, UpdateStatusData } from '../types';

export const chamadoService = {
  // Listar chamados (Admin: todos, Solicitante: próprios)
  async getChamados(): Promise<Chamado[]> {
    const response = await api.get('/chamados');
    // A API pode retornar { data: [...] } ou { data: { data: [...] } }
    return response.data.data || response.data || [];
  },

  // Obter chamado por ID
  async getChamadoById(id: number): Promise<Chamado> {
    const response = await api.get(`/chamados/${id}`);
    return response.data.data || response.data;
  },

  // Criar novo chamado (Solicitante ou Admin)
  async createChamado(data: CreateChamadoData): Promise<Chamado> {
    const response = await api.post('/chamados', data);
    return response.data.data || response.data;
  },

  // Atualizar status do chamado (Admin apenas)
  async updateStatus(id: number, data: UpdateStatusData): Promise<Chamado> {
    const response = await api.put(`/chamados/${id}/status`, data);
    return response.data.data || response.data;
  },

  // Deletar chamado (Admin apenas)
  async deleteChamado(id: number): Promise<void> {
    await api.delete(`/chamados/${id}`);
  },

  // === ROTAS PARA USUÁRIOS COMUNS ===

  // Obter meus chamados (Usuários)
  async getMeusChamados(): Promise<Chamado[]> {
    const response = await api.get('/meus-chamados');
    return response.data.data || response.data || [];
  },

  // Obter um dos meus chamados por ID (Usuários)
  async getMeuChamado(id: number): Promise<Chamado> {
    const response = await api.get(`/meus-chamados/${id}`);
    return response.data.data || response.data;
  },

  // Deletar meu próprio chamado (Usuários - apenas não concluídos)
  async deleteMeuChamado(id: number): Promise<void> {
    await api.delete(`/meus-chamados/${id}`);
  },

  // Atualizar chamado completo (Admin apenas)
  async updateChamado(id: number, data: Partial<Chamado>): Promise<Chamado> {
    const response = await api.put(`/chamados/${id}`, data);
    return response.data.data || response.data;
  },
};
