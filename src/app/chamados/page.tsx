'use client';

import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../hooks/useAuth';
import { chamadoService } from '../../services/chamado.service';
import { Chamado, UpdateStatusData } from '../../types';
import { errorUtils } from '../../utils/error.utils';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { CreateChamadoModal } from '@/components/modals/CreateChamadoModal';
import { ChamadosDataTable } from '../../components/data-tables/ChamadosDataTable';
import { ProtectedRoute } from '../../components/layout/ProtectedRoute';
import { useLoading } from '../../components/ui/global-loading';

export default function ChamadosPage() {
  const { user } = useAuth();
  const isAdmin = user?.tipo_usuario === 'admin';
  const { setLoading } = useLoading();
  const [chamados, setChamados] = useState<Chamado[]>([]);

  const loadChamados = useCallback(async () => {
    setLoading(true);
    try {
      const data = await chamadoService.getChamados();
      const chamadosArray = Array.isArray(data) ? data : [];
      setChamados(chamadosArray);
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
      setChamados([]);
    } finally {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    loadChamados();
  }, [loadChamados]);

  const handleUpdateStatus = async (id: number, status: string) => {
    if (!isAdmin) return;
    
    try {
      await chamadoService.updateStatus(id, { status } as UpdateStatusData);
      await loadChamados();
      toast.success('Status atualizado com sucesso!');
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!isAdmin) return;

    try {
      await chamadoService.deleteChamado(id);
      await loadChamados();
      toast.success('Chamado deletado com sucesso!');
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    }
  };

  const handleBulkDelete = async (ids: number[]) => {
    if (!isAdmin) return;

    try {
      await Promise.all(ids.map(id => chamadoService.deleteChamado(id)));
      await loadChamados();
      toast.success(`${ids.length} chamado(s) deletado(s) com sucesso!`);
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    }
  };

  const handleBulkUpdateStatus = async (ids: number[], status: string) => {
    if (!isAdmin) return;

    try {
      await Promise.all(ids.map(id => 
        chamadoService.updateStatus(id, { status } as UpdateStatusData)
      ));
      await loadChamados();
      toast.success(`Status de ${ids.length} chamado(s) atualizado com sucesso!`);
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    }
  };


  return (
    <ProtectedRoute requireAdmin>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Chamados Técnicos
            </h1>
            <p className="text-muted-foreground">
              Gerencie e acompanhe os chamados técnicos
            </p>
          </div>
          <CreateChamadoModal onChamadoCreated={loadChamados} />
        </div>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Chamados ({chamados.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ChamadosDataTable
              data={chamados}
              onUpdateStatus={handleUpdateStatus}
              onDelete={handleDelete}
              onBulkDelete={handleBulkDelete}
              onBulkUpdateStatus={handleBulkUpdateStatus}
            />
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
