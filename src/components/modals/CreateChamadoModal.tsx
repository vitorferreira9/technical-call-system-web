'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { Plus } from 'lucide-react';
import { chamadoService } from '../../services/chamado.service';
import { configService } from '../../services/config.service';
import { errorUtils } from '../../utils/error.utils';
import { CreateChamadoData } from '../../types';
import { useLoading } from '../ui/global-loading';

const createChamadoSchema = z.object({
  titulo: z.string().min(1, 'Título é obrigatório'),
  descricao: z.string().min(1, 'Descrição é obrigatória'),
  categoria: z.string().min(1, 'Categoria é obrigatória'),
  prioridade: z.string().min(1, 'Prioridade é obrigatória'),
});

type CreateChamadoForm = z.infer<typeof createChamadoSchema>;

interface CreateChamadoModalProps {
  onChamadoCreated?: () => void;
  trigger?: React.ReactNode;
}

export function CreateChamadoModal({ onChamadoCreated, trigger }: CreateChamadoModalProps) {
  const [open, setOpen] = useState(false);
  const { setLoading } = useLoading();
  const [categorias, setCategorias] = useState<string[]>([]);
  const [prioridades, setPrioridades] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<CreateChamadoForm>({
    resolver: zodResolver(createChamadoSchema),
  });

  const selectedCategoria = watch('categoria');
  const selectedPrioridade = watch('prioridade');

  useEffect(() => {
    const loadConfig = async () => {
      setLoading(true);
      try {
        const [categoriasData, prioridadesData] = await Promise.all([
          configService.getCategorias(),
          configService.getPrioridades(),
        ]);
        
        setCategorias(categoriasData);
        setPrioridades(prioridadesData);
      } catch (error) {
        const message = errorUtils.getErrorMessage(error as Error);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, [setLoading]);

  const onSubmit = async (data: CreateChamadoForm) => {
    setLoading(true);
    try {
      await chamadoService.createChamado(data as CreateChamadoData);
      toast.success('Chamado criado com sucesso!');
      reset();
      setOpen(false);
      onChamadoCreated?.();
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Novo Chamado
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Criar Novo Chamado</DialogTitle>
          <DialogDescription>
            Preencha as informações abaixo para criar um novo chamado técnico.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="titulo">Título *</Label>
            <Input
              id="titulo"
              placeholder="Descreva brevemente o problema"
              {...register('titulo')}
              className={errors.titulo ? 'border-destructive' : ''}
            />
            {errors.titulo && (
              <p className="text-sm text-destructive mt-1">{errors.titulo.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição *</Label>
            <Textarea
              id="descricao"
              placeholder="Descreva detalhadamente o problema ou solicitação"
              className={`min-h-32 ${errors.descricao ? 'border-destructive' : ''}`}
              {...register('descricao')}
            />
            {errors.descricao && (
              <p className="text-sm text-destructive mt-1">{errors.descricao.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="categoria">Categoria *</Label>
              <Select
                value={selectedCategoria}
                onValueChange={(value) => setValue('categoria', value)}
              >
                <SelectTrigger className={errors.categoria ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((categoria) => (
                    <SelectItem key={categoria} value={categoria}>
                      {categoria}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoria && (
                <p className="text-sm text-destructive mt-1">{errors.categoria.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="prioridade">Prioridade *</Label>
              <Select
                value={selectedPrioridade}
                onValueChange={(value) => setValue('prioridade', value)}
              >
                <SelectTrigger className={errors.prioridade ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Selecione a prioridade" />
                </SelectTrigger>
                <SelectContent>
                  {prioridades.map((prioridade) => (
                    <SelectItem key={prioridade} value={prioridade}>
                      {prioridade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.prioridade && (
                <p className="text-sm text-destructive mt-1">{errors.prioridade.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button 
              type="submit"
            >
              Criar Chamado
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
