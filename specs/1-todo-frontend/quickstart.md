# Quickstart Guide: Frontend Implementation for Todo Full-Stack Web Application (Phase II)

## Overview
This guide provides the essential steps to set up and run the frontend for the Todo Full-Stack Web Application.

## Prerequisites
- Node.js v18 or higher
- npm or yarn package manager
- Access to the backend API (assumed to be running)

## Installation Steps

### 1. Clone and Navigate to Project
```bash
# Navigate to your project directory
cd hackathons/hackathonphasetwo
```

### 2. Create Frontend Directory Structure
```bash
mkdir -p frontend/src/{app,components,lib,hooks,types}
mkdir -p frontend/src/components/{TaskCard,TaskForm,TaskList,Auth,ui}
mkdir -p frontend/src/app/{login,signup,tasks,tasks/[id],tasks/new}
```

### 3. Initialize Next.js Project
```bash
cd frontend
npm create next-app@latest . --typescript --eslint --tailwind --app --src-dir --import-alias "@/*"
```

### 4. Install Additional Dependencies
```bash
npm install axios jwt-decode react-hook-form zod @hookform/resolvers
```

### 5. Project Configuration
Update `tsconfig.json` to include proper path aliases and Next.js configuration.

Update `tailwind.config.js` to include proper configuration for the project.

### 6. Environment Variables
Create a `.env.local` file in the frontend directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_JWT_SECRET=your_jwt_secret_here
```

## Running the Application

### Development Mode
```bash
npm run dev
```
The application will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

## Key Files to Review

### Application Structure
- `src/app/layout.tsx` - Main layout and provider configuration
- `src/app/page.tsx` - Home page component
- `src/app/login/page.tsx` - Login page
- `src/app/signup/page.tsx` - Signup page
- `src/app/tasks/page.tsx` - Task list page

### Authentication
- `src/lib/auth.ts` - Authentication utilities
- `src/hooks/useAuth.ts` - Authentication state management
- `src/components/Auth/LoginForm.tsx` - Login form component

### API Integration
- `src/lib/api.ts` - API client with JWT handling
- `src/hooks/useTasks.ts` - Task data management
- `src/components/TaskList/TaskList.tsx` - Task listing component

### Types
- `src/types/task.ts` - Task type definitions
- `src/types/user.ts` - User type definitions

## Common Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run linter
- `npm test` - Run tests (if configured)

## Troubleshooting

### Common Issues
1. **API Connection Issues**: Ensure the backend API is running and the `NEXT_PUBLIC_API_URL` is correctly set
2. **JWT Token Issues**: Verify that JWT tokens are being stored and sent correctly with API requests
3. **Routing Issues**: Confirm that Next.js App Router is properly configured with protected routes

### API Integration Tips
- All authenticated requests must include the Authorization header: `Authorization: Bearer <token>`
- Check the API documentation for expected request/response formats
- Handle token expiration by redirecting to login page

## Next Steps
1. Implement authentication components (login, signup)
2. Create task management components (list, form, detail)
3. Connect components to API endpoints
4. Add responsive styling with Tailwind CSS
5. Implement error handling and loading states