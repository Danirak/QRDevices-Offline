import { User } from '../types';
import { getApiBaseUrl } from '../constants';

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    const API_URL = await getApiBaseUrl();
    console.log('🔹 [AuthService] Iniciando login...');
    console.log('🔹 [AuthService] Email:', email);
    console.log('🔹 [AuthService] URL:', `${API_URL}/auth/login`);
    
    try {
      console.log('🔹 [AuthService] Enviando fetch...');
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      console.log('🔹 [AuthService] Response recibido:', response.status, response.ok);

      if (!response.ok) {
        const error = await response.json();
        console.log('❌ [AuthService] Error en response:', error);
        throw new Error(error.error || 'Credenciales inválidas');
      }

      const data = await response.json();
      console.log('✅ [AuthService] Login exitoso:', data);
      localStorage.setItem('authToken', data.token);
      
      return {
        id: data.user.id.toString(),
        email: data.user.email,
        name: data.user.name,
        token: data.token,
        role: data.user.role
      };
    } catch (error) {
      console.error('❌ [AuthService] Error en login:', error);
      throw error;
    }
  },

  loginSSO: async (): Promise<User> => {
    // Placeholder for OIDC/OAuth2 flow
    throw new Error("SSO no implementado aún");
  },

  logout: async (): Promise<void> => {
    localStorage.removeItem('authToken');
  }
};