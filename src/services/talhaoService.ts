import api from './api';
import { Talhao, CreateTalhaoData } from '../types';

export const talhaoService = {
  async getTalhoesByFazenda(fazendaId: string): Promise<Talhao[]> {
    const response = await api.get<{ talhoes: Talhao[] }>(`/api/farms/${fazendaId}/talhoes`);
    // Backend retorna { talhoes: [...] }
    return response.data.talhoes || [];
  },

  async getTalhao(id: string): Promise<Talhao> {
    const response = await api.get<{ talhao: Talhao }>(`/api/talhoes/${id}`);
    // Backend retorna { talhao: {...} }
    return response.data.talhao;
  },

  async createTalhao(data: CreateTalhaoData): Promise<Talhao> {
    const response = await api.post<{ talhao: Talhao }>('/api/talhoes', data);
    // Backend retorna { talhao: {...} }
    return response.data.talhao;
  },

  async updateTalhao(id: string, data: Partial<CreateTalhaoData>): Promise<Talhao> {
    const response = await api.patch<{ talhao: Talhao }>(`/api/talhoes/${id}`, data);
    // Backend retorna { talhao: {...} }
    return response.data.talhao;
  },

  async deleteTalhao(id: string): Promise<void> {
    await api.delete(`/api/talhoes/${id}`);
  },
};
