import React, { useState } from 'react';
import { Task, TaskFilters } from '@/types/task';
import { TaskCard } from '@/components/TaskCard/TaskCard';
import { FilterControls } from '@/components/TaskList/FilterControls';
import { Spinner } from '@/components/ui/Spinner';

interface TaskListProps {
  tasks: Task[];
  loading: boolean;
  onFiltersChange?: (filters: TaskFilters) => void;
  onToggleComplete?: (taskId: string, newStatus: 'active' | 'completed') => void;
}

export const TaskList: React.FC<TaskListProps> = ({ tasks, loading, onFiltersChange, onToggleComplete }) => {
  const [localFilters, setLocalFilters] = useState<TaskFilters>({});

  const handleFilterChange = (filters: TaskFilters) => {
    setLocalFilters(filters);
    if (onFiltersChange) {
      onFiltersChange(filters);
    }
  };

  const handleResetFilters = () => {
    setLocalFilters({});
    if (onFiltersChange) {
      onFiltersChange({});
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  // Apply filters locally for enhanced UX
  let filteredTasks = [...tasks];

  if (localFilters.status && localFilters.status !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.status === localFilters.status);
  }

  if (localFilters.priority && localFilters.priority !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.priority === localFilters.priority);
  }

  // Apply search filter
  if (localFilters.searchQuery) {
    const query = localFilters.searchQuery.toLowerCase();
    filteredTasks = filteredTasks.filter(task =>
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query)
    );
  }

  if (localFilters.sortBy) {
    filteredTasks.sort((a, b) => {
      let aValue: any = a[localFilters.sortBy!];
      let bValue: any = b[localFilters.sortBy!];

      // Handle date comparison
      if (localFilters.sortBy === 'dueDate' || localFilters.sortBy === 'createdAt' || localFilters.sortBy === 'updatedAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (localFilters.order === 'desc') {
        return aValue < bValue ? 1 : -1;
      } else {
        return aValue > bValue ? 1 : -1;
      }
    });
  }

  if (filteredTasks.length === 0) {
    return (
      <div>
        <FilterControls
          filters={localFilters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900">No tasks</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating a new task.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <FilterControls
        filters={localFilters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTasks.map((task) => (
          <TaskCard key={task.id} task={task} onToggleComplete={onToggleComplete} />
        ))}
      </div>
    </div>
  );
};