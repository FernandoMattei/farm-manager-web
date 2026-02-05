import api from './api';
import { Farm, CreateFarmData } from '../types';

export const farmService = {
  async getFarms(): Promise<Farm[]> {
    console.log('farmService: Calling GET /api/farms');
    const response = await api.get<{ farms: Farm[] }>('/api/farms');
    console.log('farmService: Response status:', response.status);
    console.log('farmService: Response data:', JSON.stringify(response.data).substring(0, 200));
    // Backend retorna { farms: [...] }, precisamos extrair o array
    return response.data.farms || [];
  },

  async getFarm(id: string): Promise<Farm> {
    const response = await api.get<{ farm: Farm }>(`/api/farms/${id}`);
    // Backend retorna { farm: { ..., talhoes: [...] } }
    return response.data.farm;
  },

  async createFarm(data: CreateFarmData): Promise<Farm> {
    console.log('farmService: Creating farm with data:', JSON.stringify(data));
    const response = await api.post<{ farm: Farm }>('/api/farms', data);
    console.log('farmService: Created farm response:', JSON.stringify(response.data));
    // Backend retorna { farm: {...} }
    return response.data.farm;
  },

  async updateFarm(id: string, data: Partial<CreateFarmData>): Promise<Farm> {
    const response = await api.patch<{ farm: Farm }>(`/api/farms/${id}`, data);
    // Backend retorna { farm: {...} }
    return response.data.farm;
  },

  async deleteFarm(id: string): Promise<void> {
    await api.delete(`/api/farms/${id}`);
  },
};
