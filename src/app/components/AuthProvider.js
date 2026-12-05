'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';

const AuthContext = createContext({
  user: null,
  login: () => {},
  logout: () => {},
  signup: () => {},
  isCustomer: () => false,
  isSupplier: () => false,
  isAdmin: () => false,
  isSuperAdmin: () => false,
  loading: true,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();

        if (mounted && data.session) {
          setUser({
            email: data.session.user.email,
            name: data.session.user.user_metadata?.full_name || data.session.user.email,
            role: data.session.user.user_metadata?.role || 'customer',
          });
        }
      } catch (err) {
        // Supabase not configured or error - fall back to localStorage
        if (mounted) {
          const saved = localStorage.getItem('user');
          if (saved) {
            try { setUser(JSON.parse(saved)); } catch {}
          }
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initAuth();
    return () => { mounted = false; };
  }, []);

  const login = async (email, password) => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) throw error;
      if (data.user) {
        const userData = {
          email: data.user.email,
          name: data.user.user_metadata?.full_name || data.user.email,
          role: data.user.user_metadata?.role || 'customer',
        };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return { success: true };
      }
      return { success: false, error: 'Login failed' };
    } catch (err) {
      // Fallback to localStorage demo mode
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const foundUser = users.find(u => u.email === email && u.password === password);

      if (foundUser) {
        const userWithoutPassword = { email: foundUser.email, name: foundUser.name, role: foundUser.role };
        setUser(userWithoutPassword);
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        return { success: true };
      }
      return { success: false, error: err.message || 'Invalid email or password' };
    }
  };

  const USER_ROLES = ['customer', 'supplier', 'admin', 'superadmin'];

  const signup = async (name, email, password, role = 'customer') => {
    if (!USER_ROLES.includes(role)) {
      return { success: false, error: 'Invalid user role' };
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name, role },
        },
      });

      if (error) throw error;
      if (data.user) {
        const userData = {
          email: data.user.email,
          name,
          role,
        };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return { success: true };
      }
      return { success: false, error: 'Signup failed' };
    } catch (err) {
      // Fallback to localStorage demo mode
      const users = JSON.parse(localStorage.getItem('users') || '[]');

      if (users.find(u => u.email === email)) {
        return { success: false, error: 'Email already exists' };
      }

      const newUser = { name, email, password, role };
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));

      const userWithoutPassword = { email, name, role };
      setUser(userWithoutPassword);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      return { success: true };
    }
  };

  const isCustomer = () => user && user.role === 'customer';
  const isSupplier = () => user && user.role === 'supplier';
  const isAdmin = () => user && user.role === 'admin';
  const isSuperAdmin = () => user && user.role === 'superadmin';

  const logout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (err) {
      // Ignore Supabase errors during logout
    }
    setUser(null);
    localStorage.removeItem('user');
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, signup, isCustomer, isSupplier, isAdmin, isSuperAdmin, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
