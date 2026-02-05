import jwt_decode from 'jwt-decode';
import { AuthToken, User } from '@/types/user';

const TOKEN_KEY = 'todo_app_token';

/**
 * Store JWT token in localStorage
 */
export const storeToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

/**
 * Retrieve JWT token from localStorage
 */
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Remove JWT token from localStorage
 */
export const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

/**
 * Decode JWT token to get user info
 */
export const decodeToken = (token: string): { userId: string; email: string; exp: number } | null => {
  try {
    const decoded = jwt_decode<{ userId: string; email: string; exp: number }>(token);
    return decoded;
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};

/**
 * Check if token is expired
 */
export const isTokenExpired = (token: string): boolean => {
  const decoded = decodeToken(token);
  if (!decoded) return true;

  const currentTime = Date.now() / 1000;
  return decoded.exp < currentTime;
};

/**
 * Get current user info from token
 */
export const getCurrentUser = (): { id: string; email: string } | null => {
  const token = getToken();
  if (!token || isTokenExpired(token)) {
    return null;
  }

  const decoded = decodeToken(token);
  if (!decoded) {
    return null;
  }

  return {
    id: decoded.userId,
    email: decoded.email,
  };
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  const token = getToken();
  return !!token && !isTokenExpired(token);
};