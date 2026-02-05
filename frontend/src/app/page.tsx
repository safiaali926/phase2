'use client';

import React, { useEffect, useState } from 'react';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import { TaskList } from '@/components/TaskList/TaskList';
import { TaskForm } from '@/components/TaskForm/TaskForm';
import { TaskFormData } from '@/types/task';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { TaskCard } from '@/components/TaskCard/TaskCard';
import Link from 'next/link';

export default function HomePage() {
  const { tasks, loading, error, createTask } = useTasks();
  const { user, loading: authLoading } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [addTaskError, setAddTaskError] = useState<string | null>(null);

  const handleAddTask = async (data: TaskFormData) => {
    setAddTaskError(null);

    // Get the user ID from the authenticated user
    if (!user) {
      setAddTaskError('User not authenticated');
      return;
    }

    const response = await createTask(data, user.id);

    if (response.success) {
      setShowAddForm(false);
      // Show success message or notification
    } else {
      setAddTaskError(response.error || 'Failed to add task');
    }
  };

  // Calculate task statistics for display
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const activeTasks = tasks.filter(task => task.status === 'active').length;
  const overdueTasks = tasks.filter(task => {
    if (!task.dueDate) return false;
    return new Date(task.dueDate) < new Date() && task.status !== 'completed';
  }).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with login/signup buttons */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Todo Dashboard</h1>
            </div>
            <nav className="flex space-x-4">
              {!user ? (
                <>
                  <Link href="/login">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-sm px-3 py-1.5"
                    >
                      Login
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button
                      variant="default"
                      size="sm"
                      className="text-sm px-3 py-1.5"
                    >
                      Sign Up
                    </Button>
                  </Link>
                </>
              ) : (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-700">Welcome, {user.name}</span>
                  <Link href="/tasks">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-sm px-3 py-1.5"
                    >
                      My Tasks
                    </Button>
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Task Progress Section - Visible to all users */}
        <div className="mb-8">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Task Overview</h2>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-800">{totalTasks}</div>
                <div className="text-sm text-blue-600">Total Tasks</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-800">{completedTasks}</div>
                <div className="text-sm text-green-600">Completed</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-yellow-800">{activeTasks}</div>
                <div className="text-sm text-yellow-600">Active</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-red-800">{overdueTasks}</div>
                <div className="text-sm text-red-600">Overdue</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Progress</span>
                <span>{totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Task Section - Available to all users */}
        <div className="mb-8">
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <h2 className="text-xl font-bold text-gray-900">Add New Task</h2>
              <Button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 text-sm"
              >
                {showAddForm ? 'Cancel' : '+ Add Task'}
              </Button>
            </div>

            {showAddForm && (
              <div className="mb-8 max-w-2xl">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Task</h3>
                <TaskForm
                  onSubmit={handleAddTask}
                  loading={loading}
                  error={addTaskError}
                  submitButtonText="Add Task"
                />
              </div>
            )}

            {error && (
              <div className="rounded-md bg-red-50 p-4 mb-6">
                <div className="text-sm text-red-700">{error}</div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Tasks Section - Available to all users */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Tasks</h2>

          {tasks.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tasks.slice(0, 6).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleComplete={async (taskId, newStatus) => {
                    // Update the task status using patchTask
                    await patchTask(taskId, { status: newStatus });
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No tasks available yet. Add your first task!</p>
            </div>
          )}
        </div>

        {/* Call to Action for logged-out users */}
        {!user && (
          <div className="mt-8 text-center">
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to manage your tasks?</h3>
              <p className="text-gray-600 mb-4">Sign up to save your tasks and access them from anywhere.</p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="default"
                    className="px-6 py-2"
                  >
                    Login
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button
                    variant="default"
                    size="default"
                    className="px-6 py-2 bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    Sign Up
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}