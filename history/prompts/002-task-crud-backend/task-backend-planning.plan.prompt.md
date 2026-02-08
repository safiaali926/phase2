---
id: PHR-0003
title: Task Backend Planning
stage: plan
date: 2026-02-05
surface: agent
model: claude-sonnet-4-5-20250929
feature: 002-task-crud-backend
branch: 002-task-crud-backend
user: unknown
command: /sp.plan
labels: ["backend", "task-management", "api", "plan"]
links:
  spec: ./specs/002-task-crud-backend/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - ./specs/002-task-crud-backend/plan.md
 - ./specs/002-task-crud-backend/research.md
 - ./specs/002-task-crud-backend/data-model.md
 - ./specs/002-task-crud-backend/quickstart.md
 - ./specs/002-task-crud-backend/contracts/api-contract.yaml
 - ./backend/routes/tasks.py
tests:
 - none
---

## Prompt

# Claude Code Task: Implement Task Management Backend (Plan)

## Objective
Follow the step-by-step implementation plan in `/sp.plan` to build the Task Management backend for the Todo Full-Stack Web App.

## Step-by-Step Instructions
1. **Database Modeling**
   - Create `Task` SQLModel in `models.py` with fields:
     - `id` (primary key)
     - `user_id` (foreign key -> users.id)
     - `title` (string, required)
     - `description` (text, optional)
     - `completed` (boolean, default false)
     - `created_at`, `updated_at` (timestamps)
   - Index `user_id` for filtering.

2. **JWT Middleware**
   - Middleware to:
     - Extract `Authorization: Bearer <token>`
     - Verify JWT using `BETTER_AUTH_SECRET`
     - Decode token to get `user_id`
     - Attach `user_id` to request context

3. **CRUD Endpoints**
   - `GET /api/{user_id}/tasks` → List tasks filtered by user
   - `POST /api/{user_id}/tasks` → Create new task
   - `GET /api/{user_id}/tasks/{id}` → Task details (validate ownership)
   - `PUT /api/{user_id}/tasks/{id}` → Update task (validate ownership)
   - `DELETE /api/{user_id}/tasks/{id}` → Delete task (validate ownership)
   - `PATCH /api/{user_id}/tasks/{id}/complete` → Toggle completion

4. **Error Handling**
   - `401 Unauthorized` → missing/invalid JWT
   - `404 Not Found` → task not belonging to user
   - Validate `title` and `description`

5. **Testing**
   - Unit tests for:
     - User isolation
     - CRUD operations
     - JWT verification
   - Integration test with existing frontend API calls

6. **Deployment Prep**
   - Set environment variables: `DATABASE_URL`, `BETTER_AUTH_SECRET`
   - Test backend with Docker Compose alongside frontend

## Deliverable
- Fully implemented backend in `/backend` folder.
- Clean, readable, PEP8-compliant Python code.
- Fully functional REST API with JWT authentication and user isolation.

## Response snapshot

Successfully completed implementation planning for Task Management Backend. Analyzed existing implementation and found that most functionality was already complete. Updated plan.md with technical context, created data-model.md with entity definitions, quickstart.md with setup instructions, and api-contract.yaml with OpenAPI specification. Enhanced tasks.py with missing GET task endpoint and dedicated PATCH endpoint for toggling task completion as specified in requirements.

## Outcome

- ✅ Impact: Comprehensive planning documentation created for backend implementation
- 🧪 Tests: none
- 📁 Files: specs/002-task-crud-backend/{plan,research,data-model,quickstart}.md, specs/002-task-crud-backend/contracts/api-contract.yaml, backend/routes/tasks.py
- 🔁 Next prompts: /sp.tasks to generate implementation tasks
- 🧠 Reflection: Existing implementation was mostly complete; planning phase helped document and enhance it

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Generate tasks for any remaining implementation items