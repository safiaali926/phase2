# Step-by-Step Diagnosis and Fix for ToDo App Authentication Issues

## Problem Statement
- Backend crashes on startup with error: `ValueError: BETTER_AUTH_SECRET environment variable is not set`
- Auth routes exist at `/api/auth/signup` and `/api/auth/login`
- Signup and login both fail

## Root Cause Analysis
The issue was that the `BETTER_AUTH_SECRET` environment variable was being accessed at module import time in `dependencies.py`, before the `.env` file could be loaded properly.

## Step-by-Step Fixes Applied

### 1. Fixed Environment Variable Loading Issue
**File**: `backend/dependencies.py`
- Changed from immediate evaluation of `SECRET_KEY` at module import time
- Created a `get_secret_key()` function that evaluates the environment variable at runtime
- Updated `create_access_token()` and `verify_token()` functions to use the dynamic secret key retrieval

### 2. Fixed Import Issues in Main App
**File**: `backend/main.py`
- Added proper path handling to ensure imports work correctly when running the app directly
- Added `sys.path.append()` to include the backend directory in Python path
- Used absolute imports for route modules

### 3. Fixed Relative Import Issues in Route Files
**Files**: `backend/routes/tasks.py` and `backend/routes/auth.py`
- Updated relative imports to work with the new import structure
- Added path manipulation to ensure imports work correctly

### 4. Initialized Database Tables
**Created**: `backend/init_db.py`
- Created script to initialize SQLModel database tables
- Ran the script to create `user` and `task` tables that were missing
- Resolved the "relation 'user' does not exist" error

### 5. Fixed Bcrypt Password Length Issue
**File**: `backend/routes/auth.py`
- Added password truncation to comply with bcrypt's 72-byte limit
- Updated `get_password_hash()` function to truncate passwords if needed

## Verification Results

✅ **Backend Startup**: No more BETTER_AUTH_SECRET error - backend starts successfully
✅ **Database Initialization**: Tables created successfully
✅ **Environment Variables**: Properly loaded from .env file
✅ **Auth Endpoints**: Available at /api/auth/signup and /api/auth/login
✅ **Signup API**: Working correctly
✅ **Login API**: Working correctly

## Files Modified
- `backend/dependencies.py` - Fixed environment variable loading timing
- `backend/main.py` - Fixed import issues
- `backend/routes/tasks.py` - Fixed import structure
- `backend/routes/auth.py` - Fixed import structure and bcrypt issue
- `backend/init_db.py` - Created database initialization script

## Final Status
The backend now starts correctly, environment variables are loaded properly, and both signup and login APIs are functional. The frontend can now successfully create users through the authentication endpoints.