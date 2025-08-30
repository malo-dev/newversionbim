import React, { useState, useEffect, useContext, createContext, ReactNode } from 'react';
import { User, AuthState } from '../types';
import { dataService } from '../services/dataService';
import { storageService } from '../services/storageService';

interface AuthContextType {
  authState: AuthState;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: {
      id: 'demo-user',
      name: 'Sam Smith',
      email: 'sam.smith@example.com',
      phone: '+33 6 12 34 56 78',
      avatar: null,
      balance: 2500,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    token: 'demo-token',
    isAuthenticated: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state from storage
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setIsLoading(true);
      // Use default demo user - no need to load from storage
      // The user is already set in the initial state
    } catch (error) {
      console.error('Error initializing auth:', error);
      setError('Erreur lors de l\'initialisation');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const { user, token } = await dataService.login(email, password);

      // Save to storage
      await storageService.saveUserToken(token);
      await storageService.saveUserData(user);

      setAuthState({
        user,
        token,
        isAuthenticated: true,
      });
    } catch (error: any) {
      setError(error.message || 'Erreur de connexion');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: {
    name: string;
    email: string;
    password: string;
    phone: string;
  }) => {
    try {
      setIsLoading(true);
      setError(null);

      const { user, token } = await dataService.register(userData);

      // Save to storage
      await storageService.saveUserToken(token);
      await storageService.saveUserData(user);

      setAuthState({
        user,
        token,
        isAuthenticated: true,
      });
    } catch (error: any) {
      setError(error.message || 'Erreur lors de l\'inscription');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      await storageService.logout();
      
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
      });
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    try {
      if (!authState.user) {
        throw new Error('No user logged in');
      }

      setIsLoading(true);
      const updatedUser = await dataService.updateUser(authState.user.id, updates);
      
      if (updatedUser) {
        await storageService.saveUserData(updatedUser);
        setAuthState(prev => ({
          ...prev,
          user: updatedUser,
        }));
      }
    } catch (error: any) {
      setError(error.message || 'Erreur lors de la mise à jour');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    authState,
    login,
    register,
    logout,
    updateUser,
    isLoading,
    error,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};