import { Preferences } from '@capacitor/preferences';
import { LocalDevice, LocalDeviceStatus } from '../types';

/**
 * Clave para almacenar dispositivos offline en Capacitor Preferences
 */
const STORAGE_KEY = 'offline_devices';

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
 * Servicio para gestión de dispositivos escaneados offline
 * Usa Capacitor Preferences para persistencia local
 */
export const localStorageService = {
  /**
   * Obtiene todos los dispositivos offline almacenados
   * @returns Array de dispositivos locales (vacío si no hay ninguno)
   */
  getDevices: async (): Promise<LocalDevice[]> => {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEY });
      if (!value) {
        return [];
      }
      return JSON.parse(value) as LocalDevice[];
    } catch (error) {
      console.error('❌ [LocalStorage] Error al obtener dispositivos:', error);
      return [];
    }
  },

  /**
   * Guarda un nuevo dispositivo offline
   * @param device Datos del dispositivo (sin id ni scannedAt, se generan automáticamente)
   * @returns El dispositivo completo con id y timestamp generados
   */
  saveDevice: async (
    device: Omit<LocalDevice, 'id' | 'scannedAt' | 'status'>
  ): Promise<LocalDevice> => {
    try {
      const devices = await localStorageService.getDevices();
      
      const newDevice: LocalDevice = {
        ...device,
        id: generateUUID(),
        scannedAt: new Date().toISOString(),
        status: 'pending'
      };
      
      devices.push(newDevice);
      await Preferences.set({ 
        key: STORAGE_KEY, 
        value: JSON.stringify(devices) 
      });
      
      console.log('✅ [LocalStorage] Dispositivo guardado:', newDevice.cloudId);
      return newDevice;
    } catch (error) {
      console.error('❌ [LocalStorage] Error al guardar dispositivo:', error);
      throw new Error('No se pudo guardar el dispositivo localmente');
    }
  },

  /**
   * Actualiza el estado de un dispositivo específico
   * @param id ID local del dispositivo
   * @param status Nuevo estado (pending, approved, removed)
   */
  updateStatus: async (
    id: string, 
    status: LocalDeviceStatus
  ): Promise<void> => {
    try {
      const devices = await localStorageService.getDevices();
      const updated = devices.map(d => 
        d.id === id ? { ...d, status } : d
      );
      
      await Preferences.set({ 
        key: STORAGE_KEY, 
        value: JSON.stringify(updated) 
      });
      
      console.log(`✅ [LocalStorage] Estado actualizado: ${id} → ${status}`);
    } catch (error) {
      console.error('❌ [LocalStorage] Error al actualizar estado:', error);
      throw new Error('No se pudo actualizar el estado del dispositivo');
    }
  },

  /**
   * Elimina un dispositivo específico por su ID
   * @param id ID local del dispositivo a eliminar
   */
  deleteDevice: async (id: string): Promise<void> => {
    try {
      const devices = await localStorageService.getDevices();
      const filtered = devices.filter(d => d.id !== id);
      
      await Preferences.set({ 
        key: STORAGE_KEY, 
        value: JSON.stringify(filtered) 
      });
      
      console.log('✅ [LocalStorage] Dispositivo eliminado:', id);
    } catch (error) {
      console.error('❌ [LocalStorage] Error al eliminar dispositivo:', error);
      throw new Error('No se pudo eliminar el dispositivo');
    }
  },

  /**
   * Elimina todos los dispositivos offline
   */
  clearAll: async (): Promise<void> => {
    try {
      await Preferences.remove({ key: STORAGE_KEY });
      console.log('✅ [LocalStorage] Todos los dispositivos eliminados');
    } catch (error) {
      console.error('❌ [LocalStorage] Error al limpiar dispositivos:', error);
      throw new Error('No se pudo limpiar los dispositivos');
    }
  },

  /**
   * Elimina solo los dispositivos que ya fueron procesados
   * (aquellos con status 'approved' o 'removed')
   * Mantiene los que tienen status 'pending'
   */
  clearProcessed: async (): Promise<void> => {
    try {
      const devices = await localStorageService.getDevices();
      const pending = devices.filter(d => d.status === 'pending');
      
      await Preferences.set({ 
        key: STORAGE_KEY, 
        value: JSON.stringify(pending) 
      });
      
      console.log('✅ [LocalStorage] Dispositivos procesados eliminados');
    } catch (error) {
      console.error('❌ [LocalStorage] Error al limpiar procesados:', error);
      throw new Error('No se pudo limpiar los dispositivos procesados');
    }
  },

  /**
   * Cuenta cuántos dispositivos hay en cada estado
   * @returns Objeto con contadores por estado
   */
  getStats: async (): Promise<{
    total: number;
    pending: number;
    approved: number;
    removed: number;
  }> => {
    try {
      const devices = await localStorageService.getDevices();
      
      return {
        total: devices.length,
        pending: devices.filter(d => d.status === 'pending').length,
        approved: devices.filter(d => d.status === 'approved').length,
        removed: devices.filter(d => d.status === 'removed').length
      };
    } catch (error) {
      console.error('❌ [LocalStorage] Error al obtener estadísticas:', error);
      return { total: 0, pending: 0, approved: 0, removed: 0 };
    }
  }
};
