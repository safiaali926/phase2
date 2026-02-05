import React from 'react';
import { Task } from '@/types/task';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface TaskCardProps {
  task: Task;
  onToggleComplete?: (taskId: string, newStatus: 'active' | 'completed') => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onToggleComplete }) => {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'active':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleToggleComplete = () => {
    if (onToggleComplete) {
      const newStatus = task.status === 'active' ? 'completed' : 'active';
      onToggleComplete(task.id, newStatus);
    }
  };

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start gap-2">
          <div className="flex-1 min-w-0 w-full">
            <Link href={`/tasks/${task.id}`} className="focus:outline-none block">
              <span className="absolute inset-0" aria-hidden="true" />
              <h3 className={`text-lg font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'} truncate`}>{task.title}</h3>
            </Link>
            <p className="mt-1 text-sm text-gray-500 line-clamp-2">
              {task.description || 'No description provided'}
            </p>
          </div>
          <div className="sm:ml-4 flex-shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
            <div className="flex flex-col sm:flex-row gap-2">
              <Badge className={`${getStatusColor(task.status)} text-xs px-2 py-1 rounded-full`}>
                {task.status}
              </Badge>
              {onToggleComplete && (
                <Button
                  onClick={handleToggleComplete}
                  className={`px-2 py-1 rounded text-xs ${
                    task.status === 'active'
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  {task.status === 'active' ? '✓' : '↺'}
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 items-center justify-start">
          <div className="flex flex-wrap gap-2">
            <Badge className={`${getPriorityColor(task.priority)} text-xs px-2 py-1 rounded-full`}>
              {task.priority}
            </Badge>
            {task.dueDate && (
              <Badge className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                Due: {formatDate(task.dueDate)}
              </Badge>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center text-xs text-gray-500">
          <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};