# Quick Start Guide: User Authentication for Todo Web App

## Overview
This guide provides instructions for setting up and running the progressive authentication system for the todo web app.

## Prerequisites
- Node.js 18+ (for frontend)
- Python 3.11+ (for backend)
- PostgreSQL-compatible database (Neon recommended)
- Better Auth compatible environment

## Environment Setup

### Backend Configuration
Create a `.env` file in the backend directory:

```env
DATABASE_URL="postgresql://username:password@host:port/database"
BETTER_AUTH_SECRET="your-secret-key-here"
BETTER_AUTH_URL="http://localhost:8000"
JWT_SECRET="your-jwt-secret-key"
ACCESS_TOKEN_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"
```

### Frontend Configuration
Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL="http://localhost:8000"
NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:8000/auth"
NEXTAUTH_SECRET="your-secret-key-here"
```

## Installation Steps

### 1. Clone the Repository
```bash
git clone <repository-url>
cd <repository-name>
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

## Running the Application

### 1. Start the Backend
```bash
cd backend
python -m uvicorn src.main:app --reload --port 8000
```

### 2. Start the Frontend
```bash
cd frontend
npm run dev
```

## Key Features

### Progressive Authentication
- Unauthenticated users can use local task management immediately
- Users can register/login via Better Auth when they want cloud sync
- Seamless transition from local to cloud storage when authenticated

### API Usage Examples

#### Register a new user
```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secure_password_123",
    "name": "John Doe"
  }'
```

#### Authenticate and get token
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secure_password_123"
  }'
```

#### Create a task with authentication
```bash
curl -X POST http://localhost:8000/tasks \
  -H "Authorization: Bearer <jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Sample task",
    "description": "Task description",
    "status": "pending"
  }'
```

## Development Notes

### Frontend Authentication Flow
1. Unauthenticated users interact with local state/storage
2. Better Auth handles registration/login flow
3. JWT token is stored securely after successful authentication
4. API calls include Authorization header when authenticated

### Backend JWT Validation
1. Middleware validates JWT tokens on protected routes
2. User identity extracted from token claims
3. Database queries filtered by user_id to ensure data isolation
4. Proper error responses for invalid/expired tokens

## Troubleshooting

### Common Issues
- JWT token validation failing: Check that BETTER_AUTH_SECRET matches between frontend and backend
- CORS errors: Ensure proper CORS configuration in FastAPI
- Database connection: Verify DATABASE_URL is properly configured