'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import { TaskForm } from '@/components/TaskForm/TaskForm';
import { TaskFormData } from '@/types/task';
import { Spinner } from '@/components/ui/Spinner';

const NewTaskPage = () => {
  const router = useRouter();
  const { loading, error, createTask } = useTasks();
  const { user, loading: authLoading } = useAuth();

  const handleSubmit = async (data: TaskFormData) => {
    if (!user) {
      return;
    }

    const response = await createTask(data, user.id);

    if (response.success) {
      // Redirect to tasks list after successful creation
      router.push('/tasks');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    // Redirect to login if not authenticated
    router.push('/login');
    return null;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Create New Task</h1>

          {error && (
            <div className="rounded-md bg-red-50 p-4 mb-4">
              <div className="text-sm text-red-700">{error}</div>
            </div>
          )}

          <TaskForm onSubmit={handleSubmit} loading={loading} submitButtonText="Create Task" />

          <div className="mt-4">
            <button
              onClick={() => router.back()}
              className="text-indigo-600 hover:text-indigo-900"
            >
              ← Back to tasks
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewTaskPage;