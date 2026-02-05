'use client';

import React, { useEffect, useState } from 'react';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import { TaskList } from '@/components/TaskList/TaskList';
import { TaskFilters } from '@/types/task';
import { Pagination } from '@/components/ui/Pagination';
import { Spinner } from '@/components/ui/Spinner';
import { useRouter } from 'next/navigation';

const TasksPage = () => {
  const { tasks, loading, error, fetchTasks, setFilters, pagination, filters: currentFilters } = useTasks();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!authLoading && !user) {
      // Redirect to login if not authenticated
      router.push('/login');
    } else if (user) {
      // Fetch tasks when user is authenticated
      fetchTasks({ page: currentPage });
    }
  }, [user, authLoading, fetchTasks, currentPage, router]);

  const handleFiltersChange = (filters: TaskFilters) => {
    setFilters(filters);
    // Reset to first page when filters change
    setCurrentPage(1);
    fetchTasks({ ...filters, page: 1 });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Fetch with current filters but new page
    fetchTasks({ ...currentFilters, page });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return null; // Redirect will happen in useEffect
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Your Tasks</h1>
        <button
          onClick={() => router.push('/tasks/new')}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 w-full sm:w-auto"
        >
          Add New Task
        </button>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 mb-4">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}

      <TaskList
        tasks={tasks}
        loading={loading}
        onFiltersChange={handleFiltersChange}
        onToggleComplete={async (taskId, newStatus) => {
          // Update the task status using patchTask
          await patchTask(taskId, { status: newStatus });
        }}
      />

      {pagination && pagination.totalPages > 1 && (
        <Pagination pagination={pagination} onPageChange={handlePageChange} />
      )}
    </div>
  );
};

export default TasksPage;