import { getApiBaseUrl } from '../constants';

/**
 * Verifica la conectividad con el servidor backend
 * 
 * @returns true si hay conexión, false si no
 */
export const checkBackendConnectivity = async (): Promise<boolean> => {
  try {
    const API_URL = await getApiBaseUrl();
    
    // Timeout de 5 segundos
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(`${API_URL}/health`, {
      method: 'GET',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      console.log('✅ Conectividad con backend verificada');
      return true;
    }
    
    console.warn('⚠️ Backend respondió pero con error:', response.status);
    return false;
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.error('❌ Timeout al verificar conectividad');
    } else {
      console.error('❌ Error verificando conectividad:', error.message);
    }
    return false;
  }
};

/**
 * Verifica si el navegador tiene conexión a internet
 * 
 * @returns true si hay conexión según el navegador
 */
export const checkNetworkStatus = (): boolean => {
  return navigator.onLine;
};

/**
 * Espera a que haya conexión a internet
 * 
 * @param timeout Tiempo máximo de espera en ms (default: 10000)
 * @returns Promise que resuelve cuando hay conexión o rechaza si timeout
 */
export const waitForConnection = (timeout: number = 10000): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (navigator.onLine) {
      resolve();
      return;
    }

    const timeoutId = setTimeout(() => {
      window.removeEventListener('online', onlineHandler);
      reject(new Error('Timeout esperando conexión'));
    }, timeout);

    const onlineHandler = () => {
      clearTimeout(timeoutId);
      window.removeEventListener('online', onlineHandler);
      resolve();
    };

    window.addEventListener('online', onlineHandler);
  });
};
