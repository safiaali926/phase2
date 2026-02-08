---
id: PHR-0002
title: Spec Existence Check
stage: general
date: 2026-02-05
surface: agent
model: claude-sonnet-4-5-20250929
feature: 002-task-crud-backend
branch: 002-task-crud-backend
user: unknown
command: /sp.specify
labels: ["spec", "discovery", "backend", "task-management"]
links:
  spec: ./specs/002-task-crud-backend/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - ./specs/002-task-crud-backend/spec.md
tests:
 - none
---

## Prompt

# Claude Code Task: Implement Task Management Backend (Spec)

## Objective
Implement the backend for Task Management of the Todo Full-Stack Web App according to the specification in `/sp.specify`.

## Requirements from Spec
- Backend must support **5 task operations**:
  1. Create Task
  2. List Tasks
  3. Update Task
  4. Delete Task
  5. Toggle Task Completion
- Each task must belong to the **authenticated user only**.
- JWT token verification must be applied to all endpoints using `BETTER_AUTH_SECRET`.
- Use **FastAPI + SQLModel**.
- Store tasks in **Neon Serverless PostgreSQL**.
- API responses must return only tasks for the authenticated user.
- Proper error handling:
  - `401 Unauthorized` for missing/invalid JWT
  - `404 Not Found` for tasks not belonging to user
  - Validate input fields (`title` required, `description` optional)
- Pydantic models for request/response validation.
- No frontend changes required (frontend already implemented).

## Deliverable
- FastAPI backend code in `/backend` folder.

## Response snapshot

Discovered that the specification for Task Management Backend already exists in ./specs/002-task-crud-backend/spec.md and fully covers all requirements mentioned in the user's request. The existing spec includes all 5 task operations (Create, List, Update, Delete, Toggle Completion), JWT authentication, user isolation, error handling, and all other specified requirements.

## Outcome

- ✅ Impact: Identified existing comprehensive spec that addresses all requirements
- 🧪 Tests: none
- 📁 Files: ./specs/002-task-crud-backend/spec.md
- 🔁 Next prompts: Proceed with /sp.plan to develop implementation plan based on existing spec
- 🧠 Reflection: Always check for existing artifacts before creating new ones to avoid duplication

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Use existing spec to move to planning phase