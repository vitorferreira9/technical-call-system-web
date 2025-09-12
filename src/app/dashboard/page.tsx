'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { chamadoService } from '../../services/chamado.service';
import { Chamado } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { 
  Ticket, 
  Clock, 
  CheckCircle, 
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import { CreateChamadoModal } from '@/components/modals/CreateChamadoModal';
import { getStatusVariant, getPriorityVariant } from '../../utils/badge.utils';

// Funções de badge movidas para badge.utils.ts

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadChamados();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAdmin]);

  const loadChamados = async () => {
    try {
      // Admin vê todos os chamados, usuário comum vê apenas os seus
      const data = isAdmin 
        ? await chamadoService.getChamados()
        : await chamadoService.getMeusChamados();
      // Garantir que data seja sempre um array
      setChamados(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erro ao carregar chamados:', error);
      setChamados([]); // Definir array vazio em caso de erro
    } finally {
      setLoading(false);
    }
  };

  const chamadosAbertos = chamados.filter(c => c.status === 'Aberto').length;
  const chamadosAndamento = chamados.filter(c => c.status === 'Em andamento').length;
  const chamadosConcluidos = chamados.filter(c => c.status === 'Concluído').length;
  const chamadosAtraso = chamados.filter(c => c.status === 'Em atraso').length;

  const recentChamados = chamados.slice(0, 5);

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
            Dashboard
          </h1>
          <p className="text-muted-foreground">
            Bem-vindo, {user?.nome}!
          </p>
        </div>
        {!isAdmin && (
          <CreateChamadoModal onChamadoCreated={loadChamados} />
        )}
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Abertos</p>
                  <p className="text-2xl font-bold text-primary">{chamadosAbertos}</p>
                </div>
                <Ticket className="h-8 w-8 text-primary" />
              </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Em Andamento</p>
                  <p className="text-2xl font-bold text-foreground">{chamadosAndamento}</p>
                </div>
                <Clock className="h-8 w-8 text-muted-foreground" />
              </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Concluídos</p>
                  <p className="text-2xl font-bold text-foreground">{chamadosConcluidos}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-muted-foreground" />
              </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Em Atraso</p>
                  <p className="text-2xl font-bold text-foreground">{chamadosAtraso}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-muted-foreground" />
              </div>
          </CardContent>
        </Card>
      </div>

      {/* Chamados Recentes */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Chamados Recentes</CardTitle>
            <Link href={isAdmin ? "/chamados" : "/meus-chamados"}>
              <Button variant="outline" size="sm">
                {isAdmin ? "Ver Todos" : "Ver Meus Chamados"}
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recentChamados.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              Nenhum chamado encontrado
            </p>
          ) : (
            <div className="space-y-4">
              {recentChamados.map((chamado) => (
                <div
                  key={chamado.id_chamado}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">
                      {chamado.titulo}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {isAdmin 
                        ? `${chamado.usuario_solicitante.nome} - ${chamado.usuario_solicitante.departamento}`
                        : chamado.categoria
                      }
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(chamado.data_abertura).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getPriorityVariant(chamado.prioridade)}>
                      {chamado.prioridade}
                    </Badge>
                    <Badge variant={getStatusVariant(chamado.status)}>
                      {chamado.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
