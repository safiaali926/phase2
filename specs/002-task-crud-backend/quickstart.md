# Quick Start Guide: Task CRUD Backend API

## Prerequisites

- Python 3.11+
- PostgreSQL database (or Neon Serverless PostgreSQL account)
- pip package manager

## Setup Instructions

### 1. Clone and Navigate to Backend Directory
```bash
cd backend
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
BETTER_AUTH_SECRET="your-secret-key-here"
BETTER_AUTH_URL="http://localhost:3000"
DATABASE_URL="postgresql://username:password@host:port/database_name"
```

### 4. Initialize Database
Run the database initialization script:
```bash
python init_db.py
```

### 5. Start the Server
```bash
python -m uvicorn main:app --reload --port 8000
```

## API Endpoints

### Authentication Endpoints
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - Authenticate user and get JWT token
- `POST /api/auth/logout` - Logout user
- `GET /api/profile` - Get current user profile
- `PUT /api/profile` - Update user profile

### Task Management Endpoints
- `POST /api/{user_id}/tasks` - Create new task for user
- `GET /api/tasks` - List all tasks for authenticated user
- `PUT /api/tasks/{id}` - Update a specific task
- `DELETE /api/tasks/{id}` - Delete a specific task
- `PATCH /api/tasks/{id}` - Partially update a task

### Example API Usage

#### 1. Sign Up a New User
```bash
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "username",
    "password": "securepassword"
  }'
```

#### 2. Log In to Get JWT Token
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword"
  }'
```

#### 3. Create a Task (with JWT token)
```bash
curl -X POST http://localhost:8000/api/1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -d '{
    "title": "Complete project",
    "description": "Finish the task management project",
    "completed": false
  }'
```

#### 4. List User's Tasks (with JWT token)
```bash
curl -X GET http://localhost:8000/api/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

## Error Codes

- `200 OK`: Successful GET, PUT, PATCH requests
- `201 Created`: Successful POST request
- `400 Bad Request`: Invalid input data
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: Access denied (trying to modify another user's data)
- `404 Not Found`: Resource not found (task doesn't belong to user)

## Testing

### Run Tests
```bash
# Run all tests
pytest

# Run specific test file
python test_backend.py
```

### Integration Test
```bash
python integration_test.py
```

## Troubleshooting

### Common Issues

1. **Database Connection Error**: Ensure `DATABASE_URL` is correctly set in `.env`
2. **JWT Secret Error**: Verify `BETTER_AUTH_SECRET` is properly configured
3. **Authentication Error**: Check that you're passing the JWT token in Authorization header
4. **User Isolation**: Users can only access their own tasks - verify you're logged in as the correct user

### Server Not Starting
- Check if port 8000 is available
- Verify all environment variables are set
- Ensure database is accessible