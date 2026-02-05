import api from './api';
import { DailyReport, Plantio, Aplicacao } from '../types';

export const reportService = {
  async getDailyReport(date: string): Promise<DailyReport> {
    const response = await api.get<DailyReport>(`/api/reports/daily?date=${date}`);
    return response.data;
  },

  async getHistory(startDate?: string, endDate?: string): Promise<{
    plantios: Plantio[];
    aplicacoes: Aplicacao[];
  }> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get(`/api/reports/history?${params.toString()}`);
    return response.data;
  },

  async downloadProductsExcel(startDate?: string, endDate?: string, farmId?: string): Promise<string> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (farmId) params.append('farmId', farmId);
    
    const response = await api.get(`/api/reports/products-excel?${params.toString()}`, {
      responseType: 'arraybuffer',
    });
    
    // Convert arraybuffer to base64
    const base64 = btoa(
      new Uint8Array(response.data)
        .reduce((data, byte) => data + String.fromCharCode(byte), '')
    );
    return base64;
  },
};
