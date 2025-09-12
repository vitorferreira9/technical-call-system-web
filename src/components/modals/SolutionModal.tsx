'use client';

import { useState } from 'react';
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
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { CheckCircle, Loader2 } from 'lucide-react';
import { chamadoService } from '../../services/chamado.service';
import { errorUtils } from '../../utils/error.utils';
import { UpdateStatusData } from '../../types';

const solutionSchema = z.object({
  solucao: z.string().min(10, 'Solução deve ter pelo menos 10 caracteres'),
});

type SolutionForm = z.infer<typeof solutionSchema>;

interface SolutionModalProps {
  chamadoId: number;
  onSolutionSubmitted?: () => void;
  trigger?: React.ReactNode;
}

export function SolutionModal({ chamadoId, onSolutionSubmitted, trigger }: SolutionModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<SolutionForm>({
    resolver: zodResolver(solutionSchema),
  });

  const onSubmit = async (data: SolutionForm) => {
    setLoading(true);
    try {
      const updateData: UpdateStatusData = {
        status: 'Concluído',
        solucao: data.solucao
      };
      
      await chamadoService.updateStatus(chamadoId, updateData);
      toast.success('Chamado concluído com sucesso!');
      reset();
      setOpen(false);
      onSolutionSubmitted?.();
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
          <Button variant="outline" size="sm" className="text-green-600 hover:text-green-700">
            <CheckCircle className="h-4 w-4 mr-2" />
            Concluir
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Concluir Chamado</DialogTitle>
          <DialogDescription>
            Descreva a solução aplicada para resolver este chamado. Esta informação será registrada no histórico.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="solucao">Solução Aplicada *</Label>
            <Textarea
              id="solucao"
              placeholder="Descreva detalhadamente como o problema foi resolvido..."
              className={`min-h-32 ${errors.solucao ? 'border-destructive' : ''}`}
              {...register('solucao')}
            />
            {errors.solucao && (
              <p className="text-sm text-destructive mt-1">{errors.solucao.message}</p>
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
                  Concluindo...
                </>
              ) : (
                'Concluir Chamado'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
