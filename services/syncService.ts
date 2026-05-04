import { Preferences } from '@capacitor/preferences';
import { apiService } from './apiService';
import { localStorageService } from './localStorageService';
import { 
  LocalDevice, 
  SyncQueueItem, 
  SyncQueueItemStatus, 
  SyncResult,
  SyncHistoryEntry 
} from '../types';

/**
 * Clave para almacenar la cola de sincronización
 */
const SYNC_QUEUE_KEY = 'sync_queue';

/**
 * Clave para almacenar el historial de sincronización
 */
const SYNC_HISTORY_KEY = 'sync_history';

/**
 * Configuración de reintentos
 */
const RETRY_CONFIG = {
  delays: [1000, 3000, 10000, 30000], // ms - tiempos de espera entre reintentos
  maxRetries: 4
};

/**
 * Genera un UUID v4 compatible con todos los navegadores
 */
const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

/**
 * Servicio de sincronización de dispositivos offline → online
 * 
 * Gestiona una cola de sincronización con reintentos automáticos,
 * persistencia del estado y manejo robusto de errores.
 */
export const syncService = {
  /**
   * Obtiene la cola de sincronización actual
   */
  getQueue: async (): Promise<SyncQueueItem[]> => {
    try {
      const { value } = await Preferences.get({ key: SYNC_QUEUE_KEY });
      if (!value) {
        return [];
      }
      return JSON.parse(value) as SyncQueueItem[];
    } catch (error) {
      console.error('❌ [SyncService] Error al obtener cola:', error);
      return [];
    }
  },

  /**
   * Guarda la cola de sincronización
   */
  saveQueue: async (queue: SyncQueueItem[]): Promise<void> => {
    try {
      await Preferences.set({ 
        key: SYNC_QUEUE_KEY, 
        value: JSON.stringify(queue) 
      });
      console.log(`✅ [SyncService] Cola guardada: ${queue.length} items`);
    } catch (error) {
      console.error('❌ [SyncService] Error al guardar cola:', error);
      throw new Error('No se pudo guardar la cola de sincronización');
    }
  },

  /**
   * Agrega dispositivos a la cola de sincronización
   * @param devices Dispositivos locales a agregar
   */
  addToQueue: async (devices: LocalDevice[]): Promise<void> => {
    try {
      const queue = await syncService.getQueue();
      const timestamp = new Date().toISOString();
      
      // Crear items de cola para cada dispositivo
      const newItems: SyncQueueItem[] = devices.map(device => ({
        id: generateUUID(),
        device,
        status: 'pending' as SyncQueueItemStatus,
        attempts: 0,
        addedAt: timestamp
      }));
      
      // Evitar duplicados por cloudId
      const existingCloudIds = new Set(queue.map(item => item.device.cloudId));
      const uniqueItems = newItems.filter(
        item => !existingCloudIds.has(item.device.cloudId)
      );
      
      const updatedQueue = [...queue, ...uniqueItems];
      await syncService.saveQueue(updatedQueue);
      
      console.log(`✅ [SyncService] ${uniqueItems.length} dispositivos agregados a cola`);
    } catch (error) {
      console.error('❌ [SyncService] Error al agregar a cola:', error);
      throw error;
    }
  },

  /**
   * Sincroniza todos los dispositivos pendientes en la cola
   * @param token Token JWT para autenticación
   * @param onProgress Callback para reportar progreso
   * @returns Resultado de la sincronización
   */
  syncAll: async (
    token: string, 
    onProgress?: (current: number, total: number) => void
  ): Promise<SyncResult> => {
    const queue = await syncService.getQueue();
    const pendingItems = queue.filter(
      item => item.status === 'pending' || item.status === 'failed'
    );

    if (pendingItems.length === 0) {
      console.log('✅ [SyncService] No hay dispositivos pendientes');
      return {
        success: true,
        syncedCount: 0,
        failedCount: 0,
        timestamp: new Date().toISOString()
      };
    }

    console.log(`🔄 [SyncService] Sincronizando ${pendingItems.length} dispositivos...`);

    let syncedCount = 0;
    let failedCount = 0;
    const errors: Array<{ cloudId: string; error: string }> = [];

    // Procesar cada item
    for (let i = 0; i < pendingItems.length; i++) {
      const item = pendingItems[i];
      
      // Reportar progreso
      if (onProgress) {
        onProgress(i + 1, pendingItems.length);
      }

      try {
        // Marcar como 'syncing'
        await syncService.updateItemStatus(item.id, 'syncing');

        // Intentar sincronizar
        await apiService.updateDeviceLocation(
          item.device.cloudId,
          {
            latitude: item.device.latitude,
            longitude: item.device.longitude
          },
          token
        );

        // Éxito: marcar como completado
        await syncService.updateItemStatus(item.id, 'completed');
        
        // Actualizar estado en localStorage local
        await localStorageService.updateStatus(item.device.id, 'approved');
        
        syncedCount++;
        console.log(`✅ [SyncService] Sincronizado: ${item.device.cloudId}`);

      } catch (error: any) {
        console.error(`❌ [SyncService] Error sincronizando ${item.device.cloudId}:`, error);
        
        // Incrementar intentos
        const attempts = item.attempts + 1;
        
        // Verificar si supera el máximo de reintentos
        if (attempts >= RETRY_CONFIG.maxRetries) {
          await syncService.updateItemStatus(item.id, 'failed', error.message);
          failedCount++;
          errors.push({
            cloudId: item.device.cloudId,
            error: error.message || 'Error desconocido'
          });
        } else {
          // Programar reintento
          await syncService.updateItemStatus(item.id, 'pending', error.message, attempts);
        }
      }
    }

    // Limpiar items completados de la cola
    await syncService.cleanCompleted();

    const result: SyncResult = {
      success: failedCount === 0,
      syncedCount,
      failedCount,
      errors: errors.length > 0 ? errors : undefined,
      timestamp: new Date().toISOString()
    };

    // Guardar en historial
    await syncService.addToHistory(result, 'manual');

    console.log(`✅ [SyncService] Sincronización completa:`, result);
    return result;
  },

  /**
   * Actualiza el estado de un item en la cola
   */
  updateItemStatus: async (
    itemId: string, 
    status: SyncQueueItemStatus,
    error?: string,
    attempts?: number
  ): Promise<void> => {
    try {
      const queue = await syncService.getQueue();
      const updated = queue.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            status,
            error,
            attempts: attempts !== undefined ? attempts : item.attempts,
            lastAttempt: new Date().toISOString()
          };
        }
        return item;
      });
      
      await syncService.saveQueue(updated);
    } catch (error) {
      console.error('❌ [SyncService] Error al actualizar estado:', error);
    }
  },

  /**
   * Elimina items completados de la cola
   */
  cleanCompleted: async (): Promise<void> => {
    try {
      const queue = await syncService.getQueue();
      const filtered = queue.filter(item => item.status !== 'completed');
      await syncService.saveQueue(filtered);
      
      const removed = queue.length - filtered.length;
      if (removed > 0) {
        console.log(`✅ [SyncService] ${removed} items completados eliminados de cola`);
      }
    } catch (error) {
      console.error('❌ [SyncService] Error al limpiar completados:', error);
    }
  },

  /**
   * Limpia toda la cola de sincronización
   */
  clearQueue: async (): Promise<void> => {
    try {
      await Preferences.remove({ key: SYNC_QUEUE_KEY });
      console.log('✅ [SyncService] Cola de sincronización limpiada');
    } catch (error) {
      console.error('❌ [SyncService] Error al limpiar cola:', error);
    }
  },

  /**
   * Obtiene el conteo de dispositivos pendientes en cola
   */
  getPendingCount: async (): Promise<number> => {
    try {
      const queue = await syncService.getQueue();
      return queue.filter(item => 
        item.status === 'pending' || 
        item.status === 'failed'
      ).length;
    } catch (error) {
      console.error('❌ [SyncService] Error al obtener conteo:', error);
      return 0;
    }
  },

  /**
   * Obtiene el historial de sincronizaciones
   */
  getHistory: async (): Promise<SyncHistoryEntry[]> => {
    try {
      const { value } = await Preferences.get({ key: SYNC_HISTORY_KEY });
      if (!value) {
        return [];
      }
      return JSON.parse(value) as SyncHistoryEntry[];
    } catch (error) {
      console.error('❌ [SyncService] Error al obtener historial:', error);
      return [];
    }
  },

  /**
   * Agrega una entrada al historial de sincronización
   */
  addToHistory: async (
    result: SyncResult, 
    type: 'manual' | 'automatic'
  ): Promise<void> => {
    try {
      const history = await syncService.getHistory();
      
      const entry: SyncHistoryEntry = {
        id: generateUUID(),
        result,
        type,
        timestamp: new Date().toISOString()
      };
      
      // Mantener solo los últimos 50 registros
      const updated = [entry, ...history].slice(0, 50);
      
      await Preferences.set({ 
        key: SYNC_HISTORY_KEY, 
        value: JSON.stringify(updated) 
      });
      
      console.log('✅ [SyncService] Entrada agregada al historial');
    } catch (error) {
      console.error('❌ [SyncService] Error al guardar historial:', error);
    }
  },

  /**
   * Limpia el historial de sincronización
   */
  clearHistory: async (): Promise<void> => {
    try {
      await Preferences.remove({ key: SYNC_HISTORY_KEY });
      console.log('✅ [SyncService] Historial limpiado');
    } catch (error) {
      console.error('❌ [SyncService] Error al limpiar historial:', error);
    }
  },

  /**
   * Reintenta sincronizar solo los items que fallaron
   */
  retryFailed: async (token: string): Promise<SyncResult> => {
    const queue = await syncService.getQueue();
    const failedItems = queue.filter(item => item.status === 'failed');
    
    if (failedItems.length === 0) {
      return {
        success: true,
        syncedCount: 0,
        failedCount: 0,
        timestamp: new Date().toISOString()
      };
    }
    
    // Resetear estado de items fallidos a 'pending'
    for (const item of failedItems) {
      await syncService.updateItemStatus(item.id, 'pending', undefined, 0);
    }
    
    // Ejecutar sincronización completa
    return syncService.syncAll(token);
  }
};
