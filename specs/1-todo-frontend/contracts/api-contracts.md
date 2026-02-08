# API Contracts: Frontend Implementation for Todo Full-Stack Web Application (Phase II)

## Overview
This document defines the API contracts between the frontend and backend for the Todo application. These contracts ensure consistent communication and data exchange between the client and server.

## Authentication API Contracts

### POST /api/auth/login
**Description**: Authenticate user and return JWT token

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "token": "jwt-token-string"
  }
}
```

**Response (Error)**:
```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

### POST /api/auth/signup
**Description**: Register new user and return JWT token

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "token": "jwt-token-string"
  }
}
```

**Response (Error)**:
```json
{
  "success": false,
  "error": "Email already exists"
}
```

## Task Management API Contracts

### GET /api/tasks
**Description**: Retrieve all tasks for the authenticated user

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Query Parameters**:
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Number of items per page (default: 10, max: 100)
- `status` (optional): Filter by status ('all', 'active', 'completed')
- `priority` (optional): Filter by priority ('low', 'medium', 'high')
- `sortBy` (optional): Sort by field ('createdAt', 'updatedAt', 'dueDate', 'priority')
- `order` (optional): Sort order ('asc', 'desc')

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "task-id",
        "title": "Task Title",
        "description": "Task Description",
        "status": "active",
        "priority": "high",
        "dueDate": "2023-12-31T23:59:59Z",
        "completedAt": null,
        "createdAt": "2023-01-01T00:00:00Z",
        "updatedAt": "2023-01-01T00:00:00Z",
        "userId": "user-id"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalItems": 1,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

### GET /api/tasks/:id
**Description**: Retrieve a specific task by ID

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "task-id",
      "title": "Task Title",
      "description": "Task Description",
      "status": "active",
      "priority": "high",
      "dueDate": "2023-12-31T23:59:59Z",
      "completedAt": null,
      "createdAt": "2023-01-01T00:00:00Z",
      "updatedAt": "2023-01-01T00:00:00Z",
      "userId": "user-id"
    }
  }
}
```

### POST /api/tasks
**Description**: Create a new task

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request**:
```json
{
  "title": "New Task",
  "description": "Task Description",
  "priority": "medium",
  "dueDate": "2023-12-31T23:59:59Z"
}
```

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "task-id",
      "title": "New Task",
      "description": "Task Description",
      "status": "active",
      "priority": "medium",
      "dueDate": "2023-12-31T23:59:59Z",
      "completedAt": null,
      "createdAt": "2023-01-01T00:00:00Z",
      "updatedAt": "2023-01-01T00:00:00Z",
      "userId": "user-id"
    }
  }
}
```

### PUT /api/tasks/:id
**Description**: Update an existing task completely

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request**:
```json
{
  "title": "Updated Task",
  "description": "Updated Description",
  "status": "completed",
  "priority": "high",
  "dueDate": "2023-12-31T23:59:59Z"
}
```

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "task-id",
      "title": "Updated Task",
      "description": "Updated Description",
      "status": "completed",
      "priority": "high",
      "dueDate": "2023-12-31T23:59:59Z",
      "completedAt": "2023-01-01T12:00:00Z",
      "createdAt": "2023-01-01T00:00:00Z",
      "updatedAt": "2023-01-01T12:00:00Z",
      "userId": "user-id"
    }
  }
}
```

### PATCH /api/tasks/:id
**Description**: Partially update an existing task

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request**:
```json
{
  "title": "Updated Task Title",
  "status": "completed"
}
```

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "task-id",
      "title": "Updated Task Title",
      "description": "Original Description",
      "status": "completed",
      "priority": "original-priority",
      "dueDate": "original-due-date",
      "completedAt": "2023-01-01T12:00:00Z",
      "createdAt": "2023-01-01T00:00:00Z",
      "updatedAt": "2023-01-01T12:00:00Z",
      "userId": "user-id"
    }
  }
}
```

### DELETE /api/tasks/:id
**Description**: Delete a specific task

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response (Success)**:
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

## User Profile API Contracts

### GET /api/profile
**Description**: Get current user profile information

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "name": "John Doe",
      "createdAt": "2023-01-01T00:00:00Z",
      "updatedAt": "2023-01-01T00:00:00Z"
    }
  }
}
```

### PUT /api/profile
**Description**: Update user profile information

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request**:
```json
{
  "name": "John Smith",
  "email": "john.smith@example.com"
}
```

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-id",
      "email": "john.smith@example.com",
      "name": "John Smith",
      "createdAt": "2023-01-01T00:00:00Z",
      "updatedAt": "2023-01-01T12:00:00Z"
    }
  }
}
```

## Error Response Contract

All error responses follow this structure:
```json
{
  "success": false,
  "error": "Error message",
  "details": "Optional detailed error information"
}
```

## HTTP Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation error)
- `401`: Unauthorized (invalid/expired token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found (resource doesn't exist)
- `409`: Conflict (duplicate email, etc.)
- `422`: Unprocessable Entity (validation failed)
- `500`: Internal Server Error