import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { getToken, removeToken, isTokenExpired } from './auth';
import {
  ApiResponse,
  Task,
  TaskFilters,
  User,
  LoginCredentials,
  SignupData,
  PaginationMetadata
} from '@/types/user';
import { TaskFormData } from '@/types/task';

// Base API URL from environment variable
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Create axios instance with default configuration
const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = getToken();

    if (token) {
      if (isTokenExpired(token)) {
        // Token is expired, remove it and redirect to login
        removeToken();
        window.location.href = '/login';
        return Promise.reject(new Error('Token has expired'));
      }

      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - token might be invalid, remove it and redirect to login
      removeToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Helper function to convert backend user to frontend user
const mapBackendUserToFrontend = (backendUser: any): User => {
  return {
    id: backendUser.id.toString(), // Convert to string
    email: backendUser.email,
    name: backendUser.username, // Map username to name
    createdAt: new Date(backendUser.created_at), // Map snake_case to camelCase
    updatedAt: new Date(backendUser.updated_at), // Map snake_case to camelCase
  };
};

// AUTHENTICATION ENDPOINTS
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<ApiResponse<{ user: User; token: string }>> => {
    try {
      const response: AxiosResponse<any> = await api.post('/auth/login', credentials);

      // Transform the response to match frontend expectations
      if (response.data.success && response.data.user) {
        const mappedUser = mapBackendUserToFrontend(response.data.user);
        return {
          ...response.data,
          data: {
            user: mappedUser,
            token: response.data.token
          }
        };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Login failed',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Login failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  signup: async (userData: SignupData): Promise<ApiResponse<{ user: User; token: string }>> => {
    try {
      // Map frontend signup data to backend format
      const backendUserData = {
        email: userData.email,
        username: userData.name, // Map name to username
        password: userData.password
      };

      const response: AxiosResponse<any> = await api.post('/auth/signup', backendUserData);

      // Transform the response to match frontend expectations
      if (response.data.success && response.data.user) {
        const mappedUser = mapBackendUserToFrontend(response.data.user);
        return {
          ...response.data,
          data: {
            user: mappedUser,
            token: response.data.token
          }
        };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Signup failed',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Signup failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  logout: async (): Promise<ApiResponse<string>> => {
    try {
      const response: AxiosResponse<ApiResponse<string>> =
        await api.post('/auth/logout');
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Logout failed',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Logout failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  getProfile: async (): Promise<ApiResponse<User>> => {
    try {
      const response: AxiosResponse<any> = await api.get('/profile');

      // Transform the response to match frontend expectations
      if (response.data.success && response.data.user) {
        const mappedUser = mapBackendUserToFrontend(response.data.user);
        return {
          ...response.data,
          data: mappedUser
        };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Failed to get profile',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Failed to get profile',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  updateProfile: async (userData: Partial<User>): Promise<ApiResponse<User>> => {
    try {
      // Map frontend user data to backend format
      const backendUserData: any = {};

      if (userData.email) {
        backendUserData.email = userData.email;
      }
      if (userData.name) {
        backendUserData.username = userData.name; // Map name to username
      }

      const response: AxiosResponse<any> = await api.put('/profile', backendUserData);

      // Transform the response to match frontend expectations
      if (response.data.success && response.data) {
        const mappedUser = mapBackendUserToFrontend(response.data);
        return {
          ...response.data,
          data: mappedUser
        };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Failed to update profile',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Failed to update profile',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },
};

// Helper function to convert backend task to frontend task
const mapBackendTaskToFrontend = (backendTask: any): Task => {
  // Calculate completedAt based on the status and updated_at
  let completedAt: Date | null = null;
  if (backendTask.completed && backendTask.updated_at) {
    completedAt = new Date(backendTask.updated_at);
  }

  return {
    id: backendTask.id.toString(), // Convert to string
    title: backendTask.title,
    description: backendTask.description || "",
    status: backendTask.completed ? 'completed' : 'active', // Map boolean to status
    priority: 'medium', // Default priority since backend doesn't have this field
    dueDate: null, // Backend doesn't have due_date field
    completedAt: completedAt, // Set completedAt if completed
    createdAt: new Date(backendTask.created_at), // Map snake_case to camelCase
    updatedAt: new Date(backendTask.updated_at), // Map snake_case to camelCase
    userId: backendTask.owner_id.toString(), // Convert to string
  };
};

// Helper function to convert frontend task to backend task
const mapFrontendTaskToBackend = (frontendTask: Partial<TaskFormData>): any => {
  const result: any = {};

  if ('title' in frontendTask && frontendTask.title !== undefined) {
    result.title = frontendTask.title;
  }

  if ('description' in frontendTask && frontendTask.description !== undefined) {
    result.description = frontendTask.description;
  }

  if ('status' in frontendTask && frontendTask.status !== undefined) {
    result.completed = frontendTask.status === 'completed'; // Map status to completed boolean
  }

  return result;
};

// TASK ENDPOINTS
export const taskApi = {
  getTasks: async (filters?: TaskFilters): Promise<ApiResponse<{ tasks: Task[]; pagination: PaginationMetadata }>> => {
    try {
      const params = new URLSearchParams();

      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.priority) params.append('priority', filters.priority);
      if (filters?.sortBy) params.append('sortBy', filters.sortBy);
      if (filters?.order) params.append('order', filters.order.toUpperCase());

      const response: AxiosResponse<any> = await api.get('/tasks', { params });

      // Transform the response to match frontend expectations
      if (response.data.success && response.data.data && Array.isArray(response.data.data.tasks)) {
        const mappedTasks = response.data.data.tasks.map(mapBackendTaskToFrontend);
        return {
          ...response.data,
          data: {
            tasks: mappedTasks,
            pagination: response.data.data.pagination || null
          }
        };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Failed to get tasks',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Failed to get tasks',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  getTask: async (taskId: string): Promise<ApiResponse<Task>> => {
    try {
      const response: AxiosResponse<any> = await api.get(`/tasks/${taskId}`);

      // Transform the response to match frontend expectations
      if (response.data.success && response.data.data) {
        const mappedTask = mapBackendTaskToFrontend(response.data.data);
        return {
          ...response.data,
          data: mappedTask
        };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Failed to get task',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Failed to get task',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  createTask: async (taskData: TaskFormData, userId: string): Promise<ApiResponse<Task>> => {
    try {
      const backendTaskData = mapFrontendTaskToBackend(taskData);
      const response: AxiosResponse<any> = await api.post(`/${userId}/tasks`, backendTaskData);

      // Transform the response to match frontend expectations
      if (response.data.success && response.data) {
        const mappedTask = mapBackendTaskToFrontend(response.data);
        return {
          ...response.data,
          data: mappedTask
        };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Failed to create task',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Failed to create task',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  updateTask: async (taskId: string, taskData: Partial<TaskFormData>): Promise<ApiResponse<Task>> => {
    try {
      const backendTaskData = mapFrontendTaskToBackend(taskData);
      const response: AxiosResponse<any> = await api.put(`/tasks/${taskId}`, backendTaskData);

      // Transform the response to match frontend expectations
      if (response.data.success && response.data) {
        const mappedTask = mapBackendTaskToFrontend(response.data);
        return {
          ...response.data,
          data: mappedTask
        };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Failed to update task',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Failed to update task',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  patchTask: async (taskId: string, taskData: Partial<TaskFormData>): Promise<ApiResponse<Task>> => {
    try {
      const backendTaskData = mapFrontendTaskToBackend(taskData);
      const response: AxiosResponse<any> = await api.patch(`/tasks/${taskId}`, backendTaskData);

      // Transform the response to match frontend expectations
      if (response.data.success && response.data) {
        const mappedTask = mapBackendTaskToFrontend(response.data);
        return {
          ...response.data,
          data: mappedTask
        };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Failed to update task',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Failed to update task',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },

  deleteTask: async (taskId: string): Promise<ApiResponse<string>> => {
    try {
      const response: AxiosResponse<ApiResponse<string>> =
        await api.delete(`/tasks/${taskId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Failed to delete task',
          details: error.response?.data?.details || error.message
        };
      }
      return {
        success: false,
        error: 'Failed to delete task',
        details: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  },
};

export default api;