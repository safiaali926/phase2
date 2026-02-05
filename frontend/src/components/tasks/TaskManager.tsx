import React, { useState, useEffect } from 'react';
import LocalTaskService, { Task } from '../../services/local-task-service';

const TaskManager: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [loading, setLoading] = useState(true);

  // Load tasks on component mount
  useEffect(() => {
    const savedTasks = LocalTaskService.getAllTasks();
    setTasks(savedTasks);
    setLoading(false);
  }, []);

  // Refresh tasks when needed
  const refreshTasks = () => {
    const savedTasks = LocalTaskService.getAllTasks();
    setTasks(savedTasks);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) return;

    const newTask = LocalTaskService.createTask({
      title: newTaskTitle,
      description: newTaskDescription,
      status: 'pending'
    });

    setTasks([...tasks, newTask]);
    setNewTaskTitle('');
    setNewTaskDescription('');
  };

  const handleToggleStatus = (taskId: string) => {
    const updatedTask = LocalTaskService.toggleTaskStatus(taskId);
    if (updatedTask) {
      refreshTasks(); // Reload tasks to update the state
    }
  };

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
    LocalTaskService.updateTask(taskId, updates);
    refreshTasks(); // Reload tasks to update the state
  };

  const handleDeleteTask = (taskId: string) => {
    const success = LocalTaskService.deleteTask(taskId);
    if (success) {
      setTasks(tasks.filter(task => task.id !== taskId));
    }
  };

  if (loading) {
    return <div>Loading tasks...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Task Manager</h1>

      {/* Task Creation Form */}
      <form onSubmit={handleAddTask} className="mb-6 p-4 bg-gray-100 rounded-lg">
        <div className="mb-3">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Task title"
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div className="mb-3">
          <textarea
            value={newTaskDescription}
            onChange={(e) => setNewTaskDescription(e.target.value)}
            placeholder="Task description (optional)"
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={2}
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Add Task
        </button>
      </form>

      {/* Task List */}
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Your Tasks ({tasks.length})</h2>

        {tasks.length === 0 ? (
          <p className="text-gray-500 italic">No tasks yet. Add a task to get started!</p>
        ) : (
          <ul className="space-y-2">
            {tasks.map((task) => (
              <li key={task.id} className="p-3 border rounded-lg bg-white shadow-sm">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className={`font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : ''}`}>
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-gray-600 text-sm mt-1">{task.description}</p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        task.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : task.status === 'in-progress'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-green-100 text-green-800'
                      }`}>
                        {task.status.replace('-', ' ')}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(task.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleToggleStatus(task.id)}
                      className={`px-3 py-1 text-xs rounded ${
                        task.status === 'completed'
                          ? 'bg-gray-200 text-gray-700'
                          : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                      }`}
                    >
                      {task.status === 'completed' ? 'Completed' : 'Mark Done'}
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Task editing controls */}
                <div className="mt-2 flex gap-2">
                  <select
                    value={task.status}
                    onChange={(e) => handleUpdateTask(task.id, { status: e.target.value as any })}
                    className="text-xs border rounded p-1"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default TaskManager;