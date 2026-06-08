import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  getSession,
  getUserProfile,
  onAuthStateChange,
  signInWithEmail,
  signOut as authSignOut,
  signUpWithEmail,
} from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const loadProfile = useCallback(async (userId) => {
    try {
      const data = await getUserProfile(userId);
      setProfile(data);
      return data;
    } catch {
      setProfile(null);
      return null;
    }
  }, []);

  const applySession = useCallback(
    async (nextSession) => {
      setSession(nextSession);
      const nextUser = nextSession?.user ?? null;
      setUser(nextUser);

      if (nextUser) {
        await loadProfile(nextUser.id);
      } else {
        setProfile(null);
      }
    },
    [loadProfile]
  );

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      try {
        const currentSession = await getSession();
        if (mounted) await applySession(currentSession);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initAuth();

    const { data: listener } = onAuthStateChange(async (_event, nextSession) => {
      if (mounted) await applySession(nextSession);
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [applySession]);

  const signIn = useCallback(
    async (email, password) => {
      setActionLoading(true);
      try {
        const { session: newSession, user: signedUser } = await signInWithEmail(email, password);
        await applySession(newSession);
        return { user: signedUser, session: newSession };
      } finally {
        setActionLoading(false);
      }
    },
    [applySession]
  );

  const signUp = useCallback(
    async (email, password, metadata) => {
      setActionLoading(true);
      try {
        const { session: newSession, user: newUser } = await signUpWithEmail(
          email,
          password,
          metadata
        );

        if (newSession) {
          await applySession(newSession);
        }

        return {
          user: newUser,
          session: newSession,
          needsEmailConfirmation: !newSession,
        };
      } finally {
        setActionLoading(false);
      }
    },
    [applySession]
  );

  const signOut = useCallback(async () => {
    setActionLoading(true);
    try {
      await authSignOut();
      await applySession(null);
    } finally {
      setActionLoading(false);
    }
  }, [applySession]);

  const displayName =
    profile?.nombre_completo ||
    user?.user_metadata?.nombre_completo ||
    user?.email?.split('@')[0] ||
    'Usuario';

  const isAdmin = profile?.rol === 'admin';
  const isAuthenticated = !!session && !!user;

  const value = useMemo(
    () => ({
      user,
      session,
      profile,
      displayName,
      loading,
      actionLoading,
      isAuthenticated,
      isAdmin,
      signIn,
      signUp,
      signOut,
      refreshProfile: () => (user ? loadProfile(user.id) : Promise.resolve(null)),
    }),
    [
      user,
      session,
      profile,
      displayName,
      loading,
      actionLoading,
      isAuthenticated,
      isAdmin,
      signIn,
      signUp,
      signOut,
      loadProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
