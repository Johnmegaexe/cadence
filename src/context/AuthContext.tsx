import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getBackend, type AuthResult } from '../lib/backend';
import { isBackendConfigured } from '../lib/env';
import type { UserProfile } from '../types/domain';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isPasswordRecovery: boolean;
  signUp: (email: string, password: string, displayName?: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<{ error: string | null }>;
  updateProfile: (displayName: string) => Promise<AuthResult>;
  clearPasswordRecovery: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isBackendConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    if (!isBackendConfigured) {
      setLoading(false);
      return;
    }

    const backend = getBackend();
    let mounted = true;

    backend
      .getCurrentUser()
      .then((current) => {
        if (mounted) {
          setUser(current);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setUser(null);
          setLoading(false);
        }
      });

    const unsubscribe = backend.onAuthStateChange(({ event, user: nextUser }) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }
      if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
      }
      setUser(nextUser);
      setLoading(false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName?: string) => {
    const res = await getBackend().signUp(email, password, displayName);
    if (res.user) setUser(res.user);
    return res;
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await getBackend().signIn(email, password);
    if (res.user) setUser(res.user);
    return res;
  }, []);

  const signOut = useCallback(async () => {
    await getBackend().signOut();
    setUser(null);
    setIsPasswordRecovery(false);
  }, []);

  const resetPasswordForEmail = useCallback(async (email: string) => {
    const redirectTo = `${window.location.origin}/reset-password`;
    return getBackend().resetPasswordForEmail(email, redirectTo);
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const res = await getBackend().updatePassword(password);
    if (!res.error) setIsPasswordRecovery(false);
    return res;
  }, []);

  const signInWithOAuth = useCallback(async (provider: 'google' | 'github') => {
    const redirectTo = `${window.location.origin}/app`;
    return getBackend().signInWithOAuth(provider, redirectTo);
  }, []);

  const updateProfile = useCallback(async (displayName: string) => {
    const res = await getBackend().updateProfile({ displayName });
    if (res.user) setUser(res.user);
    return res;
  }, []);

  const clearPasswordRecovery = useCallback(() => setIsPasswordRecovery(false), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isPasswordRecovery,
      signUp,
      signIn,
      signOut,
      resetPasswordForEmail,
      updatePassword,
      signInWithOAuth,
      updateProfile,
      clearPasswordRecovery,
    }),
    [
      user,
      loading,
      isPasswordRecovery,
      signUp,
      signIn,
      signOut,
      resetPasswordForEmail,
      updatePassword,
      signInWithOAuth,
      updateProfile,
      clearPasswordRecovery,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
