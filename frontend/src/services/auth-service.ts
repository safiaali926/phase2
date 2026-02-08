'use client';

import ApiClient from './api-client';

interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

class AuthService {
  private apiClient: ApiClient;

  constructor() {
    this.apiClient = new ApiClient();
  }

  async register(userData: { email: string; password: string; name: string }) {
    // Map name to username for backend compatibility
    const backendData = {
      email: userData.email,
      password: userData.password,
      username: userData.name
    };

    const response = await this.apiClient.post<
      { email: string; password: string; username: string },
      AuthResponse
    >('/api/auth/signup', backendData);

    this.apiClient.setToken(response.data.token);
    localStorage.setItem('user_info', JSON.stringify(response.data.user));

    return response.data;
  }

  async login(credentials: { email: string; password: string }) {
    const response = await this.apiClient.post<
      { email: string; password: string },
      AuthResponse
    >('/api/auth/login', credentials);

    this.apiClient.setToken(response.data.token);
    localStorage.setItem('user_info', JSON.stringify(response.data.user));

    return response.data;
  }

  logout() {
    this.apiClient.clearToken();
    localStorage.removeItem('user_info');
  }
}

export default new AuthService();
