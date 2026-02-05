/**
 * Utility functions for managing local storage in the frontend application.
 * Handles both persistent and session storage for various data types.
 */

// Generic function to get item from local storage
export function getItem(key: string): string | null {
  if (typeof window === 'undefined') {
    return null; // Return null if running on server
  }
  return localStorage.getItem(key);
}

// Generic function to set item in local storage
export function setItem(key: string, value: string): void {
  if (typeof window === 'undefined') {
    return; // Don't try to set item if running on server
  }
  localStorage.setItem(key, value);
}

// Generic function to remove item from local storage
export function removeItem(key: string): void {
  if (typeof window === 'undefined') {
    return; // Don't try to remove item if running on server
  }
  localStorage.removeItem(key);
}

// Function to get JSON object from local storage
export function getObject<T>(key: string): T | null {
  const item = getItem(key);
  if (!item) {
    return null;
  }
  try {
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Error parsing JSON from localStorage key: ${key}`, error);
    return null;
  }
}

// Function to set JSON object in local storage
export function setObject(key: string, value: any): void {
  try {
    const jsonValue = JSON.stringify(value);
    setItem(key, jsonValue);
  } catch (error) {
    console.error(`Error stringifying JSON to localStorage key: ${key}`, error);
  }
}

// Function to get item from session storage
export function getSessionItem(key: string): string | null {
  if (typeof window === 'undefined') {
    return null; // Return null if running on server
  }
  return sessionStorage.getItem(key);
}

// Function to set item in session storage
export function setSessionItem(key: string, value: string): void {
  if (typeof window === 'undefined') {
    return; // Don't try to set item if running on server
  }
  sessionStorage.setItem(key, value);
}

// Function to remove item from session storage
export function removeSessionItem(key: string): void {
  if (typeof window === 'undefined') {
    return; // Don't try to remove item if running on server
  }
  sessionStorage.removeItem(key);
}

// Function to get JSON object from session storage
export function getSessionObject<T>(key: string): T | null {
  const item = getSessionItem(key);
  if (!item) {
    return null;
  }
  try {
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Error parsing JSON from sessionStorage key: ${key}`, error);
    return null;
  }
}

// Function to set JSON object in session storage
export function setSessionObject(key: string, value: any): void {
  try {
    const jsonValue = JSON.stringify(value);
    setSessionItem(key, jsonValue);
  } catch (error) {
    console.error(`Error stringifying JSON to sessionStorage key: ${key}`, error);
  }
}

// Clear all local storage
export function clearLocalStorage(): void {
  if (typeof window === 'undefined') {
    return; // Don't try to clear if running on server
  }
  localStorage.clear();
}

// Clear all session storage
export function clearSessionStorage(): void {
  if (typeof window === 'undefined') {
    return; // Don't try to clear if running on server
  }
  sessionStorage.clear();
}

// Specific functions for auth token management
export function getAuthToken(): string | null {
  return getItem('auth_token');
}

export function setAuthToken(token: string): void {
  setItem('auth_token', token);
}

export function removeAuthToken(): void {
  removeItem('auth_token');
}

// Specific functions for user info management
export function getUserInfo(): { id: string; email: string; name: string } | null {
  return getObject<{ id: string; email: string; name: string }>('user_info');
}

export function setUserInfo(userInfo: { id: string; email: string; name: string }): void {
  setObject('user_info', userInfo);
}

export function removeUserInfo(): void {
  removeItem('user_info');
}

// Function to clear all auth-related storage
export function clearAuthStorage(): void {
  removeAuthToken();
  removeUserInfo();
}