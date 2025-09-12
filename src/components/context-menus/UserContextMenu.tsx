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
import { EditUserModal } from '../modals/EditUserModal';
import { ConfirmDialog } from '../modals/ConfirmDialog';

interface UserContextMenuProps {
  user: Usuario;
  children: React.ReactNode;
  onView?: () => void;
  onDelete?: () => void;
  onSendEmail?: () => void;
  onUserUpdated?: () => void;
}

export function UserContextMenu({
  user,
  children,
  onView,
  onDelete,
  onSendEmail,
  onUserUpdated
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
        <EditUserModal
          user={user}
          onUserUpdated={onUserUpdated}
          trigger={
            <ContextMenuItem onSelect={(e) => e.preventDefault()}>
              <Edit className="h-4 w-4 mr-2" />
              Editar Usuário
            </ContextMenuItem>
          }
        />

        {/* Deletar */}
        <ConfirmDialog
          title="Excluir Usuário"
          description={`Tem certeza que deseja excluir o usuário "${user.nome}"?`}
          confirmText="Excluir"
          variant="destructive"
          onConfirm={onDelete || (() => {})}
          trigger={
            <ContextMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir Usuário
            </ContextMenuItem>
          }
        />
      </ContextMenuContent>
    </ContextMenu>
  );
}
