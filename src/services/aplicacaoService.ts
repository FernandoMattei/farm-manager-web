import api from './api';
import { Aplicacao, CreateAplicacaoData } from '../types';

export const aplicacaoService = {
  async getAplicacoesByTalhao(talhaoId: string): Promise<Aplicacao[]> {
    const response = await api.get<{ aplicacoes: Aplicacao[] }>(`/api/talhoes/${talhaoId}/aplicacoes`);
    // Backend retorna { aplicacoes: [...] }
    return response.data.aplicacoes || [];
  },

  async getAplicacao(id: string): Promise<Aplicacao> {
    const response = await api.get<{ aplicacao: Aplicacao }>(`/api/aplicacoes/${id}`);
    // Backend retorna { aplicacao: {...} }
    return response.data.aplicacao;
  },

  async createAplicacao(data: CreateAplicacaoData): Promise<Aplicacao> {
    const response = await api.post<{ aplicacao: Aplicacao }>('/api/aplicacoes', data);
    // Backend retorna { aplicacao: {...} }
    return response.data.aplicacao;
  },

  async updateAplicacao(id: string, data: Partial<CreateAplicacaoData>): Promise<Aplicacao> {
    const response = await api.patch<{ aplicacao: Aplicacao }>(`/api/aplicacoes/${id}`, data);
    // Backend retorna { aplicacao: {...} }
    return response.data.aplicacao;
  },

  async deleteAplicacao(id: string): Promise<void> {
    await api.delete(`/api/aplicacoes/${id}`);
  },

  async duplicateAplicacao(id: string, talhaoIds: string[]): Promise<{ message: string; count: number }> {
    const response = await api.post<{ message: string; count: number }>(`/api/aplicacoes/${id}/duplicate`, {
      talhaoIds,
    });
    return response.data;
  },
};
