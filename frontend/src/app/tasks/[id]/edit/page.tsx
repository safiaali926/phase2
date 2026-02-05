'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import { Task, TaskFormData } from '@/types/task';
import { TaskForm } from '@/components/TaskForm/TaskForm';
import { Spinner } from '@/components/ui/Spinner';

const EditTaskPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const { tasks, loading, error, fetchTask, updateTask } = useTasks();
  const { user, loading: authLoading } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [initialData, setInitialData] = useState<TaskFormData | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      // Redirect to login if not authenticated
      router.push('/login');
    } else if (user && typeof id === 'string') {
      // Fetch specific task when user is authenticated
      fetchTask(id);
    }
  }, [user, authLoading, id, fetchTask, router]);

  useEffect(() => {
    if (tasks.length > 0 && typeof id === 'string') {
      const foundTask = tasks.find(t => t.id === id);
      if (foundTask) {
        setTask(foundTask);
        // Prepare initial data for the form
        setInitialData({
          title: foundTask.title,
          description: foundTask.description,
          priority: foundTask.priority,
          dueDate: foundTask.dueDate || undefined,
        });
      }
    }
  }, [tasks, id]);

  const handleSubmit = async (data: TaskFormData) => {
    if (!task) return;

    setSubmitting(true);
    try {
      const response = await updateTask(task.id, {
        title: data.title,
        description: data.description,
        status: data.status, // This will be mapped to completed: true/false in the API layer
      });

      if (response.success) {
        // Redirect to task detail page after successful update
        router.push(`/tasks/${task.id}`);
      }
    } catch (err) {
      console.error('Error updating task:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return null; // Redirect will happen in useEffect
  }

  if (!task && !loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Task Not Found</h1>
          <p className="text-gray-600">The task you're looking for doesn't exist or may have been deleted.</p>
          <button
            onClick={() => router.push('/tasks')}
            className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Back to Tasks
          </button>
        </div>
      </div>
    );
  }

  if (!initialData) {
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
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Edit Task</h1>

          {error && (
            <div className="rounded-md bg-red-50 p-4 mb-4">
              <div className="text-sm text-red-700">{error}</div>
            </div>
          )}

          <TaskForm
            onSubmit={handleSubmit}
            loading={submitting}
            defaultValues={initialData}
            submitButtonText="Update Task"
          />

          <div className="mt-4">
            <button
              onClick={() => router.back()}
              className="text-indigo-600 hover:text-indigo-900"
            >
              ← Back to task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditTaskPage;