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
import { ArrowUpDown, ChevronDown, MoreHorizontal, Eye, Trash2, CheckCircle, Edit, Building } from 'lucide-react';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Badge } from '../ui/badge';
import { Combobox, ComboboxOption } from '../ui/combobox';
import { Chamado, Usuario } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { ChamadoContextMenu } from '../context-menus/ChamadoContextMenu';
import { SolutionModal } from '../modals/SolutionModal';
import { ConfirmDialog } from '../modals/ConfirmDialog';
import { configService } from '../../services/config.service';
import { userService } from '../../services/user.service';
import { getCategoryVariant, getStatusVariant, getPriorityVariant } from '../../utils/badge.utils';
import { DatePicker } from '../ui/date-picker';
import Link from 'next/link';
import { EditChamadoModal } from '../modals/EditChamadoModal';
import { useLoading } from '../ui/global-loading';

// Funções de badge movidas para badge.utils.ts para uso consistente em toda a aplicação

interface ChamadosDataTableProps {
  data: Chamado[];
  onUpdateStatus: (id: number, status: string) => void;
  onDelete: (id: number) => void;
  onBulkDelete: (ids: number[]) => void;
  onBulkUpdateStatus: (ids: number[], status: string) => void;
}

export function ChamadosDataTable({
  data,
  onUpdateStatus,
  onDelete,
  onBulkDelete,
  onBulkUpdateStatus,
}: ChamadosDataTableProps) {
  const { user } = useAuth();
  const { setLoading } = useLoading();
  const isAdmin = user?.tipo_usuario === 'admin';
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  // Estados para configurações
  const [categorias, setCategorias] = React.useState<ComboboxOption[]>([]);
  const [prioridades, setPrioridades] = React.useState<ComboboxOption[]>([]);
  const [statusOptions, setStatusOptions] = React.useState<ComboboxOption[]>([]);
  const [usuarios, setUsuarios] = React.useState<ComboboxOption[]>([]);
  const [departamentos, setDepartamentos] = React.useState<ComboboxOption[]>([]);
  const [dateFilter, setDateFilter] = React.useState<Date | undefined>(undefined);
  const isLoadingConfigsRef = React.useRef(false);

  // Carregar configurações
  React.useEffect(() => {
    const loadConfigurations = async () => {
      if (isLoadingConfigsRef.current) return; // Previne múltiplas chamadas
      
      isLoadingConfigsRef.current = true;
      setLoading(true);
      try {
        let categoriasData: string[] = [];
        let prioridadesData: string[] = [];
        let statusData: string[] = [];
        let usuariosData: Usuario[] = [];
        let departamentosData: string[] = [];

        try {
          categoriasData = await configService.getCategorias();
        } catch (error) {
          console.warn('Erro ao carregar categorias:', error);
          categoriasData = [];
        }

        try {
          prioridadesData = await configService.getPrioridades();
        } catch (error) {
          console.warn('Erro ao carregar prioridades:', error);
          prioridadesData = [];
        }

        try {
          statusData = await configService.getStatus();
        } catch (error) {
          console.warn('Erro ao carregar status:', error);
          statusData = ['Aberto', 'Em andamento', 'Concluído', 'Em atraso'];
        }

        if (isAdmin) {
        try {
          usuariosData = await userService.getUsers();
        } catch (error) {
          console.warn('Erro ao carregar usuários:', error);
          usuariosData = [];
        }

        try {
          departamentosData = await configService.getSetores();
        } catch (error) {
          console.warn('Erro ao carregar departamentos:', error);
          departamentosData = [];
        }
        }

        setCategorias([
          { value: '', label: 'Todas as categorias' },
          ...categoriasData.map(cat => ({ value: cat, label: cat }))
        ]);

        setPrioridades([
          { value: '', label: 'Todas as prioridades' },
          ...prioridadesData.map(pri => ({ value: pri, label: pri }))
        ]);

        setStatusOptions([
          { value: '', label: 'Todos os status' },
          ...statusData.map(status => ({ value: status, label: status }))
        ]);

        if (isAdmin && usuariosData.length > 0) {
          setUsuarios([
            { value: '', label: 'Todos os solicitantes' },
            ...usuariosData.map(usuario => ({
              value: usuario.nome,
              label: `${usuario.nome} (${usuario.departamento})`
            }))
          ]);
        } else {
          setUsuarios([
            { value: '', label: 'Todos os solicitantes' }
          ]);
        }

        if (isAdmin && departamentosData.length > 0) {
          setDepartamentos([
            { value: '', label: 'Todos os departamentos' },
            ...departamentosData.map(dep => ({ value: dep, label: dep }))
          ]);
        } else {
          setDepartamentos([
            { value: '', label: 'Todos os departamentos' }
          ]);
        }
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);
        // Fallback: usar dados hardcoded básicos
        setCategorias([{ value: '', label: 'Todas as categorias' }]);
        setPrioridades([{ value: '', label: 'Todas as prioridades' }]);
        setStatusOptions([
          { value: '', label: 'Todos os status' },
          { value: 'Aberto', label: 'Aberto' },
          { value: 'Em andamento', label: 'Em andamento' },
          { value: 'Concluído', label: 'Concluído' },
          { value: 'Em atraso', label: 'Em atraso' }
        ]);
        setUsuarios([{ value: '', label: 'Todos os solicitantes' }]);
        setDepartamentos([{ value: '', label: 'Todos os departamentos' }]);
      } finally {
        setLoading(false);
        isLoadingConfigsRef.current = false;
      }
    };

    loadConfigurations();
  }, [isAdmin, setLoading]);

  const columns: ColumnDef<Chamado>[] = [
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
      accessorKey: 'id_chamado',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="h-8 px-2"
          >
            ID
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => (
        <div className="flex items-center">
          <span className="font-mono text-sm bg-muted px-2 py-1 rounded">
            #{row.getValue('id_chamado')}
          </span>
        </div>
      ),
    },
    {
      id: 'solicitante',
      accessorFn: (row) => row.usuario_solicitante.nome,
      header: 'Solicitante',
      cell: ({ row }) => {
        const chamado = row.original;
        return (
          <div>
            <p className="font-medium">{chamado.usuario_solicitante.nome}</p>
            <p className="text-sm text-muted-foreground">
              {chamado.usuario_solicitante.email}
            </p>
          </div>
        );
      },
      filterFn: (row, id, value) => {
        if (!value) return true;
        return row.original.usuario_solicitante.nome.toLowerCase().includes(value.toLowerCase());
      },
    },
    {
      id: 'departamento_solicitante',
      accessorFn: (row) => row.usuario_solicitante.departamento,
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="h-8 px-2"
          >
            Departamento
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const departamento = row.original.usuario_solicitante.departamento;
        return (
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{departamento}</span>
          </div>
        );
      },
      filterFn: (row, id, value) => {
        if (!value) return true;
        return row.original.usuario_solicitante.departamento.toLowerCase().includes(value.toLowerCase());
      },
    },
    {
      accessorKey: 'titulo',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Título
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const chamado = row.original;
        return (
          <div>
            <p className="font-medium">{chamado.titulo}</p>
            <p className="text-sm text-muted-foreground line-clamp-1">
              {chamado.descricao}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: 'categoria',
      header: 'Categoria',
      cell: ({ row }) => {
        const categoria = row.getValue('categoria') as string;
        return (
          <Badge variant={getCategoryVariant()}>
            {categoria}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'prioridade',
      header: 'Prioridade',
      cell: ({ row }) => {
        const prioridade = row.getValue('prioridade') as string;
        return (
          <Badge variant={getPriorityVariant(prioridade)}>
            {prioridade}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        return (
          <Badge variant={getStatusVariant(status)}>
            {status}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'data_abertura',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Data Abertura
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        return new Date(row.getValue('data_abertura')).toLocaleDateString('pt-BR');
      },
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => {
        const chamado = row.original;

        return (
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
                <Link href={`/chamados/${chamado.id_chamado}`}>
                  <DropdownMenuItem>
                    <Eye className="mr-2 h-4 w-4" />
                    Visualizar
                  </DropdownMenuItem>
                </Link>
                {isAdmin && chamado.status !== 'Concluído' && (
                  <SolutionModal
                    chamadoId={chamado.id_chamado}
                    onSolutionSubmitted={() => window.location.reload()}
                    trigger={
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Concluir
                      </DropdownMenuItem>
                    }
                  />
                )}
                {isAdmin && (
                  <>
                    <EditChamadoModal
                      chamado={chamado}
                      onChamadoUpdated={() => window.location.reload()}
                      trigger={
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                      }
                    />
                    <ConfirmDialog
                      trigger={
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Excluir
                        </DropdownMenuItem>
                      }
                      title="Excluir Chamado"
                      description={`Tem certeza que deseja excluir o chamado "${chamado.titulo}"?`}
                      confirmText="Excluir"
                      variant="destructive"
                      onConfirm={() => onDelete(chamado.id_chamado)}
                    />
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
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
      sorting: [{ id: 'id_chamado', desc: true }], // Ordenação padrão: ID do maior pro menor
    },
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedIds = selectedRows.map(row => row.original.id_chamado);

  return (
    <div className="w-full space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <Combobox
            options={departamentos}
            value={(table.getColumn('departamento_solicitante')?.getFilterValue() as string) ?? ''}
            onValueChange={(value) => table.getColumn('departamento_solicitante')?.setFilterValue(value)}
            placeholder="Filtrar por departamento"
            searchPlaceholder="Pesquisar departamento..."
            className="h-8 w-[220px]"
          />
          <Combobox
            options={usuarios}
            value={(table.getColumn('solicitante')?.getFilterValue() as string) ?? ''}
            onValueChange={(value) => table.getColumn('solicitante')?.setFilterValue(value)}
            placeholder="Solicitante"
            searchPlaceholder="Pesquisar solicitante..."
            className="h-8 w-[180px]"
          />
          <Combobox
            options={categorias}
            value={(table.getColumn('categoria')?.getFilterValue() as string) ?? ''}
            onValueChange={(value) => table.getColumn('categoria')?.setFilterValue(value)}
            placeholder="Categoria"
            searchPlaceholder="Pesquisar categoria..."
            className="h-8 w-[150px]"
          />
          <Combobox
            options={prioridades}
            value={(table.getColumn('prioridade')?.getFilterValue() as string) ?? ''}
            onValueChange={(value) => table.getColumn('prioridade')?.setFilterValue(value)}
            placeholder="Prioridade"
            searchPlaceholder="Pesquisar prioridade..."
            className="h-8 w-[150px]"
          />
          <Combobox
            options={statusOptions}
            value={(table.getColumn('status')?.getFilterValue() as string) ?? ''}
            onValueChange={(value) => table.getColumn('status')?.setFilterValue(value)}
            placeholder="Status"
            searchPlaceholder="Pesquisar status..."
            className="h-8 w-[160px]"
          />
          <DatePicker
            date={dateFilter}
            onDateChange={(date) => {
              setDateFilter(date);
              if (date) {
                const dateString = date.toISOString().split('T')[0];
                table.getColumn('data_abertura')?.setFilterValue(dateString);
              } else {
                table.getColumn('data_abertura')?.setFilterValue('');
              }
            }}
            placeholder="Filtrar por data"
            className="h-8 w-[160px]"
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
                    {column.id === 'solicitante' ? 'Solicitante' : 
                     column.id === 'departamento_solicitante' ? 'Departamento' : 
                     column.id}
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
          {isAdmin && (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Alterar Status
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => onBulkUpdateStatus(selectedIds, 'Em andamento')}
                  >
                    Em andamento
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onBulkUpdateStatus(selectedIds, 'Em atraso')}
                  >
                    Em atraso
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onBulkUpdateStatus(selectedIds, 'Aberto')}
                  >
                    Reabrir
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <ConfirmDialog
                trigger={
                  <Button variant="destructive" size="sm">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Excluir Selecionados
                  </Button>
                }
                title="Excluir Chamados"
                description={`Tem certeza que deseja excluir ${selectedRows.length} chamado(s) selecionado(s)?`}
                confirmText="Excluir"
                variant="destructive"
                onConfirm={() => {
                  onBulkDelete(selectedIds);
                  setRowSelection({});
                }}
              />
            </>
          )}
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
                <ChamadoContextMenu
                  key={row.id}
                  chamado={row.original}
                  onView={() => window.open(`/chamados/${row.original.id_chamado}`, '_blank')}
                  onUpdateStatus={(status) => onUpdateStatus(row.original.id_chamado, status)}
                  onDelete={() => onDelete(row.original.id_chamado)}
                  onChamadoUpdated={() => window.location.reload()}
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
                </ChamadoContextMenu>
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
