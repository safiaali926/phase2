import { createAuthClient } from "better-auth/react";

// Initialize the Better Auth client
const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:8000/auth",
});

export default authClient;