// Utilitários para badges com tema

/**
 * Obtém a variante de badge para categorias - sempre retorna 'default' (cor azul padrão)
 */
export const getCategoryVariant = (categoria: string): 'default' | 'secondary' | 'success' | 'info' | 'warning' | 'destructive' | 'outline' => {
  return 'default';
};

/**
 * Obtém a variante de badge para status com cores consistentes
 */
export const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'outline' => {
  switch (status) {
    case 'Aberto':
      return 'default'; // Azul
    case 'Em andamento':
      return 'warning'; // Amarelo
    case 'Concluído':
      return 'success'; // Verde
    case 'Em atraso':
      return 'destructive'; // Vermelho
    default:
      return 'outline'; // Outline para casos desconhecidos
  }
};

/**
 * Obtém a variante de badge para prioridade com cores consistentes
 */
export const getPriorityVariant = (prioridade: string): 'default' | 'secondary' | 'destructive' | 'warning' | 'outline' => {
  switch (prioridade) {
    case 'Urgente':
      return 'destructive'; // Vermelho
    case 'Alta':
      return 'warning'; // Amarelo
    case 'Média':
      return 'default'; // Azul
    case 'Baixa':
      return 'secondary'; // Cinza
    default:
      return 'outline';
  }
};
