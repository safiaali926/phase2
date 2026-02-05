import { getObject, setObject, removeItem } from '../utils/storage-utils';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in-progress' | 'completed';
  created_at: Date;
  updated_at: Date;
  due_date?: Date;
  is_synced?: boolean; // For tracking if task has been synced to cloud
}

class LocalTaskService {
  private static readonly STORAGE_KEY = 'local_tasks';

  /**
   * Get all local tasks from storage
   */
  public static getAllTasks(): Task[] {
    const tasks = getObject<Task[]>(LocalTaskService.STORAGE_KEY);
    return tasks ? tasks.map(task => ({
      ...task,
      created_at: new Date(task.created_at),
      updated_at: new Date(task.updated_at),
      due_date: task.due_date ? new Date(task.due_date) : undefined
    })) : [];
  }

  /**
   * Save all tasks to storage
   */
  private static saveTasks(tasks: Task[]): void {
    setObject(LocalTaskService.STORAGE_KEY, tasks);
  }

  /**
   * Get a specific task by ID
   */
  public static getTaskById(id: string): Task | undefined {
    const tasks = this.getAllTasks();
    return tasks.find(task => task.id === id);
  }

  /**
   * Create a new task
   */
  public static createTask(taskData: Omit<Task, 'id' | 'created_at' | 'updated_at'>): Task {
    const newTask: Task = {
      id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Simple ID generation
      ...taskData,
      created_at: new Date(),
      updated_at: new Date(),
      is_synced: taskData.is_synced ?? false
    };

    const tasks = this.getAllTasks();
    tasks.push(newTask);
    this.saveTasks(tasks);

    return newTask;
  }

  /**
   * Update an existing task
   */
  public static updateTask(id: string, taskUpdates: Partial<Omit<Task, 'id' | 'created_at'>>): Task | null {
    const tasks = this.getAllTasks();
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) {
      return null; // Task not found
    }

    const updatedTask = {
      ...tasks[taskIndex],
      ...taskUpdates,
      updated_at: new Date()
    } as Task;

    tasks[taskIndex] = updatedTask;
    this.saveTasks(tasks);

    return updatedTask;
  }

  /**
   * Delete a task
   */
  public static deleteTask(id: string): boolean {
    let tasks = this.getAllTasks();
    const initialLength = tasks.length;

    tasks = tasks.filter(task => task.id !== id);

    if (tasks.length === initialLength) {
      return false; // Task was not found and not deleted
    }

    this.saveTasks(tasks);
    return true;
  }

  /**
   * Toggle task status
   */
  public static toggleTaskStatus(id: string): Task | null {
    const tasks = this.getAllTasks();
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) {
      return null; // Task not found
    }

    const currentStatus = tasks[taskIndex].status;
    let newStatus: 'pending' | 'in-progress' | 'completed';

    switch (currentStatus) {
      case 'pending':
        newStatus = 'in-progress';
        break;
      case 'in-progress':
        newStatus = 'completed';
        break;
      case 'completed':
        newStatus = 'pending';
        break;
      default:
        newStatus = 'pending';
    }

    const updatedTask = {
      ...tasks[taskIndex],
      status: newStatus,
      updated_at: new Date()
    };

    tasks[taskIndex] = updatedTask;
    this.saveTasks(tasks);

    return updatedTask;
  }

  /**
   * Mark a task as synced (after it's been uploaded to cloud)
   */
  public static markTaskAsSynced(id: string): Task | null {
    return this.updateTask(id, { is_synced: true });
  }

  /**
   * Get all unsynced tasks (for sync operations)
   */
  public static getUnsyncedTasks(): Task[] {
    const tasks = this.getAllTasks();
    return tasks.filter(task => !task.is_synced);
  }

  /**
   * Clear all local tasks (useful for cleanup or sync completion)
   */
  public static clearAllTasks(): void {
    removeItem(LocalTaskService.STORAGE_KEY);
  }
}

export default LocalTaskService;