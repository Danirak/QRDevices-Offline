import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

// IP por defecto (fallback)
const DEFAULT_NETWORK_IP = '10.216.116.58';

// Detectar si está corriendo en una app nativa
const isNative = Capacitor.isNativePlatform();

// Función para obtener la URL base de la API
export const getApiBaseUrl = async (): Promise<string> => {
  if (!isNative) {
    return "http://localhost:3000/api";
  }
  
  // Intentar obtener la IP guardada en las preferencias
  const { value } = await Preferences.get({ key: 'server_ip' });
  const serverIP = value || DEFAULT_NETWORK_IP;
  
  console.log('🔧 [Config] Server IP:', serverIP);
  return `http://${serverIP}:3000/api`;
};

// Función para actualizar la IP del servidor
export const setServerIP = async (ip: string): Promise<void> => {
  await Preferences.set({ key: 'server_ip', value: ip });
  console.log('✅ [Config] Server IP actualizada a:', ip);
};

// Función para obtener la IP actual
export const getServerIP = async (): Promise<string> => {
  const { value } = await Preferences.get({ key: 'server_ip' });
  return value || DEFAULT_NETWORK_IP;
};

// Log para debugging
console.log('🔧 [Config] Platform:', Capacitor.getPlatform());
console.log('🔧 [Config] Is Native:', isNative);

// Configuración inicial (síncrona para compatibilidad)
export const APP_CONFIG = {
  API_BASE_URL: isNative 
    ? `http://${DEFAULT_NETWORK_IP}:3000/api`  // Valor por defecto, se actualiza dinámicamente
    : "http://localhost:3000/api",
  OIDC_ISSUER: "https://auth.sqm-mock.com",
  OIDC_CLIENT_ID: "sqm-qr-app-web",
};

export const MOCK_DEVICES: Record<string, any> = {
  "node-pressure-012": {
    id_nube: "node-pressure-012",
    nombre: "PRESSURE-12",
    sector: "PAMPA HERMOSA",
    latitud: -20.736777,
    longitud: -69.777990,
  },
  "node-sensor-099": {
    id_nube: "node-sensor-099",
    nombre: "SENSOR-X-99",
    sector: null, // Test N/A
    latitud: null, // Test N/A
    longitud: null, // Test N/A
  }
};

export const MOCK_USER = {
  id: "u-admin",
  name: "Admin SQM",
  email: "admin@sqm.com",
  token: "mock-jwt-token-admin-secure"
};
