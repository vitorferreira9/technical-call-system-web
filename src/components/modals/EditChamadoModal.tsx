'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { chamadoService } from '../../services/chamado.service';
import { configService } from '../../services/config.service';
import { Chamado } from '../../types';
import { errorUtils } from '../../utils/error.utils';
import { Edit } from 'lucide-react';

// Schema de validação
const editChamadoSchema = z.object({
  titulo: z.string().min(3, 'Título deve ter pelo menos 3 caracteres'),
  descricao: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  categoria: z.string().min(1, 'Selecione uma categoria'),
  prioridade: z.string().min(1, 'Selecione uma prioridade'),
  status: z.string().min(1, 'Selecione um status'),
});

type EditChamadoFormData = z.infer<typeof editChamadoSchema>;

interface EditChamadoModalProps {
  chamado: Chamado;
  trigger?: React.ReactNode;
  onChamadoUpdated: () => void;
}

export function EditChamadoModal({ chamado, trigger, onChamadoUpdated }: EditChamadoModalProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [prioridades, setPrioridades] = useState<string[]>([]);
  const [statusOptions, setStatusOptions] = useState<string[]>([]);

  const form = useForm<EditChamadoFormData>({
    resolver: zodResolver(editChamadoSchema),
    defaultValues: {
      titulo: chamado.titulo,
      descricao: chamado.descricao,
      categoria: chamado.categoria,
      prioridade: chamado.prioridade,
      status: chamado.status,
    },
  });

  // Carregar configurações
  useEffect(() => {
    const loadConfigs = async () => {
      try {
        const [categoriasData, prioridadesData, statusData] = await Promise.all([
          configService.getCategorias().catch(() => ['Hardware', 'Software', 'Rede', 'Outro']),
          configService.getPrioridades().catch(() => ['Baixa', 'Média', 'Alta', 'Urgente']),
          configService.getStatus().catch(() => ['Aberto', 'Em andamento', 'Concluído', 'Em atraso']),
        ]);

        setCategorias(categoriasData);
        setPrioridades(prioridadesData);
        setStatusOptions(statusData);
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);
      }
    };

    if (open) {
      loadConfigs();
    }
  }, [open]);

  const handleSubmit = async (data: EditChamadoFormData) => {
    setIsLoading(true);
    
    try {
      // Atualizar todos os dados de uma vez usando a rota PUT /chamados/:id
      await chamadoService.updateChamado(chamado.id_chamado, {
        titulo: data.titulo,
        descricao: data.descricao,
        categoria: data.categoria,
        prioridade: data.prioridade,
        status: data.status,
      });

      toast.success('Chamado atualizado com sucesso!');
      setOpen(false);
      onChamadoUpdated();
      form.reset();
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      form.reset({
        titulo: chamado.titulo,
        descricao: chamado.descricao,
        categoria: chamado.categoria,
        prioridade: chamado.prioridade,
        status: chamado.status,
      });
    }
    setOpen(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Edit className="mr-2 h-4 w-4" />
            Editar
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Chamado #{chamado.id_chamado}</DialogTitle>
          <DialogDescription>
            Altere as informações do chamado conforme necessário.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          {/* Título */}
          <div className="space-y-2">
            <Label htmlFor="titulo">Título</Label>
            <Input
              id="titulo"
              {...form.register('titulo')}
              placeholder="Digite o título do chamado"
              disabled={isLoading}
            />
            {form.formState.errors.titulo && (
              <p className="text-sm text-destructive">
                {form.formState.errors.titulo.message}
              </p>
            )}
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição</Label>
            <Textarea
              id="descricao"
              {...form.register('descricao')}
              placeholder="Descreva o problema detalhadamente"
              rows={4}
              disabled={isLoading}
            />
            {form.formState.errors.descricao && (
              <p className="text-sm text-destructive">
                {form.formState.errors.descricao.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Categoria */}
            <div className="space-y-2">
              <Label htmlFor="categoria">Categoria</Label>
              <Select
                value={form.watch('categoria')}
                onValueChange={(value) => form.setValue('categoria', value)}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((categoria) => (
                    <SelectItem key={categoria} value={categoria}>
                      {categoria}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.categoria && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.categoria.message}
                </p>
              )}
            </div>

            {/* Prioridade */}
            <div className="space-y-2">
              <Label htmlFor="prioridade">Prioridade</Label>
              <Select
                value={form.watch('prioridade')}
                onValueChange={(value) => form.setValue('prioridade', value)}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {prioridades.map((prioridade) => (
                    <SelectItem key={prioridade} value={prioridade}>
                      {prioridade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.prioridade && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.prioridade.message}
                </p>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={form.watch('status')}
              onValueChange={(value) => form.setValue('status', value)}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.status && (
              <p className="text-sm text-destructive">
                {form.formState.errors.status.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
