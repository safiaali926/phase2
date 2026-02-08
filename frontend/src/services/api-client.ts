import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor(baseURL: string = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080') {
    this.baseURL = baseURL;

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Attach token automatically
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Auto logout on 401
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.clearToken();
        }
        return Promise.reject(error);
      }
    );
  }

  // ================= TOKEN =================

  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  public setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  public clearToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  // ================= ERROR HANDLER =================

  private handleError(error: any): Promise<never> {
    console.error('API Error:', error);

    if (error.response) {
      const { status, data } = error.response;

      if (status === 401) {
        this.clearToken();
        return Promise.reject(new Error('Authentication required.'));
      }

      if (status === 403) {
        return Promise.reject(new Error('Access denied.'));
      }

      if (status === 404) {
        return Promise.reject(new Error('Resource not found.'));
      }

      if (status >= 500) {
        return Promise.reject(new Error('Server error.'));
      }

      return Promise.reject(
        new Error(data?.detail || data?.error || `HTTP Error ${status}`)
      );
    }

    if (error.request) {
      return Promise.reject(new Error('Network error.'));
    }

    return Promise.reject(new Error(error.message || 'Unexpected error.'));
  }

  // ================= METHODS =================

  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    try {
      return await this.client.get<T>(url, config);
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async post<T, R = T>(
    url: string,
    data?: T,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<R>> {
    try {
      return await this.client.post<R>(url, data, config);
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async put<T, R = T>(
    url: string,
    data?: T,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<R>> {
    try {
      return await this.client.put<R>(url, data, config);
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async patch<T, R = T>(
    url: string,
    data?: T,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<R>> {
    try {
      return await this.client.patch<R>(url, data, config);
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async delete<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    try {
      return await this.client.delete<T>(url, config);
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async request<T>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    try {
      return await this.client.request<T>(config);
    } catch (error) {
      return this.handleError(error);
    }
  }
}

export default ApiClient;
