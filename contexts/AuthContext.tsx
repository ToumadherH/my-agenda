import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserPreferences } from '../types/user';
import * as userService from '../services/userService';
import { getDatabase } from '../services/db';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (name: string, email: string) => Promise<{ success: boolean; error?: string }>;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadInitialSession() {
      try {
        await getDatabase(); // Ensure DB is seeded
        // Load default user (Sarah Jenkins)
        const defaultUser = await userService.getUserById('user_sarah_1');
        if (defaultUser) {
          setUser(defaultUser);
        }
      } catch (err) {
        console.error('Error loading initial session:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadInitialSession();
  }, []);

  const login = async (email: string, pass: string) => {
    try {
      const found = await userService.getUserByEmail(email);
      if (!found) {
        return { success: false, error: 'No account found with this email' };
      }
      if (found.passwordHash !== pass) {
        return { success: false, error: 'Incorrect password' };
      }
      setUser(found);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed' };
    }
  };

  const register = async (name: string, email: string, pass: string) => {
    try {
      const existing = await userService.getUserByEmail(email);
      if (existing) {
        return { success: false, error: 'An account with this email already exists' };
      }
      const newUser = await userService.createUser(name, email, pass);
      setUser(newUser);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed' };
    }
  };

  const logout = async () => {
    setUser(null);
  };

  const updateProfile = async (name: string, email: string) => {
    if (!user) return { success: false, error: 'Not authenticated' };
    try {
      await userService.updateUserProfile(user.id, name, email);
      const updated = await userService.getUserById(user.id);
      if (updated) setUser(updated);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Profile update failed' };
    }
  };

  const updatePreferences = async (prefs: Partial<UserPreferences>) => {
    if (!user) return;
    try {
      await userService.updateUserPreferences(user.id, prefs);
      const updated = await userService.getUserById(user.id);
      if (updated) setUser(updated);
    } catch (err) {
      console.error('Error updating preferences:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateProfile,
        updatePreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
