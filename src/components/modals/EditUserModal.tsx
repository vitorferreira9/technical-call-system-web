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
import { Edit, Loader2 } from 'lucide-react';
import { userService } from '../../services/user.service';
import { configService } from '../../services/config.service';
import { errorUtils } from '../../utils/error.utils';
import { Usuario, UpdateUserData } from '../../types';

const editUserSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  departamento: z.string().min(1, 'Departamento é obrigatório'),
  senha: z.string().optional(),
});

type EditUserForm = z.infer<typeof editUserSchema>;

interface EditUserModalProps {
  user: Usuario;
  onUserUpdated?: () => void;
  trigger?: React.ReactNode;
}

export function EditUserModal({ user, onUserUpdated, trigger }: EditUserModalProps) {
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
  } = useForm<EditUserForm>({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      nome: user.nome,
      email: user.email,
      departamento: user.departamento,
      senha: '',
    }
  });

  const selectedDepartamento = watch('departamento');

  useEffect(() => {
    loadConfig();
  }, []);

  useEffect(() => {
    if (open) {
      // Reset form when modal opens
      reset({
        nome: user.nome,
        email: user.email,
        departamento: user.departamento,
        senha: '',
      });
    }
  }, [open, user, reset]);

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

  const onSubmit = async (data: EditUserForm) => {
    setLoading(true);
    try {
      const updateData: UpdateUserData = {
        nome: data.nome,
        email: data.email,
        departamento: data.departamento,
      };

      // Só inclui senha se foi fornecida
      if (data.senha && data.senha.trim() !== '') {
        updateData.senha = data.senha;
      }
      
      await userService.updateUser(user.id, updateData);
      toast.success('Usuário atualizado com sucesso!');
      setOpen(false);
      onUserUpdated?.();
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingConfig) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Editar Usuário</DialogTitle>
          <DialogDescription>
            Atualize as informações do usuário. Deixe a senha em branco para mantê-la inalterada.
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
            <Label htmlFor="senha">Nova Senha (opcional)</Label>
            <Input
              id="senha"
              type="password"
              placeholder="Deixe em branco para manter a atual"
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
                  Salvando...
                </>
              ) : (
                'Salvar Alterações'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
