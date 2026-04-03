import React, { createContext, useContext, useState, useCallback } from 'react';
import type { User } from '@/types';
import { authAPI } from '@/api/config';
import { toast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (saved && token) {
      return JSON.parse(saved);
    }
    return null;
  });

  const audit = (email: string, success: boolean, reason?: string) => {
    const entry = {
      email,
      success,
      reason: reason || (success ? 'ok' : 'invalid'),
      time: new Date().toISOString(),
    };
    try {
      const prev = JSON.parse(localStorage.getItem('login_audit') || '[]');
      prev.push(entry);
      localStorage.setItem('login_audit', JSON.stringify(prev));
    } catch {
      localStorage.setItem('login_audit', JSON.stringify([entry]));
    }
    console.info('LoginAttempt', entry);
  };

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await authAPI.login({ email, password });
      const { token, user: userData } = response.data;
      
      // Ensure user ID is a string (MongoDB ObjectId might be an object)
      const user: User = {
        id: String(userData.id || userData._id),
        name: userData.name,
        email: userData.email,
        role: userData.role || 'user',
      };
      
      audit(email, true);
      setUser(user);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'invalid';
      audit(email, false, errorMsg);
      console.error('Login error in AuthContext:', error);
      throw error;
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    try {
      const response = await authAPI.register({ name, email, password });
      const { token, user: userData } = response.data;
      
      // Ensure user ID is a string (MongoDB ObjectId might be an object)
      const user: User = {
        id: String(userData.id || userData._id),
        name: userData.name,
        email: userData.email,
        role: userData.role || 'user',
      };
      
      audit(email, true);
      setUser(user);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'invalid';
      audit(email, false, errorMsg);
      console.error('Signup error in AuthContext:', error);
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isAdmin: user?.role === 'admin', login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
