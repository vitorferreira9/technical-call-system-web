'use client';

import React from 'react';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from '../ui/context-menu';
import { Chamado } from '../../types';
import { Eye, Clock, CheckCircle, AlertTriangle, RotateCcw, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { EditChamadoModal } from '../modals/EditChamadoModal';
import { ConfirmDialog } from '../modals/ConfirmDialog';
import { SolutionModal } from '../modals/SolutionModal';

interface ChamadoContextMenuProps {
  chamado: Chamado;
  children: React.ReactNode;
  onView: () => void;
  onUpdateStatus: (status: string) => void;
  onDelete: () => void;
  onChamadoUpdated: () => void;
}

export function ChamadoContextMenu({
  chamado,
  children,
  onView,
  onUpdateStatus,
  onDelete,
  onChamadoUpdated,
}: ChamadoContextMenuProps) {
  const { user } = useAuth();
  const isAdmin = user?.tipo_usuario === 'admin';

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        {/* Visualizar */}
        <ContextMenuItem onClick={onView}>
          <Eye className="mr-2 h-4 w-4" />
          Visualizar
        </ContextMenuItem>

        {/* Separador */}
        <ContextMenuSeparator />

        {/* Ações de status - apenas admin */}
        {isAdmin && (
          <>
            {/* Marcar em Atraso - não mostrar para chamados concluídos */}
            {chamado.status !== 'Em atraso' && chamado.status !== 'Concluído' && (
              <ContextMenuItem onClick={() => onUpdateStatus('Em atraso')}>
                <AlertTriangle className="mr-2 h-4 w-4" />
                Marcar em Atraso
              </ContextMenuItem>
            )}

            {/* Em andamento */}
            {chamado.status === 'Aberto' && (
              <ContextMenuItem onClick={() => onUpdateStatus('Em andamento')}>
                <Clock className="mr-2 h-4 w-4" />
                Em andamento
              </ContextMenuItem>
            )}

            {/* Concluir chamado */}
            {chamado.status !== 'Concluído' && (
              <SolutionModal
                chamadoId={chamado.id_chamado}
                onSolutionSubmitted={onChamadoUpdated}
                trigger={
                  <ContextMenuItem onSelect={(e) => e.preventDefault()}>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Concluir Chamado
                  </ContextMenuItem>
                }
              />
            )}

            {/* Reabrir chamado */}
            {chamado.status !== 'Aberto' && (
              <ContextMenuItem onClick={() => onUpdateStatus('Aberto')}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Reabrir Chamado
              </ContextMenuItem>
            )}

            <ContextMenuSeparator />
          </>
        )}

        {/* Editar */}
        <EditChamadoModal
          chamado={chamado}
          onChamadoUpdated={onChamadoUpdated}
          trigger={
            <ContextMenuItem onSelect={(e) => e.preventDefault()}>
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </ContextMenuItem>
          }
        />

        {/* Excluir - apenas admin */}
        {isAdmin && (
          <ConfirmDialog
            title="Excluir Chamado"
            description={`Tem certeza que deseja excluir o chamado "${chamado.titulo}"?`}
            confirmText="Excluir"
            variant="destructive"
            onConfirm={onDelete}
            trigger={
              <ContextMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir
              </ContextMenuItem>
            }
          />
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}