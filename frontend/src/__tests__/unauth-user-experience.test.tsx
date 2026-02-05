import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import TaskManager from '../components/tasks/TaskManager';

// Mock the local storage service
jest.mock('../services/local-task-service', () => ({
  ...jest.requireActual('../services/local-task-service'),
  getAllTasks: jest.fn(() => []),
  createTask: jest.fn((taskData) => ({
    id: `mock-${Date.now()}`,
    ...taskData,
    created_at: new Date(),
    updated_at: new Date(),
  })),
  updateTask: jest.fn((id, updates) => ({
    id,
    ...updates,
    created_at: new Date(),
    updated_at: new Date(),
  })),
  deleteTask: jest.fn(() => true),
  toggleTaskStatus: jest.fn((id) => ({
    id,
    title: 'Test Task',
    status: 'completed',
    created_at: new Date(),
    updated_at: new Date(),
  })),
}));

describe('Unauthenticated User Experience', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });

  test('renders TaskManager component without authentication', async () => {
    render(<TaskManager />);

    // Wait for the component to load
    await waitFor(() => {
      expect(screen.getByText(/Task Manager/i)).toBeInTheDocument();
    });

    // Check if task creation form is visible
    expect(screen.getByPlaceholderText(/Task title/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Task description \(optional\)/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Task/i })).toBeInTheDocument();

    // Initially, no tasks should be displayed (empty state)
    expect(screen.queryByText(/No tasks yet/i)).toBeInTheDocument();
  });

  test('allows user to create a task', async () => {
    render(<TaskManager />);

    // Wait for the component to load
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Task title/i)).toBeInTheDocument();
    });

    // Fill in task details
    const titleInput = screen.getByPlaceholderText(/Task title/i);
    const addButton = screen.getByRole('button', { name: /Add Task/i });

    fireEvent.change(titleInput, { target: { value: 'Test Task' } });
    fireEvent.click(addButton);

    // Check if the task was created
    await waitFor(() => {
      expect(screen.getByText(/Test Task/i)).toBeInTheDocument();
    });
  });

  test('allows user to update task status', async () => {
    render(<TaskManager />);

    // Add a task first
    const titleInput = screen.getByPlaceholderText(/Task title/i);
    const addButton = screen.getByRole('button', { name: /Add Task/i });

    fireEvent.change(titleInput, { target: { value: 'Status Test Task' } });
    fireEvent.click(addButton);

    // Wait for task to be added
    await waitFor(() => {
      expect(screen.getByText(/Status Test Task/i)).toBeInTheDocument();
    });

    // Change task status to completed
    const markDoneButton = screen.getByText(/Mark Done/i);
    fireEvent.click(markDoneButton);

    // Check if status changed
    await waitFor(() => {
      expect(screen.getByText(/Completed/i)).toBeInTheDocument();
    });
  });

  test('allows user to delete a task', async () => {
    render(<TaskManager />);

    // Add a task first
    const titleInput = screen.getByPlaceholderText(/Task title/i);
    const addButton = screen.getByRole('button', { name: /Add Task/i });

    fireEvent.change(titleInput, { target: { value: 'Deletable Task' } });
    fireEvent.click(addButton);

    // Wait for task to be added
    await waitFor(() => {
      expect(screen.getByText(/Deletable Task/i)).toBeInTheDocument();
    });

    // Delete the task
    const deleteButton = screen.getByText(/Delete/i);
    fireEvent.click(deleteButton);

    // Wait for task to be removed
    await waitFor(() => {
      expect(screen.queryByText(/Deletable Task/i)).not.toBeInTheDocument();
    });
  });
});