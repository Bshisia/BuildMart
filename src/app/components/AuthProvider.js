'use client';

import { createContext, useContext, useState } from 'react';

const AuthContext = createContext({
  user: null,
  login: () => {},
  logout: () => {},
  signup: () => {},
  isCustomer: () => false,
  isSupplier: () => false,
  isAdmin: () => false
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        return JSON.parse(savedUser);
      }
    }
    return null;
  });

  const login = (email, password) => {
    // Simulate login - in production, this would call an API
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const foundUser = users.find(u => u.email === email && u.password === password);

    if (foundUser) {
      const userWithoutPassword = { email: foundUser.email, name: foundUser.name, role: foundUser.role };
      setUser(userWithoutPassword);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      return { success: true };
    }
    return { success: false, error: 'Invalid email or password' };
  };

  const USER_ROLES = ['customer', 'supplier', 'admin'];

  const signup = (name, email, password, role = 'customer') => {
    // Simulate signup - in production, this would call an API
    const users = JSON.parse(localStorage.getItem('users') || '[]');

    if (users.find(u => u.email === email)) {
      return { success: false, error: 'Email already exists' };
    }

    if (!USER_ROLES.includes(role)) {
      return { success: false, error: 'Invalid user role' };
    }

    const newUser = { name, email, password, role };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    const userWithoutPassword = { email, name, role };
    setUser(userWithoutPassword);
    localStorage.setItem('user', JSON.stringify(userWithoutPassword));
    return { success: true };
  };

  const isCustomer = () => user && user.role === 'customer';
  const isSupplier = () => user && user.role === 'supplier';
  const isAdmin = () => user && user.role === 'admin';

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, signup, isCustomer, isSupplier, isAdmin }}>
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
