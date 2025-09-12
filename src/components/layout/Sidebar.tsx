'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '../../hooks/useAuth';
import { 
  Home, 
  Ticket, 
  Users, 
  User, 
  LogOut
} from 'lucide-react';

const adminMenuItems = [
  { label: 'Dashboard', href: '/dashboard', icon: Home },
  { label: 'Chamados', href: '/chamados', icon: Ticket },
  { label: 'Usuários', href: '/usuarios', icon: Users },
  { label: 'Perfil', href: '/perfil', icon: User },
];

const solicitanteMenuItems = [
  { label: 'Dashboard', href: '/dashboard', icon: Home },
  { label: 'Meus Chamados', href: '/meus-chamados', icon: Ticket },
  { label: 'Perfil', href: '/perfil', icon: User },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();

  const menuItems = isAdmin ? adminMenuItems : solicitanteMenuItems;

  return (
    <div className="w-64 bg-card shadow-sm border-r border-border min-h-screen">
      <div className="p-6 border-b border-border">
        <h1 className="text-xl font-bold text-foreground">
          Sistema de Chamados
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {user?.nome}
        </p>
        <p className="text-xs text-muted-foreground capitalize">
          {user?.tipo_usuario}
        </p>
      </div>

      <nav className="mt-6 px-3">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="absolute bottom-6 left-3 right-3">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors flex-shrink-0"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          Sair
        </button>
      </div>
    </div>
  );
}
