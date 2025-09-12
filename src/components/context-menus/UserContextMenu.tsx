'use client';

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '../ui/context-menu';
import { 
  Edit, 
  Trash2, 
  Mail,
  Eye
} from 'lucide-react';
import { Usuario } from '../../types';

interface UserContextMenuProps {
  user: Usuario;
  children: React.ReactNode;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onSendEmail?: () => void;
}

export function UserContextMenu({
  children,
  onView,
  onEdit,
  onDelete,
  onSendEmail
}: UserContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        {/* Visualizar */}
        <ContextMenuItem onClick={onView}>
          <Eye className="h-4 w-4 mr-2" />
          Ver Perfil
        </ContextMenuItem>

        {/* Enviar Email */}
        <ContextMenuItem onClick={onSendEmail}>
          <Mail className="h-4 w-4 mr-2" />
          Enviar Email
        </ContextMenuItem>

        <ContextMenuSeparator />

        {/* Editar */}
        <ContextMenuItem onClick={onEdit}>
          <Edit className="h-4 w-4 mr-2" />
          Editar Usuário
        </ContextMenuItem>

        {/* Deletar */}
        <ContextMenuItem 
          onClick={onDelete}
          className="text-destructive focus:text-destructive"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Excluir Usuário
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
