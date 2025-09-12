interface ErrorResponse {
  response?: {
    data?: {
      message?: string;
      error?: string;
    };
    status?: number;
  };
  message?: string;
  code?: string;
}

export const errorUtils = {
  // Extrair mensagem de erro da resposta da API
  getErrorMessage(error: ErrorResponse): string {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    
    if (error.response?.data?.error) {
      return error.response.data.error;
    }

    if (error.message) {
      return error.message;
    }

    return 'Erro inesperado. Tente novamente.';
  },

  // Verificar se é erro de rede
  isNetworkError(error: ErrorResponse): boolean {
    return !error.response && error.code === 'NETWORK_ERROR';
  },

  // Verificar se é erro de autorização
  isAuthError(error: ErrorResponse): boolean {
    return error.response?.status === 401;
  },

  // Verificar se é erro de permissão
  isPermissionError(error: ErrorResponse): boolean {
    return error.response?.status === 403;
  },
};
