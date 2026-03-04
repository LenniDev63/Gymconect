import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { strapiLogin, strapiRegister, strapiLogout as strapiClearToken, getStrapiToken } from '@/services/strapi';

export type UserRole = 'trainer' | 'student';

interface User {
  id: string | number;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  jwt?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // You can also add an effect here to initialize auth state based on getStrapiToken()
  // if you want to persist login after refresh, e.g. hitting /users/me API to get the current user.
  useEffect(() => {
    // Quick token check (very basic auto-login logic, should be improved by querying /users/me)
    const token = getStrapiToken();
    if (token && !user) {
      // For now, if there's a token, we assume it's valid but won't have the user details until we fetch them. 
      // This is a placeholder since a full "me" endpoint flow is better.
      setUser({
        id: 'session_restored',
        name: '',
        email: '',
        role: 'trainer', // assuming trainer
        jwt: token
      });
    }
  }, []);

  const login = async (email: string, password: string, fallbackRole: UserRole) => {
    const data = await strapiLogin(email, password);
    setUser({
      id: data.user.id,
      name: data.user.username || data.user.name || 'User',
      email: data.user.email || email,
      role: (data.user.role_type as UserRole) || fallbackRole,
      avatar: undefined,
      jwt: data.jwt
    });
  };

  const register = async (name: string, email: string, password: string, role: UserRole) => {
    const data = await strapiRegister(name, email, password, role);
    setUser({
      id: data.user.id,
      name: data.user.username || name,
      email: data.user.email || email,
      role: (data.user.role_type as UserRole) || role,
      avatar: undefined,
      jwt: data.jwt
    });
  };

  const updateUser = (data: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...data } : null);
  };

  const logout = () => {
    strapiClearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
