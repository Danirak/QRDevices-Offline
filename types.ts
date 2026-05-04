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

// ================================================================================
// TIPOS PARA SISTEMA DE SINCRONIZACIÓN
// ================================================================================

/**
 * Estado de sincronización del sistema
 */
export type SyncStatus = 
  | 'idle'        // Sin actividad
  | 'syncing'     // Sincronizando actualmente
  | 'synced'      // Sincronización completada exitosamente
  | 'error'       // Error en sincronización
  | 'pending';    // Hay dispositivos pendientes por sincronizar

/**
 * Estado de un item en la cola de sincronización
 */
export type SyncQueueItemStatus = 
  | 'pending'     // Esperando sincronización
  | 'syncing'     // Sincronizando actualmente
  | 'completed'   // Sincronizado exitosamente
  | 'failed'      // Falló la sincronización
  | 'retrying';   // Reintentando sincronización

/**
 * Item en la cola de sincronización
 */
export interface SyncQueueItem {
  /** ID único del item en la cola */
  id: string;
  
  /** Dispositivo local a sincronizar */
  device: LocalDevice;
  
  /** Estado actual del item */
  status: SyncQueueItemStatus;
  
  /** Número de intentos realizados */
  attempts: number;
  
  /** Timestamp del último intento */
  lastAttempt?: string;
  
  /** Mensaje de error si falló */
  error?: string;
  
  /** Timestamp de cuando se agregó a la cola */
  addedAt: string;
}

/**
 * Resultado de un intento de sincronización
 */
export interface SyncResult {
  /** Indica si fue exitoso */
  success: boolean;
  
  /** Número de dispositivos sincronizados exitosamente */
  syncedCount: number;
  
  /** Número de dispositivos que fallaron */
  failedCount: number;
  
  /** Detalles de items que fallaron */
  errors?: Array<{
    cloudId: string;
    error: string;
  }>;
  
  /** Timestamp de la sincronización */
  timestamp: string;
}

/**
 * Historial de sincronización
 */
export interface SyncHistoryEntry {
  /** ID único del registro */
  id: string;
  
  /** Resultado de la sincronización */
  result: SyncResult;
  
  /** Tipo de sincronización */
  type: 'manual' | 'automatic';
  
  /** Timestamp */
  timestamp: string;
}