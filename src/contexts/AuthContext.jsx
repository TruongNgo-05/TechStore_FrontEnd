import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ROLES } from '../constants/roles';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession());
  const [loading, setLoading] = useState(false);

  const syncSession = useCallback(() => {
    setUser(authService.getSession());
  }, []);

  useEffect(() => {
    const handleStorage = () => syncSession();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [syncSession]);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const authenticated = await authService.login(credentials);
      setUser(authenticated);
      return authenticated;
    } finally {
      setLoading(false);
    }
  }, []);

  const quickLogin = useCallback(async (role) => {
    setLoading(true);
    try {
      const authenticated = await authService.quickLogin(role);
      setUser(authenticated);
      return authenticated;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setLoading(true);
    try {
      const created = await authService.register(payload);
      setUser(created);
      return created;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const value = useMemo(() => {
    const role = user?.role || ROLES.GUEST;
    return {
      user,
      role,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: role === ROLES.ADMIN,
      isStaff: role === ROLES.STAFF,
      isCustomer: role === ROLES.CUSTOMER,
      canAccessAdmin: role === ROLES.ADMIN || role === ROLES.STAFF,
      login,
      quickLogin,
      register,
      logout,
      syncSession,
    };
  }, [user, loading, login, quickLogin, register, logout, syncSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
