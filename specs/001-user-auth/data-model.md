# Data Model: User Authentication for Todo Web App

## Overview
This document defines the data structures and relationships for the progressive authentication system in the todo web app.

## Entity: User
Represents a person using the system, identified by user_id and email when authenticated; may be anonymous when unauthenticated.

**Attributes:**
- id (UUID/string): Unique identifier for the user
- email (string): User's email address
- name (string, optional): User's display name
- created_at (timestamp): Account creation timestamp
- updated_at (timestamp): Last update timestamp
- is_verified (boolean): Email verification status

**Relationships:**
- Has many: Tasks (one user can have multiple tasks)

## Entity: Task
Represents a todo item with properties such as title, description, status (completed/incomplete), and timestamps; belongs to a specific user when authenticated.

**Attributes:**
- id (UUID/string): Unique identifier for the task
- title (string): Task title
- description (string, optional): Task description
- status (enum): Task status ('pending', 'in-progress', 'completed')
- user_id (UUID/string): Foreign key linking to User (null for unauthenticated/local tasks)
- created_at (timestamp): Task creation timestamp
- updated_at (timestamp): Last update timestamp
- due_date (timestamp, optional): Task deadline

**Relationships:**
- Belongs to: User (optional - local tasks don't belong to any user)

## Entity: Session
Represents user's current authentication state, either authenticated (with JWT) or unauthenticated (local-only).

**Attributes:**
- id (UUID/string): Unique identifier for the session
- user_id (UUID/string): Associated user (null if unauthenticated)
- jwt_token (string): JWT token for authenticated sessions
- expires_at (timestamp): Token expiration time
- created_at (timestamp): Session creation timestamp
- last_accessed_at (timestamp): Last activity timestamp

**Relationships:**
- Belongs to: User (optional - for authenticated sessions)

## Entity: LocalTaskCache
Temporary entity representing tasks stored in browser for unauthenticated users.

**Attributes:**
- id (UUID/string): Unique identifier for the cached task
- title (string): Task title
- description (string, optional): Task description
- status (enum): Task status ('pending', 'in-progress', 'completed')
- created_at (timestamp): Task creation timestamp
- updated_at (timestamp): Last update timestamp
- is_synced (boolean): Whether the task has been synced to cloud (for when user authenticates)

**Note**: This entity is stored in browser localStorage and is client-side only.

## Validation Rules
- User.email must be valid email format
- User.email must be unique
- Task.title must be non-empty
- Task.status must be one of ['pending', 'in-progress', 'completed']
- Task.due_date must be in the future (if provided)
- JWT tokens must be properly formatted and not expired

## State Transitions
- User registration: Anonymous -> Registered -> Verified (via email)
- Task lifecycle: pending -> in-progress -> completed (or back to pending)
- Session: Unauthenticated -> Authenticated (login) -> Unauthenticated (logout)
- Task sync: Local-only -> Cloud-synced (when user authenticates and syncs)