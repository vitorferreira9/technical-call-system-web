'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '../../hooks/useAuth';
import { chamadoService } from '../../services/chamado.service';
import { Chamado } from '../../types';
import { errorUtils } from '../../utils/error.utils';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { CreateChamadoModal } from '../../components/modals/CreateChamadoModal';
import { ConfirmDialog } from '../../components/modals/ConfirmDialog';
import { getCategoryVariant, getStatusVariant, getPriorityVariant } from '../../utils/badge.utils';
import { Eye, Trash2, Plus } from 'lucide-react';
import Link from 'next/link';

// Funções de badge movidas para badge.utils.ts

export default function MeusChamadosPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [loading, setLoading] = useState(true);

  // Redirecionar admin para a página principal de chamados
  useEffect(() => {
    if (user && user.tipo_usuario === 'admin') {
      router.push('/chamados');
      return;
    }
  }, [user, router]);

  useEffect(() => {
    loadMeusChamados();
  }, []);

  const loadMeusChamados = async () => {
    try {
      const data = await chamadoService.getMeusChamados();
      const chamadosArray = Array.isArray(data) ? data : [];
      setChamados(chamadosArray);
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
      setChamados([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChamado = async (id: number, status: string) => {
    if (status === 'Concluído') {
      toast.error('Não é possível excluir chamados já concluídos.');
      return;
    }

    try {
      await chamadoService.deleteMeuChamado(id);
      toast.success('Chamado excluído com sucesso!');
      await loadMeusChamados();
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Meus Chamados
          </h1>
          <p className="text-muted-foreground">
            Acompanhe o status dos seus chamados técnicos
          </p>
        </div>
        <CreateChamadoModal onChamadoCreated={loadMeusChamados} />
      </div>

      {chamados.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="text-center">
              <h3 className="text-lg font-medium text-foreground mb-2">
                Nenhum chamado encontrado
              </h3>
              <p className="text-muted-foreground mb-6">
                Você ainda não criou nenhum chamado técnico.
              </p>
              <CreateChamadoModal 
                onChamadoCreated={loadMeusChamados}
                trigger={
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Criar Primeiro Chamado
                  </Button>
                }
              />
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {chamados.map((chamado) => (
            <Card key={chamado.id_chamado} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg line-clamp-2">
                      {chamado.titulo}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground font-mono">
                      #{chamado.id_chamado}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={getStatusVariant(chamado.status)}>
                      {chamado.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {chamado.descricao}
                </p>
                
                <div className="flex flex-wrap gap-2">
                  <Badge variant={getCategoryVariant(chamado.categoria)} className="text-xs">
                    {chamado.categoria}
                  </Badge>
                  <Badge variant={getPriorityVariant(chamado.prioridade)} className="text-xs">
                    {chamado.prioridade}
                  </Badge>
                </div>

                <div className="text-xs text-muted-foreground">
                  <p>Aberto em: {new Date(chamado.data_abertura).toLocaleDateString('pt-BR')}</p>
                  {chamado.data_fechamento && (
                    <p>Fechado em: {new Date(chamado.data_fechamento).toLocaleDateString('pt-BR')}</p>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Link href={`/meus-chamados/${chamado.id_chamado}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Eye className="mr-2 h-4 w-4" />
                      Visualizar
                    </Button>
                  </Link>
                  
                  {chamado.status !== 'Concluído' && (
                    <ConfirmDialog
                      trigger={
                        <Button variant="destructive" size="sm" className="px-3">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      }
                      title="Excluir Chamado"
                      description={`Tem certeza que deseja excluir o chamado "${chamado.titulo}"?`}
                      confirmText="Excluir"
                      variant="destructive"
                      onConfirm={() => handleDeleteChamado(chamado.id_chamado, chamado.status)}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
