import React, { useState } from 'react';
import { TaskFilters } from '@/types/task';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface FilterControlsProps {
  filters: TaskFilters;
  onFilterChange: (filters: TaskFilters) => void;
  onReset: () => void;
}

export const FilterControls: React.FC<FilterControlsProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const [searchQuery, setSearchQuery] = useState(filters.searchQuery || '');

  const handleStatusChange = (status: 'all' | 'active' | 'completed') => {
    onFilterChange({ ...filters, status, searchQuery });
  };

  const handlePriorityChange = (priority: 'all' | 'low' | 'medium' | 'high') => {
    onFilterChange({ ...filters, priority, searchQuery });
  };

  const handleSortChange = (sortBy: 'createdAt' | 'updatedAt' | 'dueDate' | 'priority') => {
    onFilterChange({ ...filters, sortBy, searchQuery });
  };

  const handleOrderChange = (order: 'asc' | 'desc') => {
    onFilterChange({ ...filters, order, searchQuery });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onFilterChange({ ...filters, searchQuery: query });
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow mb-6">
      <div className="mb-4">
        <Input
          type="text"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={handleSearchChange}
          className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <div className="flex space-x-2">
            {(['all', 'active', 'completed'] as const).map((status) => (
              <Button
                key={status}
                variant={filters.status === status ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleStatusChange(status)}
                className="capitalize"
              >
                {status}
              </Button>
            ))}
          </div>
        </div>

        {/* Priority Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
          <div className="flex space-x-2">
            {(['all', 'low', 'medium', 'high'] as const).map((priority) => (
              <Button
                key={priority}
                variant={filters.priority === priority ? 'default' : 'outline'}
                size="sm"
                onClick={() => handlePriorityChange(priority)}
                className="capitalize"
              >
                {priority}
              </Button>
            ))}
          </div>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
          <select
            value={filters.sortBy || ''}
            onChange={(e) => handleSortChange(e.target.value as any)}
            className="w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
          >
            <option value="">Default</option>
            <option value="createdAt">Created At</option>
            <option value="updatedAt">Updated At</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>
        </div>

        {/* Sort Order */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
          <div className="flex space-x-2">
            {(['asc', 'desc'] as const).map((order) => (
              <Button
                key={order}
                variant={filters.order === order ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleOrderChange(order)}
                className="capitalize"
              >
                {order}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <Button variant="outline" size="sm" onClick={onReset}>
          Reset Filters
        </Button>
      </div>
    </div>
  );
};