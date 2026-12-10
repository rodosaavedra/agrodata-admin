import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api/endpoints';
import { setUnauthorizedHandler, tokenStore } from '@/api/http';
import { STAFF } from '@/config/roles';

const AuthContext = createContext(null);

// /me puede devolver el usuario directo o envuelto en { data } / { user }; el rol puede ser texto u objeto de enum.
function normalizeUser(raw) {
  const u = raw?.data ?? raw?.user ?? raw;
  if (!u) return null;
  const role = typeof u.role === 'object' ? u.role?.value : u.role;
  return { ...u, role };
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  // Si el API responde 401 en cualquier llamada, se cierra la sesión.
  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  // Al abrir el panel con un token guardado, se valida contra /me.
  useEffect(() => {
    if (!tokenStore.get()) { setLoading(false); return undefined; }
    let cancelled = false;
    authApi.me()
      .then((res) => {
        if (cancelled) return;
        const u = normalizeUser(res);
        if (u && STAFF.includes(u.role)) setUser(u); else clearSession();
      })
      .catch(() => { if (!cancelled) clearSession(); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password });
    tokenStore.set(res.token);
    setUser(normalizeUser(res.user));
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch { /* el token se borra igual */ }
    clearSession();
  }, [clearSession]);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
