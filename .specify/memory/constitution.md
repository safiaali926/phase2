# Project Constitution: Todo Full-Stack Web Application (Phase II – Hackathon)

## Core Principles
- **Accuracy**: All features must strictly follow Phase II specifications.
- **Modularity**: Agents and skills are separated, reusable, and clearly defined.
- **Security**: Authentication and authorization enforced via JWT + Better Auth.
- **Usability**: Frontend must be responsive, intuitive, and accessible.
- **Scalability**: Backend and database must support multiple users and concurrent operations.
- **Reproducibility**: All steps documented; deployments repeatable via environment variables and monorepo setup.

## Key Standards
- All REST API endpoints must follow FastAPI + Pydantic conventions.
- All frontend components follow Next.js + Tailwind CSS + TypeScript standards.
- Each agent operates through clearly defined skills.
- JWT token verification must be implemented on backend for all user-specific endpoints.
- Database: Neon PostgreSQL accessed via SQLModel, with indexes for performance.
- Monorepo structure using Spec-Kit Plus; CLAUDE.md files for frontend, backend, and root context.
- All specs and implementation artifacts are traceable to agent and skill definitions.

## Constraints
- Format: Markdown specifications and operational agent files (.claude/agents/)
- API endpoints strictly as per design: GET, POST, PUT, DELETE, PATCH for tasks.
- Authentication required for all user endpoints.
- Frontend: Next.js App Router, server/client components as per spec.
- Backend: FastAPI, SQLModel, Neon DB; environment-based configuration.
- Timeline: Complete within Hackathon Phase II duration.

## Success Criteria
- All 5 basic CRUD features implemented as web app.
- User authentication integrated, JWT-secured, user isolation enforced.
- Agents and skills fully defined and operational.
- Monorepo structure functional; frontend and backend fully connected.
- System passes functional, security, and performance validation tests.
- Documentation complete: CLAUDE.md, specs/overview.md, specs/features/*, specs/api/*, specs/database/*, specs/ui/*

## Governance
- This constitution governs all development activities for the Todo Full-Stack Web Application.
- All code, documentation, and processes must align with these principles.
- Any deviations from these principles must be documented and approved.
- Regular reviews will ensure continued compliance with these standards.

**Version**: 1.0.0 | **Ratified**: 2026-01-21 | **Last Amended**: 2026-01-21
