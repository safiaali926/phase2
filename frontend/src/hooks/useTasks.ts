import { useTasks as useTasksContext } from '@/contexts/tasks';

// This hook serves as a wrapper around the tasks context
// It can be extended with additional logic if needed
export const useTasks = () => {
  const context = useTasksContext();

  if (!context) {
    throw new Error('useTasks must be used within a TasksProvider');
  }

  return context;
};