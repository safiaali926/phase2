# Frontend-Backend Integration Test

## Overview
This document outlines how to test the integration between the frontend and backend components to ensure they work together correctly.

## Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Create a `.env` file with the required environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file to include your actual database URL and secret.

4. Start the backend server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will be available at `http://localhost:8000`

## Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Ensure the `.env.local` file is configured to connect to the backend:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   NEXT_PUBLIC_JWT_SECRET=your_jwt_secret_here
   ```

4. Start the frontend server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:3000`

## Expected Integration Points

### Authentication Flow
- Frontend makes requests to: `http://localhost:8000/api/auth/login`
- Frontend makes requests to: `http://localhost:8000/api/auth/signup`
- Frontend makes requests to: `http://localhost:8000/api/auth/logout`
- Frontend makes requests to: `http://localhost:8000/api/profile`

### Task Management Flow
- Frontend makes requests to: `http://localhost:8000/api/tasks` (GET to retrieve tasks)
- Frontend makes requests to: `http://localhost:8000/api/tasks` (POST to create tasks)
- Frontend makes requests to: `http://localhost:8000/api/tasks/{id}` (PUT to update tasks)
- Frontend makes requests to: `http://localhost:8000/api/tasks/{id}` (PATCH to partially update tasks)
- Frontend makes requests to: `http://localhost:8000/api/tasks/{id}` (DELETE to delete tasks)

## Testing Steps

### 1. Start Both Servers
- Start the backend server on port 8000
- Start the frontend server on port 3000

### 2. Test Authentication
- Visit the frontend at `http://localhost:3000`
- Try to sign up a new user account
- Verify that the signup request goes to `http://localhost:8000/api/auth/signup`
- Verify that the response includes a JWT token
- Verify that the login request goes to `http://localhost:8000/api/auth/login`

### 3. Test Task Operations
- After successful authentication, try creating a task
- Verify that the create task request goes to `http://localhost:8000/api/tasks`
- Verify that the get tasks request goes to `http://localhost:8000/api/tasks`
- Try updating and deleting tasks to ensure all CRUD operations work

### 4. Verify User Isolation
- Create two different user accounts
- Verify that each user only sees their own tasks
- Verify that users cannot access or modify tasks belonging to other users

## API Endpoint Mapping

| Frontend Call | Backend Endpoint | Method | Purpose |
|---------------|------------------|---------|---------|
| `authApi.login()` | `/api/auth/login` | POST | User authentication |
| `authApi.signup()` | `/api/auth/signup` | POST | User registration |
| `authApi.logout()` | `/api/auth/logout` | POST | User logout |
| `authApi.getProfile()` | `/api/profile` | GET | Get user profile |
| `authApi.updateProfile()` | `/api/profile` | PUT | Update user profile |
| `taskApi.getTasks()` | `/api/tasks` | GET | Retrieve user tasks |
| `taskApi.createTask()` | `/api/tasks` | POST | Create new task |
| `taskApi.updateTask()` | `/api/tasks/{id}` | PUT | Update task |
| `taskApi.patchTask()` | `/api/tasks/{id}` | PATCH | Partially update task |
| `taskApi.deleteTask()` | `/api/tasks/{id}` | DELETE | Delete task |

## Expected Behavior
- All API requests should return appropriate HTTP status codes (200, 201, 400, 401, 404)
- JWT authentication should work seamlessly between frontend and backend
- User data should be properly isolated (users only see their own tasks)
- All CRUD operations should work correctly
- Error handling should be consistent between frontend and backend

## Troubleshooting
- If API calls fail, verify that the `NEXT_PUBLIC_API_URL` in frontend `.env.local` matches the backend server URL
- Check that the backend is running and accessible
- Verify that CORS settings allow requests from the frontend origin
- Ensure that JWT tokens are properly included in request headers