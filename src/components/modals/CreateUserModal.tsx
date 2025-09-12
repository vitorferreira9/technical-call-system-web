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
import { Label } from '../ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { Plus, Loader2 } from 'lucide-react';
import { userService } from '../../services/user.service';
import { configService } from '../../services/config.service';
import { errorUtils } from '../../utils/error.utils';
import { CreateUserData } from '../../types';

const createUserSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  departamento: z.string().min(1, 'Departamento é obrigatório'),
});

type CreateUserForm = z.infer<typeof createUserSchema>;

interface CreateUserModalProps {
  onUserCreated?: () => void;
  trigger?: React.ReactNode;
}

export function CreateUserModal({ onUserCreated, trigger }: CreateUserModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [setores, setSetores] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
  });

  const selectedDepartamento = watch('departamento');

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const setoresData = await configService.getSetores();
      setSetores(setoresData);
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    } finally {
      setLoadingConfig(false);
    }
  };

  const onSubmit = async (data: CreateUserForm) => {
    setLoading(true);
    try {
      const userData: CreateUserData = {
        ...data,
        tipo_usuario: 'solicitante' // Apenas usuários comuns
      };
      
      await userService.createUser(userData);
      toast.success('Usuário criado com sucesso!');
      reset();
      setOpen(false);
      onUserCreated?.();
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingConfig) {
    return (
      <Button disabled>
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
        Carregando...
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Novo Usuário
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Criar Novo Usuário</DialogTitle>
          <DialogDescription>
            Preencha as informações abaixo para criar um novo usuário comum no sistema.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome Completo *</Label>
            <Input
              id="nome"
              placeholder="Nome completo do usuário"
              {...register('nome')}
              className={errors.nome ? 'border-destructive' : ''}
            />
            {errors.nome && (
              <p className="text-sm text-destructive mt-1">{errors.nome.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              placeholder="email@empresa.com"
              {...register('email')}
              className={errors.email ? 'border-destructive' : ''}
            />
            {errors.email && (
              <p className="text-sm text-destructive mt-1">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="senha">Senha *</Label>
            <Input
              id="senha"
              type="password"
              placeholder="Mínimo 6 caracteres"
              {...register('senha')}
              className={errors.senha ? 'border-destructive' : ''}
            />
            {errors.senha && (
              <p className="text-sm text-destructive mt-1">{errors.senha.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="departamento">Departamento *</Label>
            <Select
              value={selectedDepartamento}
              onValueChange={(value) => setValue('departamento', value)}
            >
              <SelectTrigger className={errors.departamento ? 'border-destructive' : ''}>
                <SelectValue placeholder="Selecione o departamento" />
              </SelectTrigger>
              <SelectContent>
                {setores.map((setor) => (
                  <SelectItem key={setor} value={setor}>
                    {setor}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.departamento && (
              <p className="text-sm text-destructive mt-1">{errors.departamento.message}</p>
            )}
          </div>

          <div className="flex items-center gap-4 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Criando...
                </>
              ) : (
                'Criar Usuário'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
