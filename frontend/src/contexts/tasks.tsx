'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Task, TaskFilters, ApiResponse, PaginationMetadata } from '@/types/user';
import { TaskFormData } from '@/types/task';
import { taskApi } from '@/lib/api';

interface TasksContextType {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  pagination: PaginationMetadata | null;
  filters: TaskFilters;
  fetchTasks: (filters?: TaskFilters) => Promise<void>;
  fetchTask: (taskId: string) => Promise<void>;
  createTask: (taskData: TaskFormData, userId: string) => Promise<ApiResponse<Task>>;
  updateTask: (taskId: string, taskData: Partial<TaskFormData>) => Promise<ApiResponse<Task>>;
  patchTask: (taskId: string, taskData: Partial<TaskFormData>) => Promise<ApiResponse<Task>>;
  deleteTask: (taskId: string) => Promise<ApiResponse<string>>;
  setFilters: (filters: TaskFilters) => void;
}

const TasksContext = createContext<TasksContextType | undefined>(undefined);

interface TasksProviderProps {
  children: ReactNode;
}

export const TasksProvider: React.FC<TasksProviderProps> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationMetadata | null>(null);
  const [filters, setFilters] = useState<TaskFilters>({});

  const fetchTasks = async (providedFilters?: TaskFilters) => {
    setLoading(true);
    setError(null);

    try {
      const activeFilters = providedFilters || filters;
      const response = await taskApi.getTasks(activeFilters);

      if (response.success && response.data) {
        setTasks(response.data.tasks);
        setPagination(response.data.pagination);
        // Update filters state with the provided filters
        if (providedFilters) {
          setFilters(prev => ({ ...prev, ...providedFilters }));
        }
      } else {
        setError(response.error || 'Failed to fetch tasks');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchTask = async (taskId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await taskApi.getTask(taskId);

      if (response.success && response.data) {
        // Update the specific task in the tasks array
        setTasks(prevTasks =>
          prevTasks.map(task => task.id === taskId ? response.data! : task)
        );
      } else {
        setError(response.error || 'Failed to fetch task');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch task');
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (taskData: TaskFormData, userId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await taskApi.createTask(taskData, userId);

      if (response.success && response.data) {
        // Add the new task to the beginning of the list
        setTasks(prevTasks => [response.data!, ...prevTasks]);
      } else {
        setError(response.error || 'Failed to create task');
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create task';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (taskId: string, taskData: Partial<TaskFormData>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await taskApi.updateTask(taskId, taskData);

      if (response.success && response.data) {
        // Update the task in the list
        setTasks(prevTasks =>
          prevTasks.map(task => task.id === taskId ? response.data! : task)
        );
      } else {
        setError(response.error || 'Failed to update task');
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update task';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const patchTask = async (taskId: string, taskData: Partial<TaskFormData>) => {
    setLoading(true);
    setError(null);

    try {
      const response = await taskApi.patchTask(taskId, taskData);

      if (response.success && response.data) {
        // Update the task in the list
        setTasks(prevTasks =>
          prevTasks.map(task => task.id === taskId ? response.data! : task)
        );
      } else {
        setError(response.error || 'Failed to update task');
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update task';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (taskId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await taskApi.deleteTask(taskId);

      if (response.success) {
        // Remove the task from the list
        setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
      } else {
        setError(response.error || 'Failed to delete task');
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete task';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  const value: TasksContextType = {
    tasks,
    loading,
    error,
    pagination,
    filters,
    fetchTasks,
    fetchTask,
    createTask,
    updateTask,
    patchTask,
    deleteTask,
    setFilters,
  };

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
};

export const useTasks = () => {
  const context = useContext(TasksContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TasksProvider');
  }
  return context;
};