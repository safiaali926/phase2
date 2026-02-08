# Next.js Development Skills

## Overview
Next.js is a React-based full-stack web development framework that enables functionality such as hybrid static & server rendering, TypeScript support, smart bundling, route pre-fetching, and more. This guide covers essential Next.js concepts and best practices.

## Core Concepts

### Pages and Routing
- Files in the `pages/` directory become routes
- Dynamic routes use bracket notation: `[id].js`
- Nested routes use folders: `pages/blog/[slug].js`
- Catch-all routes: `[[...slug]].js`

### Components
- Reusable UI elements
- Can be functional or class-based
- Support props, state, and lifecycle methods
- Located in `components/` directory

### API Routes
- Located in `pages/api/`
- Server-side code that doesn't run client-side
- Used for backend logic, database operations

## Key Features

### Server-Side Rendering (SSR)
- Render pages on each request
- Use `getServerSideProps` for dynamic data
- Better SEO and initial load performance

### Static Site Generation (SSG)
- Pre-render pages at build time
- Use `getStaticProps` and `getStaticPaths`
- Ideal for content that doesn't change often

### Client-Side Rendering
- Fetch data on the client using `fetch` or SWR
- Good for user dashboard, real-time data

## Best Practices

### Performance Optimization
- Code splitting with dynamic imports
- Image optimization using `next/image`
- Font optimization with `next/font`
- Bundle analysis for performance monitoring

### Styling
- CSS Modules for component-scoped styles
- Styled-jsx for scoped styling
- Integration with Tailwind CSS and other CSS frameworks

### Data Fetching
- Choose appropriate method (SSR, SSG, CSR)
- Handle loading and error states
- Use SWR or React Query for client-side data

### Deployment
- Optimize for Vercel deployment
- Configure custom server if needed
- Set up environment variables

## Common Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server

## File Structure
```
my-next-app/
├── pages/
│   ├── api/
│   ├── _app.js
│   └── index.js
├── components/
├── public/
├── styles/
└── package.json
```

## Environment Variables
- Use `.env.local` for sensitive data
- Prefix with `NEXT_PUBLIC_` for client-side access
- Different environments: development, test, production

## Error Handling
- Custom error pages with `pages/_error.js`
- 404 pages with `pages/404.js`
- 500 pages with `pages/500.js`

## Security Considerations
- Sanitize user inputs
- Prevent XSS attacks
- Secure API routes with authentication
- Use HTTPS in production