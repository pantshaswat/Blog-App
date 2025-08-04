import api from './api';

export interface LoginData {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  password: string;
  email: string;
}

export const authService = {
  async login(data: LoginData) {
    const response = await api.post('/login/', data);
    return response.data;
  },

  async register(data: RegisterData) {
    const response = await api.post('/register/', data);
    return response.data;
  },

  async logout() {
    try {
      await api.post('/logout/');
    } catch (error) {
      // Even if logout fails on server, we still logout on client
      console.error('Logout error:', error);
    }
  },

  async refreshToken(refreshToken: string) {
    const response = await api.post('/refresh/', {
      refresh_token: refreshToken,
    });
    return response.data;
  },
};