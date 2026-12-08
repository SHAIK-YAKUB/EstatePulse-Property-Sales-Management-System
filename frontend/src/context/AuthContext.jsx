import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import {
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  saveAuthSession,
  updateStoredUser,
} from '../api/axiosClient';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [initializing, setInitializing] = useState(() => Boolean(getStoredToken()));

  const logout = useCallback(
    (showMessage = false) => {
      clearAuthSession();
      setToken(null);
      setUser(null);
      if (showMessage) {
        toast.info('You have been signed out.');
      }
    },
    [toast]
  );

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
      toast.error('Your session has expired. Please sign in again.');
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [toast]);

  useEffect(() => {
    let active = true;
    async function verifyStoredSession() {
      const existingToken = getStoredToken();
      if (!existingToken) {
        setInitializing(false);
        return;
      }
      try {
        const profile = await authApi.getCurrentUser({ skipUnauthorizedEvent: true });
        if (active) {
          setUser(profile);
          updateStoredUser(profile);
        }
      } catch {
        if (active) {
          clearAuthSession();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setInitializing(false);
        }
      }
    }
    verifyStoredSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password, rememberMe }) => {
    const data = await authApi.login({ email, password, rememberMe });
    saveAuthSession(data.token, data.user, rememberMe);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await authApi.getCurrentUser();
    setUser(profile);
    updateStoredUser(profile);
    return profile;
  }, []);

  const syncUserProfile = useCallback((updatedProfile) => {
    setUser(updatedProfile);
    updateStoredUser(updatedProfile);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      initializing,
      login,
      logout,
      refreshProfile,
      syncUserProfile,
    }),
    [token, user, initializing, login, logout, refreshProfile, syncUserProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
