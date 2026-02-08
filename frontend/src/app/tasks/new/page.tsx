'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import { TaskForm } from '@/components/TaskForm/TaskForm';
import { TaskFormData } from '@/types/task';
import { Spinner } from '@/components/ui/Spinner';

const NewTaskPage = () => {
  const router = useRouter();
  const { loading, createTask } = useTasks();
  const { user, loading: authLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (data: TaskFormData) => {
    if (!user) return;

    const payload: TaskFormData = {
      title: data.title,
      priority: data.priority,
      description: data.description || '',
      dueDate: data.dueDate || null,
    };

    try {
      const response = await createTask(payload, user.id);

      if (response.success) {
        router.push('/tasks');
      } else {
        setError(response.message || 'Failed to create task');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create task');
    }
  };

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
            Create New Task
          </h1>

          <TaskForm
            onSubmit={handleSubmit}
            loading={loading}
            error={error}
            submitButtonText="Create Task"
          />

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
