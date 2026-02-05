'use client';

import React, { ReactNode } from 'react';
import { AuthProvider } from '@/contexts/auth';
import { TasksProvider } from '@/contexts/tasks';
import ErrorBoundary from '@/components/ErrorBoundary';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <TasksProvider>{children}</TasksProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}