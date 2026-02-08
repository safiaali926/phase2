import { createAuthClient } from "better-auth/react";

// Initialize the Better Auth client
const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://127.0.0.1:8080/auth",
});

export default authClient;