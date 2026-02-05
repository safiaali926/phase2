import ApiClient from './api-client';
import { setAuthToken, setUserInfo, clearAuthStorage } from '../utils/storage-utils';

class AuthService {
  private apiClient: ApiClient;

  constructor() {
    this.apiClient = new ApiClient();
  }

  /**
   * Register a new user
   */
  async register(userData: { email: string; password: string; name: string }) {
    try {
      const response = await this.apiClient.post('/auth/register', userData);

      // Store the token and user info
      if (response.data.token) {
        setAuthToken(response.data.token);
      }

      if (response.data.user) {
        setUserInfo(response.data.user);
      }

      return response.data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Log in a user
   */
  async login(credentials: { email: string; password: string }) {
    try {
      const response = await this.apiClient.post('/auth/login', credentials);

      // Store the token and user info
      if (response.data.token) {
        setAuthToken(response.data.token);
      }

      if (response.data.user) {
        setUserInfo(response.data.user);
      }

      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Log out the current user
   */
  async logout() {
    try {
      // Call the logout endpoint if needed
      await this.apiClient.post('/auth/logout');
    } catch (error) {
      console.warn('Logout endpoint error:', error);
      // Continue with local cleanup even if server request fails
    } finally {
      // Clear local storage regardless of server response
      clearAuthStorage();
    }
  }

  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    const token = this.getStoredToken();
    return !!token;
  }

  /**
   * Get the stored auth token
   */
  getStoredToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  /**
   * Get the stored user info
   */
  getStoredUserInfo(): { id: string; email: string; name: string } | null {
    const userStr = localStorage.getItem('user_info');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        console.error('Error parsing user info from storage:', e);
        return null;
      }
    }
    return null;
  }

  /**
   * Refresh the authentication token
   */
  async refreshToken(): Promise<string | null> {
    // In a real implementation, you'd have a refresh token endpoint
    // For now, we'll just return the existing token or null
    // Or we could implement a token refresh endpoint

    const token = this.getStoredToken();

    // In a real implementation, you would make a request to a refresh endpoint
    // Here's a placeholder for what it would look like:
    /*
    if (token) {
      try {
        const response = await this.apiClient.post('/auth/refresh', {}, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const newToken = response.data.token;
        setAuthToken(newToken);
        return newToken;
      } catch (error) {
        console.error('Token refresh failed:', error);
        // Clear auth storage if refresh fails
        clearAuthStorage();
        return null;
      }
    }
    */

    return token;
  }

  /**
   * Verify the current user's token
   */
  async verifyToken(): Promise<boolean> {
    try {
      // Attempt to make a request to a protected endpoint
      await this.apiClient.get('/health');
      return true;
    } catch (error) {
      console.error('Token verification failed:', error);
      return false;
    }
  }
}

export default new AuthService();