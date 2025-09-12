// Tipos de usuário
export interface Usuario {
  id_usuario: number;
  nome: string;
  email: string;
  tipo_usuario: 'admin' | 'solicitante';
  departamento: string;
  data_cadastro: string;
  updated_at?: string;
}

// Tipos de autenticação
export interface LoginData {
  email: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  usuario: Usuario;
}

// Resposta da API 
export interface ApiLoginResponse {
  success: boolean;
  message: string;
  data: {
    user: Usuario;
    token: string;
  };
}

// Tipos de chamado
export interface Chamado {
  id_chamado: number;
  titulo: string;
  descricao: string;
  categoria: string;
  prioridade: string;
  status: string;
  solucao?: string;
  id_usuario_solicitante: number;
  usuario_solicitante: {
    nome: string;
    email: string;
    id_usuario: number;
    departamento: string;
  };
  data_abertura: string;
  data_fechamento?: string;
  updated_at?: string;
}

export interface CreateChamadoData {
  titulo: string;
  descricao: string;
  categoria: string;
  prioridade?: string; // Opcional, padrão: "Média"
}

export interface UpdateStatusData {
  status: 'Aberto' | 'Em andamento' | 'Concluído' | 'Em atraso';
  solucao?: string; // Solução quando status for 'Concluído'
}

// Tipos de usuário para criação/edição
export interface CreateUserData {
  nome: string;
  email: string;
  senha: string;
  departamento: string;
  tipo_usuario: 'solicitante'; // Apenas usuários comuns
}

export interface UpdateUserData {
  nome?: string;
  email?: string;
  senha?: string;
  departamento?: string;
}

// Configurações do sistema
export interface SystemConfig {
  CATEGORIAS_CHAMADOS: string[];
  SETORES: string[];
  STATUS_CHAMADOS: string[];
  PRIORIDADES: string[];
  TIPOS_USUARIO: string[];
}

// Tipos de erro da API
export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}
