import { useState, useEffect, useCallback } from 'react';
import { IUser } from '../types';
import { authApi } from '../services/api';

interface AuthState {
  user: IUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

interface LoginRequest {
  provider?: 'google' | 'github' | 'email';
  email?: string;
  password?: string;
  name?: string;
  photoURL?: string;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    loading: true,
    error: null,
  });

  // Load user from token on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem('contentai_token');

      if (savedToken) {
        try {
          // Get user information using the token endpoint
          const userData = await authApi.getUserByToken(savedToken);

          setAuthState({
            user: userData,
            token: savedToken,
            loading: false,
            error: null,
          });

          // Update localStorage with fresh user data
          localStorage.setItem('contentai_user', JSON.stringify(userData));
        } catch (error) {
          console.error('Token validation failed:', error);
          // Token is invalid, clear storage
          localStorage.removeItem('contentai_user');
          localStorage.removeItem('contentai_token');
          setAuthState({
            user: null,
            token: null,
            loading: false,
            error: null,
          });
        }
      } else {
        setAuthState(prev => ({ ...prev, loading: false }));
      }
    };

    initializeAuth();
  }, []);

  const login = useCallback(async (request: LoginRequest) => {
    setAuthState(prev => ({ ...prev, loading: true, error: null }));

    try {
      let response;

      if (request.provider && request.provider !== 'email') {
        // OAuth login - redirect to OAuth provider
        const baseUrl = import.meta.env.VITE_API_URL || 'https://api.taggoai.com';
        const oauthUrl = `${baseUrl}/auth/${request.provider}`;
        window.location.href = oauthUrl;
        return;
      } else {
        // Email/password login
        response = await authApi.login({
          email: request.email!,
          password: request.password!,
        });
      }

      // Save token to localStorage
      localStorage.setItem('contentai_token', response.accessToken);

      // Get user data using the token
      const userData = await authApi.getUserByToken(response.accessToken);

      // Save user data to localStorage
      localStorage.setItem('contentai_user', JSON.stringify(userData));

      setAuthState({
        user: userData,
        token: response.accessToken,
        loading: false,
        error: null,
      });

      return { user: userData, token: response.accessToken };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      setAuthState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, []);

  const register = useCallback(async (userData: { name: string; email: string; password: string }) => {
    setAuthState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await authApi.register(userData);

      // Save token to localStorage
      localStorage.setItem('contentai_token', response.accessToken);

      // Get user data using the token
      const userInfo = await authApi.getUserByToken(response.accessToken);

      // Save user data to localStorage
      localStorage.setItem('contentai_user', JSON.stringify(userInfo));

      setAuthState({
        user: userInfo,
        token: response.accessToken,
        loading: false,
        error: null,
      });

      return { user: userInfo, token: response.accessToken };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
      setAuthState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthState(prev => ({ ...prev, loading: true }));

    try {
      await authApi.logout();
    } catch (error) {
      // Even if logout fails on server, clear local state
      console.error('Logout error:', error);
    } finally {
      // Clear localStorage
      localStorage.removeItem('contentai_user');
      localStorage.removeItem('contentai_token');

      setAuthState({
        user: null,
        token: null,
        loading: false,
        error: null,
      });
    }
  }, []);

  const updateUser = useCallback(async (updates: Partial<IUser>) => {
    if (!authState.user) return;

    setAuthState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const updatedUser = await authApi.updateProfile(updates);

      // Update localStorage
      localStorage.setItem('contentai_user', JSON.stringify(updatedUser));

      setAuthState(prev => ({
        ...prev,
        user: updatedUser,
        loading: false,
      }));

      return updatedUser;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Update failed';
      setAuthState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, [authState.user]);

  const refreshUserData = useCallback(async () => {
    const token = localStorage.getItem('contentai_token');
    if (!token) return;

    try {
      const userData = await authApi.getUserByToken(token);
      localStorage.setItem('contentai_user', JSON.stringify(userData));
      setAuthState(prev => ({ ...prev, user: userData }));
      return userData;
    } catch (error) {
      console.error('Failed to refresh user data:', error);
      // If refresh fails, logout user
      await logout();
    }
  }, [logout]);

  const resetUser = useCallback(async (token: string) => {
    if (!token) return;
    try {
      const userData = await authApi.getUserByToken(token);
      localStorage.setItem('contentai_token', token.toString());
      localStorage.setItem('contentai_user', JSON.stringify(userData));
      setAuthState({
        user: userData,
        token: token,
        loading: false,
        error: null,
      });
      return userData;
    } catch (error) {
      console.error('Failed to refresh user data:', error);
    }
  }, []);

  return {
    ...authState,
    login,
    register,
    logout,
    updateUser,
    resetUser,
    refreshUserData,
    isAuthenticated: !!authState.user,
  };
}