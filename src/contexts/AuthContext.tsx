import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { User } from '@/types/models';
import { api } from '@/services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { username: string; email: string; password: string; firstName: string; lastName: string; role: string }) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('auth_token');
      const savedRefreshToken = localStorage.getItem('auth_refresh_token');
      const savedUser = localStorage.getItem('auth_user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setRefreshToken(savedRefreshToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('Failed to restore auth state:', error);
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_refresh_token');
      localStorage.removeItem('auth_user');
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.login(email, password);
    setUser(result.user);
    setToken(result.token);
    setRefreshToken(result.refreshToken);
    localStorage.setItem('auth_token', result.token);
    localStorage.setItem('auth_refresh_token', result.refreshToken);
    localStorage.setItem('auth_user', JSON.stringify(result.user));
  }, []);

  const register = useCallback(async (data: { email: string; password: string; firstName: string; lastName: string; role: string }) => {
    const result = await api.register(data);
    setUser(result.user);
    setToken(result.token);
    setRefreshToken(result.refreshToken);
    localStorage.setItem('auth_token', result.token);
    localStorage.setItem('auth_refresh_token', result.refreshToken);
    localStorage.setItem('auth_user', JSON.stringify(result.user));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setRefreshToken(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_refresh_token');
    localStorage.removeItem('auth_user');
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, refreshToken, loading, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const useRole = () => {
  const { user } = useAuth();
  return user?.role || null;
};
