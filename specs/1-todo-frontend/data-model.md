# Data Model: Frontend Implementation for Todo Full-Stack Web Application (Phase II)

## Overview
This document defines the frontend data models for the Todo application, including type definitions and data structures used in the application.

## Task Entity
- **Entity name**: Task
- **Fields**:
  - `id: string` - Unique identifier for the task
  - `title: string` - Title of the task (required)
  - `description: string` - Detailed description of the task (optional)
  - `status: 'active' | 'completed'` - Current status of the task
  - `priority: 'low' | 'medium' | 'high'` - Priority level of the task
  - `dueDate: Date | null` - Due date for the task (optional)
  - `completedAt: Date | null` - Timestamp when task was marked as completed (optional)
  - `createdAt: Date` - Timestamp when task was created
  - `updatedAt: Date` - Timestamp when task was last updated
  - `userId: string` - Reference to the user who owns the task
- **Validation rules**:
  - Title must be between 1 and 255 characters
  - Description must not exceed 1000 characters
  - Status must be either 'active' or 'completed'
  - Priority must be 'low', 'medium', or 'high'
- **State transitions**:
  - Status can transition from 'active' to 'completed' when marked complete
  - Status can transition from 'completed' to 'active' when unmarked complete

## User Entity
- **Entity name**: User
- **Fields**:
  - `id: string` - Unique identifier for the user
  - `email: string` - Email address of the user (required, unique)
  - `name: string` - Full name of the user (required)
  - `createdAt: Date` - Timestamp when user account was created
  - `updatedAt: Date` - Timestamp when user account was last updated
- **Validation rules**:
  - Email must follow standard email format
  - Name must be between 1 and 100 characters
  - Email must be unique across all users

## Authentication Token
- **Entity name**: AuthToken
- **Fields**:
  - `token: string` - JWT token string
  - `expiresAt: Date` - Expiration timestamp for the token
  - `userId: string` - Reference to the user associated with the token
- **Validation rules**:
  - Token must be a valid JWT format
  - expiresAt must be in the future
- **State transitions**:
  - Token becomes invalid after expiresAt timestamp

## Task Filters
- **Entity name**: TaskFilters
- **Fields**:
  - `status?: 'all' | 'active' | 'completed'` - Filter tasks by status
  - `priority?: 'low' | 'medium' | 'high'` - Filter tasks by priority
  - `sortBy?: 'createdAt' | 'updatedAt' | 'dueDate' | 'priority'` - Sort field for tasks
  - `order?: 'asc' | 'desc'` - Sort order (ascending or descending)
  - `page?: number` - Page number for pagination
  - `limit?: number` - Number of items per page

## API Response Format
- **Entity name**: ApiResponse
- **Fields**:
  - `success: boolean` - Indicates if the request was successful
  - `data?: any` - The response data (varies by endpoint)
  - `message?: string` - Optional message providing additional information
  - `error?: string` - Error message if the request failed
  - `details?: any` - Additional error details if applicable

## Pagination Metadata
- **Entity name**: PaginationMetadata
- **Fields**:
  - `currentPage: number` - Current page number
  - `totalPages: number` - Total number of pages
  - `totalItems: number` - Total number of items
  - `hasNextPage: boolean` - Whether there is a next page
  - `hasPrevPage: boolean` - Whether there is a previous page