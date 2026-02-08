'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import LoginForm from '@/components/Auth/LoginForm';
import { Spinner } from '@/components/ui/Spinner';

const LoginPage = () => {
  const { user, loading: authLoading, error, login } = useAuth();
  const router = useRouter();

  const handleLogin = async (credentials: { email: string; password: string }) => {
    const response = await login(credentials);

    if (response.success) {
      // Redirect to tasks page after successful login
      router.push('/tasks');
    }
  };

  // If already authenticated, redirect to tasks page
  React.useEffect(() => {
    if (user) {
      router.push('/tasks');
    }
  }, [user, router]);

  // If already authenticated, return null to avoid rendering
  if (user) {
    return null;
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full sm:max-w-md space-y-8">
        <div>
          <h2 className="mt-6 text-center text-2xl sm:text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link href="/signup" className="font-medium text-indigo-600 hover:text-indigo-500">
              create a new account
            </Link>
          </p>
        </div>

        <LoginForm onSubmit={handleLogin} loading={authLoading} error={error} />
      </div>
    </div>
  );
};

export default LoginPage;