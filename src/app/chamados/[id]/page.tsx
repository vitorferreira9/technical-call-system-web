'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '../../../hooks/useAuth';
import { chamadoService } from '../../../services/chamado.service';
import { Chamado, UpdateStatusData } from '../../../types';
import { errorUtils } from '../../../utils/error.utils';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { 
  ArrowLeft, 
  Calendar, 
  User, 
  Building, 
  Tag,
  Trash2,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { SolutionModal } from '@/components/modals/SolutionModal';
import { getCategoryVariant, getStatusVariant, getPriorityVariant } from '../../../utils/badge.utils';

// Funções de badge movidas para badge.utils.ts

export default function ChamadoDetalhesPage() {
  const params = useParams();
  const router = useRouter();
  const { isAdmin } = useAuth();
  const [chamado, setChamado] = useState<Chamado | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadChamado = async () => {
    try {
      const data = await chamadoService.getChamadoById(Number(params.id));
      setChamado(data);
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
      router.push('/chamados');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.id) {
      loadChamado();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const handleStatusUpdate = async (status: string) => {
    if (!isAdmin || !chamado) return;
    
    // Se for para concluir, não fazer nada aqui - será tratado pelo modal
    if (status === 'Concluído') {
      return;
    }

    setUpdatingStatus(true);
    try {
      await chamadoService.updateStatus(chamado.id_chamado, { status } as UpdateStatusData);
      setChamado({ ...chamado, status });
      toast.success('Status atualizado com sucesso!');
      } catch (error) {
        const message = errorUtils.getErrorMessage(error as Error);
        toast.error(message);
      } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin || !chamado) return;

    try {
      await chamadoService.deleteChamado(chamado.id_chamado);
      toast.success('Chamado deletado com sucesso!');
      router.push('/chamados');
      } catch (error) {
        const message = errorUtils.getErrorMessage(error as Error);
        toast.error(message);
      }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!chamado) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Chamado não encontrado</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/chamados">
            <Button variant="ghost" size="sm" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Chamado #{chamado.id_chamado}
            </h1>
            <p className="text-muted-foreground">
              Detalhes do chamado técnico
            </p>
          </div>
        </div>
        
        {isAdmin && (
          <ConfirmDialog
            trigger={
              <Button
                variant="destructive"
                size="sm"
                className="flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Deletar
              </Button>
            }
            title="Excluir Chamado"
            description="Tem certeza que deseja excluir este chamado? Esta ação não pode ser desfeita e todos os dados relacionados serão perdidos."
            confirmText="Excluir"
            cancelText="Cancelar"
            variant="destructive"
            onConfirm={handleDelete}
          />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informações Principais */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl">{chamado.titulo}</CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant={getPriorityVariant(chamado.prioridade)}>
                      {chamado.prioridade}
                    </Badge>
                    <Badge variant={getStatusVariant(chamado.status)}>
                      {chamado.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-foreground mb-2">Descrição</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {chamado.descricao}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar com Informações */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Categoria</p>
                  <p className="font-medium">{chamado.categoria}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Solicitante</p>
                  <p className="font-medium">{chamado.usuario_solicitante.nome}</p>
                  <p className="text-sm text-muted-foreground">{chamado.usuario_solicitante.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Building className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Departamento</p>
                  <p className="font-medium">{chamado.usuario_solicitante.departamento}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Criado em</p>
                  <p className="font-medium">
                    {new Date(chamado.data_abertura).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Atualizado em</p>
                  <p className="font-medium">
                    {chamado.data_fechamento ? new Date(chamado.data_fechamento).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    }) : 'Em andamento'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Atualizar Status (Admin apenas) */}
          {isAdmin && (
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Select
                    value={chamado.status}
                    onValueChange={handleStatusUpdate}
                    disabled={updatingStatus}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Aberto">Aberto</SelectItem>
                      <SelectItem value="Em andamento">Em andamento</SelectItem>
                      <SelectItem value="Em atraso">Em atraso</SelectItem>
                    </SelectContent>
                  </Select>
                  
              <SolutionModal 
                chamadoId={chamado.id_chamado}
                onSolutionSubmitted={() => {
                  loadChamado();
                }}
                    trigger={
                      <Button 
                        size="sm"
                        className="w-full"
                      >
                        Concluir Chamado
                      </Button>
                    }
                  />
                  
                  {updatingStatus && (
                    <p className="text-sm text-muted-foreground">Atualizando status...</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
