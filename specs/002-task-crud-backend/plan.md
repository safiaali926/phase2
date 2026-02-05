# Implementation Plan: Task CRUD Backend API

**Feature**: 002-task-crud-backend
**Created**: 2026-01-21
**Status**: Draft
**Based on**: specs/002-task-crud-backend/spec.md

## Architecture Overview

The backend will implement a secure task management API using FastAPI, SQLModel, and JWT authentication to ensure users can only access their own tasks.

## Environment Configuration

The following environment variables must be configured for the backend:

```
BETTER_AUTH_SECRET="Q5pJounMSugrPe6BuZXbfNXQ6rfV0TJn"
BETTER_AUTH_URL="http://localhost:3000"
DATABASE_URL="postgresql://neondb_owner:npg_NzPB5ms0nkHA@ep-mute-forest-ahzohb1c-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
```

## Reference Documents

For detailed information about this implementation, refer to the following documents:

- **[Data Model](./data-model.md)**: Complete database schema, entity relationships, and API models
- **[Research & Best Practices](./research.md)**: JWT authentication best practices, optimization strategies, and security measures
- **[Quick Start Guide](./quick-start.md)**: Setup instructions, API testing examples, and troubleshooting tips

## Implementation Steps

### Step 1 – Project Setup
- [ ] Initialize FastAPI project structure
- [ ] Install required packages: fastapi, uvicorn, sqlmodel, psycopg2-binary, python-jose, passlib, python-multipart
- [ ] Create requirements.txt with exact versions
- [ ] Set up basic project structure with proper imports

### Step 2 – Database Connection
- [ ] Configure database connection in db.py for Neon PostgreSQL using DATABASE_URL
- [ ] Implement Session dependency for database operations
- [ ] Test DB connectivity with sample query
- [ ] Add connection pooling settings appropriate for Neon Serverless

### Step 3 – Models
- [ ] Implement Task SQLModel class in models.py with:
  - Required title field
  - Optional description field
  - Completed boolean status
  - owner_id foreign key to User
  - created_at and updated_at timestamps
  - Proper constraints and validation
- [ ] Implement User SQLModel class with:
  - Unique email and username fields
  - password_hash field
  - Created and updated timestamps
- [ ] Define relationships between Task and User models

### Step 4 – JWT Authentication Middleware
- [ ] Create authentication middleware in dependencies.py to:
  - Extract JWT from Authorization header
  - Verify signature with BETTER_AUTH_SECRET
  - Decode user_id from token
  - Attach user_id to request context for filtering
  - Handle expired/invalid tokens appropriately
- [ ] Create reusable dependency function for route protection

### Step 5 – API Routes
- [ ] Implement all task endpoints in routes/tasks.py:
  - POST /tasks: Create new task (validate title required)
  - GET /tasks: List user's tasks (filter by user_id)
  - PUT /tasks/{id}: Update task (validate user ownership)
  - DELETE /tasks/{id}: Delete task (validate user ownership)
  - PATCH /tasks/{id}/toggle: Toggle completion status (validate user ownership)
- [ ] Add input validation: title required, description ≤ 1000 chars
- [ ] Return appropriate HTTP codes (200, 201, 400, 401, 404) and JSON responses
- [ ] Implement proper error handling for all edge cases

### Step 6 – Testing
- [ ] Test endpoints using HTTP client:
  - CRUD operations with valid JWT
  - Completion toggle functionality
  - Unauthorized access attempts (should return 401)
  - Access to tasks not owned by user (should return 404)
  - Validation of required fields
- [ ] Test error scenarios and ensure proper HTTP codes
- [ ] Verify data integrity and user isolation

### Step 7 – Frontend Integration
- [ ] Ensure endpoints match frontend API client expectations (check /lib/api.ts if available)
- [ ] Validate JWT token handling from Better Auth
- [ ] Test compatibility with existing Next.js frontend
- [ ] Verify response format matches frontend requirements

### Step 8 – Documentation
- [ ] Add comprehensive docstrings to all modules
- [ ] Add inline comments for complex logic
- [ ] Create .env.example with required environment variables
- [ ] Include placeholder tasks or seed data for initial testing
- [ ] Document API endpoints with example requests/responses

## Non-Functional Requirements

- Performance: API should respond within 2 seconds under normal load
- Security: All endpoints require valid JWT authentication
- Scalability: Designed to work with Neon Serverless PostgreSQL
- Maintainability: Clean separation of concerns between layers

## Dependencies

- FastAPI for web framework
- SQLModel for ORM
- python-jose for JWT handling
- Neon Serverless PostgreSQL for database
- Better Auth for JWT generation (externally managed)

## Success Criteria

- [ ] All CRUD operations functional with proper authentication
- [ ] Users can only access their own tasks
- [ ] Appropriate HTTP status codes returned
- [ ] Input validation working correctly
- [ ] Proper error handling implemented
- [ ] Compatible with existing frontend