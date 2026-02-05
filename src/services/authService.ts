import api, { setAuthToken } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LoginCredentials, RegisterData, AuthResponse, User } from '../types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/login', credentials);
    const { token, user } = response.data;
    
    await AsyncStorage.setItem('authToken', token);
    await AsyncStorage.setItem('user', JSON.stringify(user));
    setAuthToken(token);
    
    return response.data;
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/register', data);
    const { token, user } = response.data;
    
    await AsyncStorage.setItem('authToken', token);
    await AsyncStorage.setItem('user', JSON.stringify(user));
    setAuthToken(token);
    
    return response.data;
  },

  async logout(): Promise<void> {
    await AsyncStorage.multiRemove(['authToken', 'user']);
    setAuthToken(null);
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const userStr = await AsyncStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  async getAuthToken(): Promise<string | null> {
    return await AsyncStorage.getItem('authToken');
  },

  async refreshUserData(): Promise<User> {
    const response = await api.get<User>('/api/auth/me');
    await AsyncStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  },
};
