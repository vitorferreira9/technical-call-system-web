'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { ProtectedRoute } from '../../components/layout/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { userService } from '../../services/user.service';
import { errorUtils } from '../../utils/error.utils';
import { Usuario } from '../../types';
import { useLoading } from '../../components/ui/global-loading';
import { CreateUserModal } from '../../components/modals/CreateUserModal';
import { UsersDataTable } from '../../components/data-tables/UsersDataTable';

export default function UsuariosPage() {
  const [users, setUsers] = useState<Usuario[]>([]);
  const { setLoading } = useLoading();

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await userService.getUsers();
      // Filtrar apenas usuários comuns (não administradores)
      const commonUsers = Array.isArray(data) ? data.filter(user => user.tipo_usuario === 'solicitante') : [];
      setUsers(commonUsers);
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleDeleteUser = async (id_usuario: number) => {
    try {
      await userService.deleteUser(id_usuario);
      toast.success('Usuário excluído com sucesso!');
      await loadUsers();
    } catch (error) {
      const message = errorUtils.getErrorMessage(error as Error);
      toast.error(message);
    }
  };

  const handleBulkDeleteUsers = async (ids: number[]) => {
    try {
      await Promise.all(ids.map(id => userService.deleteUser(id)));
      toast.success(`${ids.length} usuário(s) excluído(s) com sucesso!`);
      await loadUsers();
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
              Gerenciamento de Usuários
            </h1>
            <p className="text-muted-foreground">
              Gerencie os usuários comuns do sistema
            </p>
          </div>
          <CreateUserModal onUserCreated={loadUsers} />
        </div>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Usuários ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
              <UsersDataTable
                data={users}
                onRefresh={loadUsers}
                onDelete={handleDeleteUser}
                onBulkDelete={handleBulkDeleteUsers}
              />
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
