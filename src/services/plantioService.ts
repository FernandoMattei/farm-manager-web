import api from './api';
import { Plantio, CreatePlantioData } from '../types';

export const plantioService = {
  async getPlantiosByTalhao(talhaoId: string): Promise<Plantio[]> {
    const response = await api.get<{ plantios: Plantio[] }>(`/api/talhoes/${talhaoId}/plantios`);
    // Backend retorna { plantios: [...] }
    return response.data.plantios || [];
  },

  async getPlantio(id: string): Promise<Plantio> {
    const response = await api.get<{ plantio: Plantio }>(`/api/plantios/${id}`);
    // Backend retorna { plantio: {...} }
    return response.data.plantio;
  },

  async createPlantio(data: CreatePlantioData): Promise<Plantio> {
    const response = await api.post<{ plantio: Plantio }>('/api/plantios', data);
    // Backend retorna { plantio: {...} }
    return response.data.plantio;
  },

  async updatePlantio(id: string, data: Partial<CreatePlantioData>): Promise<Plantio> {
    const response = await api.patch<{ plantio: Plantio }>(`/api/plantios/${id}`, data);
    // Backend retorna { plantio: {...} }
    return response.data.plantio;
  },

  async deletePlantio(id: string): Promise<void> {
    await api.delete(`/api/plantios/${id}`);
  },
};
