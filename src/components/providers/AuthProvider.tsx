'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { useLoading } from '../ui/global-loading';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { isAuthenticated, initialLoading } = useAuth();
  const { setLoading } = useLoading();
  const router = useRouter();
  const pathname = usePathname();

  // Controlar loading global durante a validação inicial
  useEffect(() => {
    setLoading(initialLoading);
  }, [initialLoading, setLoading]);

  // Gerenciar redirecionamentos em useEffect para evitar updates durante render
  useEffect(() => {
    if (initialLoading) return; // Aguardar a validação inicial

    const publicRoutes = ['/login'];
    const isPublicRoute = publicRoutes.includes(pathname);

    // Se está em uma rota pública e está autenticado, redireciona para dashboard
    if (isPublicRoute && isAuthenticated) {
      router.push('/dashboard');
      return;
    }

    // Se não está autenticado e está em uma rota protegida, redireciona para login
    if (!isAuthenticated && !isPublicRoute) {
      router.push('/login');
      return;
    }
  }, [isAuthenticated, initialLoading, pathname, router]);

  // Durante a validação inicial, não renderiza nada (só loading global)
  if (initialLoading) {
    return null;
  }

  // Páginas que não precisam de autenticação
  const publicRoutes = ['/login'];
  const isPublicRoute = publicRoutes.includes(pathname);

  // Se está em uma rota pública e está autenticado, não renderiza nada (redirecionamento em andamento)
  if (isPublicRoute && isAuthenticated) {
    return null;
  }

  // Se está em uma rota pública e não está autenticado, renderiza normalmente
  if (isPublicRoute && !isAuthenticated) {
    return <>{children}</>;
  }

  // Se está em uma rota protegida e está autenticado, renderiza normalmente
  if (!isPublicRoute && isAuthenticated) {
    return <>{children}</>;
  }

  // Se está em uma rota protegida e não está autenticado, não renderiza nada (redirecionamento em andamento)
  return null;
}
