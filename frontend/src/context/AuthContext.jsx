// Keeps the logged-in user in React state and shares it with every page.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  // On page load, if a token exists, ask the server who we are.
  useEffect(() => {
    if (!tokenStore.get()) return;
    api.get('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  // If any request returns 401 (expired token or deactivated account), log out locally.
  useEffect(() => {
    const onUnauthorized = () => { tokenStore.clear(); setUser(null); };
    window.addEventListener('routeit:unauthorized', onUnauthorized);
    return () => window.removeEventListener('routeit:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (email, password, portal = 'commuter') => {
    const d = await api.post('/auth/login', { email, password, portal });
    tokenStore.set(d.token);
    setUser(d.user);
    return d.user;
  }, []);

  // details: { firstName, lastName, mobile, email, password, agreeTerms }
  const register = useCallback(async (details) => {
    const d = await api.post('/auth/register', details);
    tokenStore.set(d.token);
    setUser(d.user);
    return d.user;
  }, []);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch { /* still log out locally */ }
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, setUser, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
