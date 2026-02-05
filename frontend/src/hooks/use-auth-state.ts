import { useState, useEffect } from 'react';
import authService from '../services/auth-service';

interface AuthState {
  isAuthenticated: boolean;
  user: { id: string; email: string; name: string } | null;
  loading: boolean;
}

const useAuthState = (): AuthState => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        // Check if we have a stored token
        const token = authService.getStoredToken();
        if (token) {
          // Verify the token is still valid
          const isValid = await authService.verifyToken();

          if (isValid) {
            // Get user info from storage
            const userInfo = authService.getStoredUserInfo();

            setAuthState({
              isAuthenticated: true,
              user: userInfo,
              loading: false,
            });
            return;
          }
        }

        // If no valid token, set as not authenticated
        setAuthState({
          isAuthenticated: false,
          user: null,
          loading: false,
        });
      } catch (error) {
        console.error('Error checking auth status:', error);
        setAuthState({
          isAuthenticated: false,
          user: null,
          loading: false,
        });
      }
    };

    checkAuthStatus();

    // Listen for storage changes (e.g., from other tabs)
    const handleStorageChange = () => {
      checkAuthStatus();
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return authState;
};

export default useAuthState;