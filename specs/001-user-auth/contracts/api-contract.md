# API Contract: User Authentication for Todo Web App

## Overview
This document specifies the API contracts for the progressive authentication system. The API follows REST conventions and uses JWT tokens for authentication.

## Authentication Endpoints

### POST /auth/register
Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "secure_password_123",
  "name": "John Doe"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "user": {
    "id": "uuid-string",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "jwt-token-string"
}
```

**Response (400 Bad Request):**
```json
{
  "error": "Invalid input",
  "details": ["Email format invalid", "Password too weak"]
}
```

**Response (409 Conflict):**
```json
{
  "error": "User already exists"
}
```

### POST /auth/login
Authenticate a user and return JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "secure_password_123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "id": "uuid-string",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "jwt-token-string"
}
```

**Response (401 Unauthorized):**
```json
{
  "error": "Invalid credentials"
}
```

### POST /auth/logout
Logout user and invalidate session.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

## Task Management Endpoints

### GET /tasks
Retrieve all tasks for authenticated user.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200 OK):**
```json
{
  "tasks": [
    {
      "id": "uuid-string",
      "title": "Sample task",
      "description": "Task description",
      "status": "pending",
      "user_id": "user-uuid",
      "created_at": "2023-01-01T00:00:00Z",
      "updated_at": "2023-01-01T00:00:00Z",
      "due_date": "2023-01-10T00:00:00Z"
    }
  ]
}
```

**Response (401 Unauthorized):**
```json
{
  "error": "Authentication required"
}
```

### POST /tasks
Create a new task for authenticated user.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request:**
```json
{
  "title": "New task",
  "description": "Task description",
  "status": "pending",
  "due_date": "2023-01-10T00:00:00Z"
}
```

**Response (201 Created):**
```json
{
  "task": {
    "id": "uuid-string",
    "title": "New task",
    "description": "Task description",
    "status": "pending",
    "user_id": "user-uuid",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z",
    "due_date": "2023-01-10T00:00:00Z"
  }
}
```

### GET /tasks/{task_id}
Get a specific task for authenticated user.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200 OK):**
```json
{
  "task": {
    "id": "uuid-string",
    "title": "Sample task",
    "description": "Task description",
    "status": "pending",
    "user_id": "user-uuid",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z",
    "due_date": "2023-01-10T00:00:00Z"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "error": "Authentication required"
}
```

**Response (404 Not Found):**
```json
{
  "error": "Task not found"
}
```

### PUT /tasks/{task_id}
Update a specific task for authenticated user.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request:**
```json
{
  "title": "Updated task title",
  "description": "Updated task description",
  "status": "in-progress",
  "due_date": "2023-01-15T00:00:00Z"
}
```

**Response (200 OK):**
```json
{
  "task": {
    "id": "uuid-string",
    "title": "Updated task title",
    "description": "Updated task description",
    "status": "in-progress",
    "user_id": "user-uuid",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-02T00:00:00Z",
    "due_date": "2023-01-15T00:00:00Z"
  }
}
```

### DELETE /tasks/{task_id}
Delete a specific task for authenticated user.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

## Unauthenticated User Endpoints

### GET /health
Health check endpoint available to all users.

**Response (200 OK):**
```json
{
  "status": "healthy",
  "timestamp": "2023-01-01T00:00:00Z"
}
```

## Error Response Format

All error responses follow this format:

```json
{
  "error": "Error message",
  "timestamp": "2023-01-01T00:00:00Z",
  "path": "/endpoint/path",
  "status_code": 401
}
```

## Authentication Requirements

- Endpoints that require authentication return 401 if JWT token is missing or invalid
- Endpoints verify that the user associated with the JWT can only access their own resources
- All authenticated requests must include `Authorization: Bearer <token>` header