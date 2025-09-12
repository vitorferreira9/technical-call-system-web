'use client';

import { useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import { authUtils } from '../utils/auth.utils';
import { Usuario } from '../types';

export const useAuth = () => {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = async (email: string, senha: string) => {
    setLoading(true);
    try {
      const response = await authService.login({ email, senha });
      authUtils.saveToken(response.token);
      setUser(response.usuario);
      setIsAuthenticated(true);
      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authUtils.logout();
    setUser(null);
    setIsAuthenticated(false);
    window.location.href = '/login';
  };

  const validateToken = async () => {
    const hasToken = authUtils.isAuthenticated();
    if (!hasToken) {
      setIsAuthenticated(false);
      setInitialLoading(false);
      return;
    }
    
    try {
      const userData = await authService.getMe();
      setUser(userData);
      setIsAuthenticated(true);
    } catch {
      // Se o token for inválido, faz logout
      authUtils.logout();
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    validateToken();
  }, []);

  const isAdmin = user?.tipo_usuario === 'admin';

  return {
    user,
    loading,
    initialLoading,
    login,
    logout,
    isAuthenticated,
    isAdmin,
  };
};
