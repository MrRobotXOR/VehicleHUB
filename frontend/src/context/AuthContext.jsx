import {
  createContext, useContext, useState,
  useEffect, useCallback, useRef,
} from 'react';
import { fetchMe, logoutUser } from '@/services/authService';

/**
 * Token storage
 * ─────────────
 * We store the JWT in localStorage so it survives page refreshes.
 * Trade-off acknowledged: localStorage is accessible to JS on the same origin,
 * which means an XSS attack could read the token. The mitigation is a strict
 * Content-Security-Policy (to be configured in production) and short-lived
 * tokens. The architecture is ready to migrate to HttpOnly cookies when the
 * deployment environment supports a same-origin setup.
 */
const TOKEN_KEY = 'vh_token';

const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
const storeToken     = (t) => localStorage.setItem(TOKEN_KEY, t);
const removeToken    = ()  => localStorage.removeItem(TOKEN_KEY);

/* ── Context ─────────────────────────────────────────────────────────────── */
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,       setUser]       = useState(null);
  const [token,      setToken]      = useState(getStoredToken);
  const [authReady,  setAuthReady]  = useState(false);  // true once bootstrap is done
  const [isLoading,  setIsLoading]  = useState(false);  // in-flight API call
  const bootstrapRef = useRef(false);

  /* ── Bootstrap: verify stored token on mount ─────────────────────────── */
  useEffect(() => {
    if (bootstrapRef.current) return;
    bootstrapRef.current = true;

    const bootstrap = async () => {
      const stored = getStoredToken();
      if (!stored) {
        setAuthReady(true);
        return;
      }
      try {
        const res = await fetchMe();
        setUser(res.data.data.user);
        setToken(stored);
      } catch {
        // Token invalid or expired — clear it silently
        removeToken();
        setToken(null);
        setUser(null);
      } finally {
        setAuthReady(true);
      }
    };

    bootstrap();
  }, []);

  /* ── Auto-logout event (fired by api.js interceptor on 401) ──────────── */
  useEffect(() => {
    const handler = () => {
      removeToken();
      setToken(null);
      setUser(null);
    };
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, []);

  /* ── login: called after successful /register or /login ─────────────── */
  const login = useCallback((userData, authToken) => {
    storeToken(authToken);
    setToken(authToken);
    setUser(userData);
  }, []);

  /* ── logout: calls the backend then clears local state ──────────────── */
  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore — we clear the token regardless
    } finally {
      removeToken();
      setToken(null);
      setUser(null);
    }
  }, []);

  /* ── refreshUser: re-fetch profile after a profile update ───────────── */
  const refreshUser = useCallback(async () => {
    try {
      const res = await fetchMe();
      setUser(res.data.data.user);
    } catch {
      // If the token is gone, the interceptor will fire auth:logout
    }
  }, []);

  const isAuthenticated = Boolean(token && user);
  const isAdmin         = isAuthenticated && user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        authReady,
        isLoading,
        setIsLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};

export default AuthContext;
