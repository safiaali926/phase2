'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import { Task } from '@/types/task';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

const TaskDetailPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const { tasks, loading, error, fetchTask, patchTask, deleteTask } = useTasks();
  const { user, loading: authLoading } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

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
      }
    }
  }, [tasks, id]);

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

  const handleToggleComplete = async () => {
    if (!task) return;

    const updatedStatus = task.status === 'active' ? 'completed' : 'active';
    const completedAt = updatedStatus === 'completed' ? new Date() : null;

    await patchTask(task.id, {
      status: updatedStatus,
      completedAt: completedAt,
    });

    // Update local state
    setTask({
      ...task,
      status: updatedStatus,
      completedAt: completedAt,
    });
  };

  const handleDelete = async () => {
    if (!task) return;

    setDeleting(true);
    try {
      const response = await deleteTask(task.id);
      if (response.success) {
        // Redirect back to tasks list after deletion
        router.push('/tasks');
      } else {
        setDeleting(false);
      }
    } catch (err) {
      setDeleting(false);
    }
  };

  const handleEdit = () => {
    router.push(`/tasks/${task?.id}/edit`);
  };

  if (!task) {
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

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start gap-4 mb-6">
          <div className="w-full">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{task.title}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className={`px-2 py-1 rounded-full text-xs ${
                task.status === 'completed'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {task.status}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs ${
                task.priority === 'high'
                  ? 'bg-red-100 text-red-800'
                  : task.priority === 'medium'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
              }`}>
                {task.priority}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button
              onClick={handleToggleComplete}
              className={`px-3 py-1 rounded-md text-sm w-full sm:w-auto ${
                task.status === 'active'
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {task.status === 'active' ? 'Mark Complete' : 'Mark Active'}
            </Button>
            <Button
              onClick={handleEdit}
              className="bg-indigo-600 text-white px-3 py-1 rounded-md text-sm hover:bg-indigo-700 w-full sm:w-auto"
            >
              Edit
            </Button>
            <Button
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 text-white px-3 py-1 rounded-md text-sm hover:bg-red-700 disabled:opacity-50 w-full sm:w-auto"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-4 mb-4">
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <h2 className="text-sm font-medium text-gray-500">Description</h2>
            <p className="mt-1 text-gray-900">
              {task.description || 'No description provided'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h2 className="text-sm font-medium text-gray-500">Due Date</h2>
              <p className="mt-1 text-gray-900">
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-medium text-gray-500">Created At</h2>
              <p className="mt-1 text-gray-900">
                {new Date(task.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {task.completedAt && (
            <div>
              <h2 className="text-sm font-medium text-gray-500">Completed At</h2>
              <p className="mt-1 text-gray-900">
                {new Date(task.completedAt).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6">
          <button
            onClick={() => router.push('/tasks')}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 w-full sm:w-auto"
          >
            Back to Tasks
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailPage;