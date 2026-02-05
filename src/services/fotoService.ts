import api from './api';
import { TalhaoFoto, UploadFotoData } from '../types';

export const fotoService = {
  async getFotos(talhaoId: string): Promise<TalhaoFoto[]> {
    const response = await api.get<{ fotos: TalhaoFoto[] }>(`/api/talhoes/${talhaoId}/fotos`);
    return response.data.fotos || [];
  },

  async uploadFoto(talhaoId: string, data: UploadFotoData): Promise<TalhaoFoto> {
    const response = await api.post<{ foto: TalhaoFoto }>(`/api/talhoes/${talhaoId}/fotos`, data);
    return response.data.foto;
  },

  async deleteFoto(talhaoId: string, fotoId: string): Promise<void> {
    await api.delete(`/api/talhoes/${talhaoId}/fotos/${fotoId}`);
  },
};
