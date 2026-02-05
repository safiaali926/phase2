import { useAuth as useAuthContext } from '@/contexts/auth';

// This hook serves as a wrapper around the auth context
// It can be extended with additional logic if needed
export const useAuth = () => {
  const context = useAuthContext();

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};