import axios, { AxiosError, AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const BACKEND_URL = 'https://10ab2c0a9d.na102.preview.abacusai.app';

const api: AxiosInstance = axios.create({
  baseURL: BACKEND_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let authToken: string | null = null;

api.interceptors.request.use(
  async (config) => {
    if (!authToken) {
      authToken = await AsyncStorage.getItem('authToken');
    }
    if (authToken && config.headers) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove(['authToken', 'user']);
      authToken = null;
      if (Platform.OS === 'web') {
        window.dispatchEvent(new CustomEvent('auth-logout'));
      }
    }
    return Promise.reject(error);
  }
);

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const getErrorMessage = (error: any): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<any>;
    if (axiosError.response?.data?.message) {
      return Array.isArray(axiosError.response.data.message)
        ? axiosError.response.data.message.join(', ')
        : axiosError.response.data.message;
    }
    if (axiosError.message === 'Network Error') {
      return 'Erro de conexao. Verifique sua internet.';
    }
    if (axiosError.code === 'ECONNABORTED') {
      return 'Tempo de espera esgotado. Tente novamente.';
    }
    return axiosError.message;
  }
  return error?.message || 'Erro desconhecido. Tente novamente.';
};

export default api;