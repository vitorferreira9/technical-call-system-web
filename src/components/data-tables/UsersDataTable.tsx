'use client';

import * as React from 'react';
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ArrowUpDown, ChevronDown, MoreHorizontal, Edit, Trash2, Mail, User, Building } from 'lucide-react';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Input } from '../ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Badge } from '../ui/badge';
import { Usuario } from '../../types';
import { UserContextMenu } from '../context-menus/UserContextMenu';
import { EditUserModal } from '../modals/EditUserModal';
import { ConfirmDialog } from '../modals/ConfirmDialog';
import { Combobox, ComboboxOption } from '../ui/combobox';
import { configService } from '../../services/config.service';
import { toast } from 'sonner';

interface UsersDataTableProps {
  data: Usuario[];
  onRefresh: () => void;
  onDelete: (id: number) => void;
  onBulkDelete: (ids: number[]) => void;
}

export function UsersDataTable({
  data,
  onRefresh,
  onDelete,
  onBulkDelete,
}: UsersDataTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  // Estados para configurações
  const [departamentos, setDepartamentos] = React.useState<ComboboxOption[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Carregar configurações
  React.useEffect(() => {
    const loadConfigurations = async () => {
      try {
        const setoresData = await configService.getSetores();
        setDepartamentos([
          { value: '', label: 'Todos os departamentos' },
          ...setoresData.map(setor => ({ value: setor, label: setor }))
        ]);
      } catch (error) {
        console.warn('Erro ao carregar configurações:', error);
        // Fallback: extrair departamentos únicos dos dados de usuários
        const uniqueDepartments = Array.from(
          new Set(data.map(user => user.departamento).filter(Boolean))
        );
        setDepartamentos([
          { value: '', label: 'Todos os departamentos' },
          ...uniqueDepartments.map(dept => ({ value: dept, label: dept }))
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadConfigurations();
  }, [data]);

  const columns: ColumnDef<Usuario>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Selecionar todos"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Selecionar linha"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'nome',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Usuário
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center">
              <User className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <p className="font-medium">{user.nome} <span className="text-muted-foreground">#{user.id_usuario}</span></p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'email',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Email
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const email = row.getValue('email') as string;
        return (
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span className="lowercase">{email}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'departamento',
      header: 'Departamento',
      cell: ({ row }) => {
        const departamento = row.getValue('departamento') as string;
        return (
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-muted-foreground" />
            {departamento}
          </div>
        );
      },
    },
    {
      accessorKey: 'tipo_usuario',
      header: 'Cargo',
      cell: () => {
        return (
          <Badge variant="secondary">
            Usuário Comum
          </Badge>
        );
      },
    },
    {
      accessorKey: 'data_cadastro',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Criado em
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const data = row.getValue('data_cadastro') as string;
        return data ? new Date(data).toLocaleDateString('pt-BR') : 'N/A';
      },
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => {
        const user = row.original;

        return (
          <UserContextMenu
            user={user}
            onView={() => toast.info('Visualizar perfil em desenvolvimento')}
            onEdit={() => {}} // Será implementado via EditUserModal diretamente
            onDelete={() => onDelete(user.id_usuario)}
            onSendEmail={() => window.open(`mailto:${user.email}`, '_blank')}
          >
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Abrir menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Ações</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => window.open(`mailto:${user.email}`, '_blank')}>
                    <Mail className="mr-2 h-4 w-4" />
                    Enviar Email
                  </DropdownMenuItem>
                  <EditUserModal
                    user={user}
                    onUserUpdated={onRefresh}
                    trigger={
                      <DropdownMenuItem>
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                    }
                  />
                  <DropdownMenuSeparator />
                  <ConfirmDialog
                    trigger={
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Excluir
                      </DropdownMenuItem>
                    }
                    title="Excluir Usuário"
                    description={`Tem certeza que deseja excluir o usuário "${user.nome}"?`}
                    confirmText="Excluir"
                    variant="destructive"
                      onConfirm={() => onDelete(user.id_usuario)}
                  />
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </UserContextMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
    initialState: {
      sorting: [{ id: 'id_usuario', desc: true }], // Ordenação padrão: ID do maior pro menor
    },
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedIds = selectedRows.map(row => row.original.id_usuario);

  return (
    <div className="w-full space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <Input
            placeholder="Filtrar por nome..."
            value={(table.getColumn('nome')?.getFilterValue() as string) ?? ''}
            onChange={(event) =>
              table.getColumn('nome')?.setFilterValue(event.target.value)
            }
            className="h-8 w-[150px] lg:w-[250px]"
          />
          <Input
            placeholder="Filtrar por email..."
            value={(table.getColumn('email')?.getFilterValue() as string) ?? ''}
            onChange={(event) =>
              table.getColumn('email')?.setFilterValue(event.target.value)
            }
            className="h-8 w-[150px] lg:w-[200px]"
          />
          <Combobox
            options={departamentos}
            value={(table.getColumn('departamento')?.getFilterValue() as string) ?? ''}
            onValueChange={(value) => table.getColumn('departamento')?.setFilterValue(value)}
            placeholder="Departamento"
            searchPlaceholder="Pesquisar departamento..."
            className="h-8 w-[200px]"
            disabled={loading}
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              Colunas <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter(column => column.getCanHide())
              .map(column => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={value => column.toggleVisibility(!!value)}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Bulk Actions */}
      {selectedRows.length > 0 && (
        <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
          <span className="text-sm font-medium">
            {selectedRows.length} item(ns) selecionado(s)
          </span>
          <ConfirmDialog
            trigger={
              <Button variant="destructive" size="sm">
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir Selecionados
              </Button>
            }
            title="Excluir Usuários"
            description={`Tem certeza que deseja excluir ${selectedRows.length} usuário(s) selecionado(s)?`}
            confirmText="Excluir"
            variant="destructive"
            onConfirm={() => {
              onBulkDelete(selectedIds);
              setRowSelection({});
            }}
          />
        </div>
      )}

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => (
                <UserContextMenu
                  key={row.id}
                  user={row.original}
                  onView={() => toast.info('Visualizar perfil em desenvolvimento')}
                  onEdit={() => {}} // Será implementado via EditUserModal diretamente
                        onDelete={() => onDelete(row.original.id_usuario)}
                  onSendEmail={() => window.open(`mailto:${row.original.email}`, '_blank')}
                >
                  <TableRow
                    data-state={row.getIsSelected() && 'selected'}
                    className="hover:bg-muted/50 cursor-pointer"
                  >
                    {row.getVisibleCells().map(cell => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                </UserContextMenu>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  Nenhum resultado encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} de{' '}
          {table.getFilteredRowModel().rows.length} linha(s) selecionada(s).
        </div>
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium">
            Página {table.getState().pagination.pageIndex + 1} de{' '}
            {table.getPageCount()}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Próximo
          </Button>
        </div>
      </div>
    </div>
  );
}
