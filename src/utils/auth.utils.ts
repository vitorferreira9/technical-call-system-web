export const authUtils = {
  // Verificar se estamos no lado do cliente
  isClient(): boolean {
    return typeof window !== 'undefined';
  },

  // Salvar apenas o token no localStorage
  saveToken(token: string): void {
    if (this.isClient()) {
      localStorage.setItem('token', token);
    }
  },

  // Obter token do localStorage
  getToken(): string | null {
    if (this.isClient()) {
      return localStorage.getItem('token');
    }
    return null;
  },

  // Verificar se usuário está logado
  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  // Fazer logout
  logout(): void {
    if (this.isClient()) {
      localStorage.removeItem('token');
    }
  },
};
