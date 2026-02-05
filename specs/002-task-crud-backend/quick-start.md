# Quick Start Guide: Task CRUD Backend API

## Prerequisites

- Python 3.8 or higher
- pip package manager
- PostgreSQL-compatible database (Neon Serverless recommended)
- Git for version control
- A terminal/command prompt

## Setup Instructions

### 1. Clone the Repository
```bash
git clone <repository-url>
cd backend
```

### 2. Create Virtual Environment
```bash
# On Linux/macOS
python -m venv venv
source venv/bin/activate

# On Windows
python -m venv venv
venv\Scripts\activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Set Up Environment Variables
```bash
cp .env.example .env
# Edit .env with your actual values
```

The required environment variables are:
```bash
BETTER_AUTH_SECRET="Q5pJounMSugrPe6BuZXbfNXQ6rfV0TJn"
BETTER_AUTH_URL="http://localhost:3000"
DATABASE_URL="postgresql://neondb_owner:npg_NzPB5ms0nkHA@ep-mute-forest-ahzohb1c-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
```

### 5. Initialize Database
If using Alembic for migrations:
```bash
alembic upgrade head
```

Or manually set up your database tables using the schema defined in the data model.

### 6. Run the Application
```bash
# For development with auto-reload
uvicorn main:app --reload

# For production
uvicorn main:app --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`.

## API Testing

### Get Authentication Token
First, you'll need a valid JWT token from your authentication provider (Better Auth). This is typically obtained by logging in through your frontend application.

### Create a Task
```bash
curl -X POST http://localhost:8000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <valid-jwt-token>" \
  -d '{
    "title": "Sample Task",
    "description": "This is a sample task description",
    "completed": false
  }'
```

### Get All Tasks for User
```bash
curl -X GET http://localhost:8000/api/v1/tasks \
  -H "Authorization: Bearer <valid-jwt-token>"
```

### Update a Task
```bash
curl -X PUT http://localhost:8000/api/v1/tasks/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <valid-jwt-token>" \
  -d '{
    "title": "Updated Task Title",
    "description": "Updated description",
    "completed": true
  }'
```

### Toggle Task Completion
```bash
curl -X PATCH http://localhost:8000/api/v1/tasks/1/toggle \
  -H "Authorization: Bearer <valid-jwt-token>"
```

### Delete a Task
```bash
curl -X DELETE http://localhost:8000/api/v1/tasks/1 \
  -H "Authorization: Bearer <valid-jwt-token>"
```

## Development Commands

### Running Tests
```bash
# Run all tests
pytest

# Run tests with coverage
pytest --cov=.

# Run specific test file
pytest tests/test_tasks.py
```

### Code Formatting
```bash
# Format code with black
black .

# Check code style with flake8
flake8 .
```

### Database Migrations
```bash
# Create a new migration
alembic revision --autogenerate -m "Description of changes"

# Apply migrations
alembic upgrade head

# Downgrade to previous version
alembic downgrade -1
```

## Common Issues and Solutions

### Issue: Database Connection Error
**Symptoms**: `FATAL: password authentication failed` or similar
**Solution**: Verify your DATABASE_URL in the .env file is correct

### Issue: JWT Authentication Failed
**Symptoms**: 401 Unauthorized responses
**Solution**: Ensure your JWT token is valid and not expired

### Issue: Port Already in Use
**Symptoms**: `OSError: [Errno 98] Address already in use`
**Solution**: Change the port or stop the conflicting service:
```bash
uvicorn main:app --port 8001 --reload
```

### Issue: Missing Dependencies
**Symptoms**: ImportError for various packages
**Solution**: Reinstall dependencies:
```bash
pip install -r requirements.txt
```

## Project Structure
```
backend/
├── main.py                 # FastAPI application entry point
├── db.py                   # Database connection and session management
├── models.py               # SQLModel database models
├── routes/                 # API route definitions
│   └── tasks.py            # Task-related endpoints
├── dependencies.py         # JWT authentication middleware
├── utils.py                # Utility functions
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables (not in version control)
├── .env.example            # Template for environment variables
└── README.md               # Project documentation
```

## Environment Configuration

### Production vs Development
For production deployments, consider these additional environment variables:

```bash
# Production settings
DEBUG=False
LOG_LEVEL="INFO"
MAX_CONNECTIONS=20
MIN_CONNECTIONS=5

# SSL settings for production
SSL_CERT_FILE=/path/to/cert.pem
SSL_KEY_FILE=/path/to/key.pem
```

### Database Connection Pooling
Adjust these settings based on your expected load:
- For development: `MIN_CONNECTIONS=1`, `MAX_CONNECTIONS=5`
- For production: `MIN_CONNECTIONS=5`, `MAX_CONNECTIONS=20`

## Frontend Integration

### Getting JWT Tokens
The JWT token should be obtained from your Better Auth provider. Typically this happens when a user logs in through your frontend application.

### API Client Example (JavaScript)
```javascript
const API_BASE_URL = 'http://localhost:8000/api/v1';

async function getTasks(jwtToken) {
  const response = await fetch(`${API_BASE_URL}/tasks`, {
    headers: {
      'Authorization': `Bearer ${jwtToken}`,
      'Content-Type': 'application/json'
    }
  });
  return response.json();
}

async function createTask(jwtToken, taskData) {
  const response = await fetch(`${API_BASE_URL}/tasks`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${jwtToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(taskData)
  });
  return response.json();
}
```

## Next Steps

1. **Customize the API**: Modify endpoints and data models as needed for your specific requirements
2. **Add authentication**: Ensure your Better Auth integration is properly configured
3. **Extend functionality**: Add additional endpoints or features as needed
4. **Deploy**: Set up your production environment with appropriate security measures
5. **Monitor**: Implement logging and monitoring for production use

## Troubleshooting

### Enable Debug Logging
Add this to your .env file:
```bash
DEBUG=True
LOG_LEVEL="DEBUG"
```

### Check Database Schema
Verify your database tables match the expected schema:
```bash
# Connect to your database and run:
# \dt  (to list tables in PostgreSQL)
# DESCRIBE table_name;  (in MySQL)
```

### Verify JWT Token
Use a JWT debugger like jwt.io to verify your token structure and validity.