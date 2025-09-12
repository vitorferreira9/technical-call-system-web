'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { chamadoService } from '../../../services/chamado.service';
import { Chamado } from '../../../types';
import { errorUtils } from '../../../utils/error.utils';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { ConfirmDialog } from '../../../components/modals/ConfirmDialog';
import { getCategoryVariant, getStatusVariant, getPriorityVariant } from '../../../utils/badge.utils';
import { ArrowLeft, Trash2 } from 'lucide-react';
import Link from 'next/link';

// Funções de badge movidas para badge.utils.ts

export default function MeuChamadoDetalhesPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [chamado, setChamado] = useState<Chamado | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChamado();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const loadChamado = async () => {
    try {
      const data = await chamadoService.getMeuChamado(parseInt(params.id));
      setChamado(data);
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
      router.push('/meus-chamados');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChamado = async () => {
    if (!chamado) return;
    
    if (chamado.status === 'Concluído') {
      toast.error('Não é possível excluir chamados já concluídos.');
      return;
    }

    try {
      await chamadoService.deleteMeuChamado(chamado.id_chamado);
      toast.success('Chamado excluído com sucesso!');
      router.push('/meus-chamados');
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
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-foreground mb-4">
          Chamado não encontrado
        </h2>
        <Link href="/meus-chamados">
          <Button>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Meus Chamados
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/meus-chamados">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Chamado #{chamado.id_chamado}
            </h1>
            <p className="text-muted-foreground">
              Detalhes do seu chamado técnico
            </p>
          </div>
        </div>
        
        {chamado.status !== 'Concluído' && (
          <ConfirmDialog
            trigger={
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir Chamado
              </Button>
            }
            title="Excluir Chamado"
            description={`Tem certeza que deseja excluir o chamado "${chamado.titulo}"?`}
            confirmText="Excluir"
            variant="destructive"
            onConfirm={handleDeleteChamado}
          />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Informações Principais */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-xl">{chamado.titulo}</CardTitle>
                  <div className="flex gap-2">
                    <Badge variant={getStatusVariant(chamado.status)}>
                      {chamado.status}
                    </Badge>
                    <Badge variant={getPriorityVariant(chamado.prioridade)}>
                      {chamado.prioridade}
                    </Badge>
                    <Badge variant="outline">
                      {chamado.categoria}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Descrição</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {chamado.descricao}
                </p>
              </div>

              {chamado.solucao && (
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Solução</h3>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {chamado.solucao}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar com informações */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações do Chamado</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Status</p>
                <Badge variant={getStatusVariant(chamado.status)} className="mt-1">
                  {chamado.status}
                </Badge>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Prioridade</p>
                <Badge variant={getPriorityVariant(chamado.prioridade)} className="mt-1">
                  {chamado.prioridade}
                </Badge>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Categoria</p>
                <Badge variant={getCategoryVariant(chamado.categoria)} className="mt-1">
                  {chamado.categoria}
                </Badge>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Data de Abertura</p>
                <p className="text-sm text-foreground">
                  {new Date(chamado.data_abertura).toLocaleString('pt-BR')}
                </p>
              </div>

              {chamado.data_fechamento && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Data de Fechamento</p>
                  <p className="text-sm text-foreground">
                    {new Date(chamado.data_fechamento).toLocaleString('pt-BR')}
                  </p>
                </div>
              )}

              {chamado.updated_at && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Atualizado em</p>
                  <p className="text-sm text-foreground">
                    {new Date(chamado.updated_at).toLocaleString('pt-BR')}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Solicitante</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Nome</p>
                <p className="text-sm text-foreground">{chamado.usuario_solicitante.nome}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p className="text-sm text-foreground">{chamado.usuario_solicitante.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Departamento</p>
                <p className="text-sm text-foreground">{chamado.usuario_solicitante.departamento}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
