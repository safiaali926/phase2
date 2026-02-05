// app/auth.tsx or pages/auth.tsx
import { BetterAuthProvider } from "better-auth/react";
import { useState } from "react";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleSignUp = async () => {
    // Sign up logic using Better Auth
    try {
      // Implementation will be completed in later tasks
    } catch (error) {
      console.error("Sign up error:", error);
    }
  };

  const handleSignIn = async () => {
    // Sign in logic using Better Auth
    try {
      // Implementation will be completed in later tasks
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center">Todo App Authentication</h1>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={handleSignUp}
            className="w-full py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            Sign Up
          </button>

          <button
            onClick={handleSignIn}
            className="w-full py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}