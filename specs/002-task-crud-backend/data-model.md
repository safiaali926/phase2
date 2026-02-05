# Data Model: Task CRUD Backend API

## Entity Relationships

```
User (1) <---> (Many) Task
```

Each user can have multiple tasks, but each task belongs to exactly one user.

## Task Entity

### Fields

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | Primary Key, Auto-increment | Unique identifier for the task |
| title | String | NOT NULL, Min: 1 char, Max: 255 chars | The task title (required) |
| description | String | Nullable, Max: 1000 chars | Detailed description of the task (optional) |
| completed | Boolean | NOT NULL, Default: false | Completion status of the task |
| owner_id | Integer | Foreign Key (User.id), NOT NULL | Reference to the user who owns this task |
| created_at | DateTime | NOT NULL, Auto-generated | Timestamp when the task was created |
| updated_at | DateTime | NOT NULL, Auto-generated | Timestamp when the task was last updated |

### SQLModel Definition
```python
class Task(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(min_length=1, max_length=255)  # Required, indexed
    description: Optional[str] = Field(default=None, max_length=1000)  # Optional
    completed: bool = Field(default=False)  # Default to False
    owner_id: int = Field(foreign_key="user.id")  # Links to User
    created_at: datetime = Field(default_factory=datetime.utcnow)  # Auto-generated
    updated_at: datetime = Field(default_factory=datetime.utcnow)  # Auto-updated

    # Relationship to owner
    owner: "User" = Relationship(back_populates="tasks")
```

### Indexes
- Primary Key: `id`
- Foreign Key: `owner_id` (for efficient user filtering)
- Consider adding: Composite index on `(owner_id, completed)` for common queries

## User Entity

### Fields

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | Integer | Primary Key, Auto-increment | Unique identifier for the user |
| email | String | NOT NULL, Unique, Indexed | User's email address |
| username | String | NOT NULL, Unique, Indexed | User's chosen username |
| password_hash | String | NOT NULL | BCrypt hash of user's password |
| created_at | DateTime | NOT NULL, Auto-generated | Timestamp when the user was created |
| updated_at | DateTime | NOT NULL, Auto-generated | Timestamp when the user was last updated |

### SQLModel Definition
```python
class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)  # Unique constraint
    username: str = Field(unique=True, index=True)  # Unique constraint
    password_hash: str  # Hashed password
    created_at: datetime = Field(default_factory=datetime.utcnow)  # Auto-generated
    updated_at: datetime = Field(default_factory=datetime.utcnow)  # Auto-updated

    # Relationship to tasks
    tasks: List["Task"] = Relationship(back_populates="owner")
```

### Indexes
- Primary Key: `id`
- Unique Indexes: `email`, `username` (for efficient lookups and uniqueness enforcement)

## API Request/Response Models

### Task Creation
```python
class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: bool = False
```

### Task Update
```python
class TaskUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: Optional[bool] = None
```

### Task Response
```python
class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    completed: bool
    owner_id: int
    created_at: datetime
    updated_at: datetime
```

### User Response
```python
class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    created_at: datetime
    updated_at: datetime
```

## Database Constraints

### Referential Integrity
- `task.owner_id` must reference an existing `user.id`
- When a user is deleted, their tasks should be deleted (CASCADE)

### Validation Constraints
- Task title must be 1-255 characters
- Task description must be ≤ 1000 characters
- User email and username must be unique
- Task completion status defaults to false

## Query Patterns

### Common Queries
1. Get all tasks for a specific user:
   ```sql
   SELECT * FROM task WHERE owner_id = ?;
   ```

2. Get completed tasks for a specific user:
   ```sql
   SELECT * FROM task WHERE owner_id = ? AND completed = TRUE;
   ```

3. Get a specific task for a user (with authorization check):
   ```sql
   SELECT * FROM task WHERE id = ? AND owner_id = ?;
   ```

### Recommended Indexes
- `CREATE INDEX idx_task_owner ON task(owner_id);`
- `CREATE INDEX idx_task_owner_completed ON task(owner_id, completed);`
- `CREATE INDEX idx_user_email ON user(email);`
- `CREATE INDEX idx_user_username ON user(username);`

## Migration Scripts

### Create Tables
```sql
CREATE TABLE user (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE task (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT FALSE,
    owner_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE INDEX idx_task_owner ON task(owner_id);
CREATE INDEX idx_user_email ON user(email);
CREATE INDEX idx_user_username ON user(username);
```

## Data Validation

### Input Validation
- Task title: Required, 1-255 characters
- Task description: Optional, ≤ 1000 characters
- User email: Valid email format, unique
- User password: Hashed using BCrypt

### Business Rules
- Users can only access their own tasks
- Task ownership cannot be transferred
- Tasks are automatically associated with creating user
- Task timestamps are automatically managed