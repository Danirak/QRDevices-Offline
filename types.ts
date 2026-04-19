export interface User {
  id: string;
  name: string;
  email: string;
  token: string;
  role?: 'admin' | 'user'; // Rol del usuario
}

export interface Device {
  cloudId: string;
  name: string;
  sector: string | null;
  latitude: number | null;
  longitude: number | null;
  enabled?: boolean;
  lastUpdated?: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export enum AuthStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  AUTHENTICATED = 'AUTHENTICATED',
  ERROR = 'ERROR'
}

export interface ApiError {
  message: string;
  code?: number;
}

// ================================================================================
// TIPOS PARA SISTEMA OFFLINE/ONLINE
// ================================================================================

/**
 * Estado de un dispositivo escaneado offline
 */
export type LocalDeviceStatus = 'pending' | 'approved' | 'removed';

/**
 * Dispositivo escaneado offline que se almacena localmente
 * hasta que se procese con el backend
 */
export interface LocalDevice {
  /** UUID generado localmente para identificar el item */
  id: string;
  
  /** Valor leído del código QR */
  cloudId: string;
  
  /** Latitud GPS capturada al momento del escaneo */
  latitude: number;
  
  /** Longitud GPS capturada al momento del escaneo */
  longitude: number;
  
  /** Timestamp ISO 8601 del momento del escaneo */
  scannedAt: string;
  
  /** Estado del dispositivo en el flujo de procesamiento */
  status: LocalDeviceStatus;
  
  /** Nombre del dispositivo si se obtuvo del backend (opcional) */
  deviceName?: string;
  
  /** Notas adicionales (para futuras extensiones) */
  notes?: string;
}

/**
 * Resultado del procesamiento de un dispositivo en batch
 */
export interface ProcessResult {
  /** ID del dispositivo procesado */
  cloudId: string;
  
  /** Indica si el procesamiento fue exitoso */
  success: boolean;
  
  /** Mensaje de error si falló */
  error?: string;
  
  /** Mensaje informativo adicional */
  message?: string;
}