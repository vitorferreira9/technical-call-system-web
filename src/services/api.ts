import axios from 'axios';

// Criar instância do axios
const api = axios.create({
  baseURL: process.env.NODE_ENV === 'development'
    ? 'http://localhost:5000/api' :
    process.env.NEXT_PUBLIC_API_URL,
  timeout: 30000, // Aumentado para 30 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token em todas as requisições
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para tratar respostas e erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log do erro para debug
    if (process.env.NODE_ENV === 'development') {
      console.warn('API Error:', {
        message: error.message,
        status: error.response?.status,
        url: error.config?.url,
        method: error.config?.method
      });
    }

    if (error.response?.status === 401) {
      // Token inválido ou expirado
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    
    // Para timeouts, adicionar uma mensagem mais amigável
    if (error.code === 'ECONNABORTED') {
      error.message = 'Tempo limite excedido. Verifique sua conexão ou tente novamente.';
    }
    
    return Promise.reject(error);
  }
);

export default api;
