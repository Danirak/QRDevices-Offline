import { useState, useEffect, useCallback } from 'react';
import { Network } from '@capacitor/network';
import { checkBackendConnectivity } from './connectivity';
import { syncService } from '../services/syncService';
import { SyncStatus } from '../types';

/**
 * Configuración del hook de red
 */
interface NetworkStatusConfig {
  /** Auto-sincronizar al detectar conexión */
  autoSync?: boolean;
  
  /** Intervalo de verificación de backend en ms */
  checkInterval?: number;
  
  /** Token JWT para sincronización (requerido si autoSync = true) */
  token?: string;
}

/**
 * Valor retornado por el hook
 */
interface NetworkStatusHook {
  /** Indica si hay conexión a internet */
  isOnline: boolean;
  
  /** Indica si hay conexión con el backend */
  hasBackendConnection: boolean;
  
  /** Estado actual de sincronización */
  syncStatus: SyncStatus;
  
  /** Número de dispositivos pendientes de sincronizar */
  pendingCount: number;
  
  /** Último error de sincronización */
  syncError: string | null;
  
  /** Dispara sincronización manual */
  triggerSync: () => Promise<void>;
  
  /** Verifica conectividad manualmente */
  checkConnectivity: () => Promise<void>;
}

/**
 * Hook personalizado para monitorear el estado de la red y sincronización
 * 
 * Monitorea:
 * - Conectividad a internet (navigator.onLine + Capacitor Network)
 * - Conectividad con el backend (/api/health)
 * - Estado de sincronización
 * - Dispositivos pendientes
 * 
 * Features:
 * - Auto-sincronización al recuperar conexión (opcional)
 * - Verificación periódica del backend
 * - Listeners de eventos de red
 * 
 * @param config Configuración del hook
 * @returns Estado de red y funciones de control
 * 
 * @example
 * ```tsx
 * const { isOnline, syncStatus, pendingCount, triggerSync } = useNetworkStatus({
 *   autoSync: true,
 *   token: user?.token
 * });
 * 
 * if (!isOnline) {
 *   return <div>Sin conexión</div>;
 * }
 * ```
 */
export function useNetworkStatus(config: NetworkStatusConfig = {}): NetworkStatusHook {
  const { 
    autoSync = false, 
    checkInterval = 30000, // 30 segundos
    token 
  } = config;

  // Estados
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [hasBackendConnection, setHasBackendConnection] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastOnlineState, setLastOnlineState] = useState<boolean>(navigator.onLine);

  /**
   * Actualiza el conteo de dispositivos pendientes
   */
  const updatePendingCount = useCallback(async () => {
    try {
      const count = await syncService.getPendingCount();
      setPendingCount(count);
      
      // Actualizar estado global si hay pendientes
      if (count > 0 && syncStatus === 'idle') {
        setSyncStatus('pending');
      } else if (count === 0 && syncStatus === 'pending') {
        setSyncStatus('idle');
      }
    } catch (error) {
      console.error('❌ [useNetworkStatus] Error al actualizar conteo:', error);
    }
  }, [syncStatus]);

  /**
   * Verifica conectividad con el backend
   */
  const checkConnectivity = useCallback(async () => {
    if (!isOnline) {
      setHasBackendConnection(false);
      return;
    }

    try {
      const hasConnection = await checkBackendConnectivity();
      setHasBackendConnection(hasConnection);
      
      if (hasConnection) {
        console.log('✅ [useNetworkStatus] Backend accesible');
      } else {
        console.warn('⚠️ [useNetworkStatus] Backend no accesible');
      }
    } catch (error) {
      console.error('❌ [useNetworkStatus] Error verificando backend:', error);
      setHasBackendConnection(false);
    }
  }, [isOnline]);

  /**
   * Dispara sincronización manual
   */
  const triggerSync = useCallback(async () => {
    if (!token) {
      console.error('❌ [useNetworkStatus] Token no disponible para sincronización');
      setSyncError('No hay token de autenticación');
      return;
    }

    if (!hasBackendConnection) {
      console.error('❌ [useNetworkStatus] Sin conexión al backend');
      setSyncError('Sin conexión al servidor');
      return;
    }

    try {
      setSyncStatus('syncing');
      setSyncError(null);
      
      console.log('🔄 [useNetworkStatus] Iniciando sincronización...');
      
      const result = await syncService.syncAll(token);
      
      if (result.success) {
        setSyncStatus('synced');
        console.log(`✅ [useNetworkStatus] Sincronización exitosa: ${result.syncedCount} dispositivos`);
        
        // Volver a 'idle' después de 3 segundos
        setTimeout(() => {
          setSyncStatus('idle');
        }, 3000);
      } else {
        setSyncStatus('error');
        setSyncError(`${result.failedCount} dispositivos fallaron`);
        console.error(`❌ [useNetworkStatus] Sincronización con errores:`, result.errors);
        
        // Volver a 'pending' si hay items pendientes
        setTimeout(async () => {
          const count = await syncService.getPendingCount();
          setSyncStatus(count > 0 ? 'pending' : 'idle');
        }, 5000);
      }
      
      // Actualizar conteo
      await updatePendingCount();
      
    } catch (error: any) {
      console.error('❌ [useNetworkStatus] Error en sincronización:', error);
      setSyncStatus('error');
      setSyncError(error.message || 'Error desconocido');
      
      setTimeout(() => {
        setSyncStatus('pending');
      }, 5000);
    }
  }, [token, hasBackendConnection, updatePendingCount]);

  /**
   * Auto-sincronización cuando se recupera conexión
   */
  useEffect(() => {
    const wasOffline = !lastOnlineState;
    const isNowOnline = isOnline && hasBackendConnection;
    
    if (autoSync && wasOffline && isNowOnline && token && pendingCount > 0) {
      console.log('🔄 [useNetworkStatus] Auto-sincronización activada');
      
      // Esperar 2 segundos antes de sincronizar
      const timeoutId = setTimeout(() => {
        triggerSync();
      }, 2000);
      
      return () => clearTimeout(timeoutId);
    }
    
    setLastOnlineState(isOnline);
  }, [isOnline, hasBackendConnection, autoSync, token, pendingCount, lastOnlineState, triggerSync]);

  /**
   * Listener de eventos de red del navegador
   */
  useEffect(() => {
    const handleOnline = () => {
      console.log('✅ [useNetworkStatus] Conexión recuperada');
      setIsOnline(true);
      checkConnectivity();
    };

    const handleOffline = () => {
      console.log('❌ [useNetworkStatus] Conexión perdida');
      setIsOnline(false);
      setHasBackendConnection(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkConnectivity]);

  /**
   * Listener de eventos de red de Capacitor
   */
  useEffect(() => {
    let listener: any;

    const setupNetworkListener = async () => {
      try {
        listener = await Network.addListener('networkStatusChange', (status) => {
          console.log('🌐 [useNetworkStatus] Cambio de red:', status);
          setIsOnline(status.connected);
          
          if (status.connected) {
            checkConnectivity();
          } else {
            setHasBackendConnection(false);
          }
        });
      } catch (error) {
        console.warn('⚠️ [useNetworkStatus] Network plugin no disponible:', error);
      }
    };

    setupNetworkListener();

    return () => {
      if (listener) {
        listener.remove();
      }
    };
  }, [checkConnectivity]);

  /**
   * Verificación periódica del backend
   */
  useEffect(() => {
    if (!isOnline) {
      return;
    }

    // Verificación inicial
    checkConnectivity();

    // Verificación periódica
    const intervalId = setInterval(() => {
      checkConnectivity();
    }, checkInterval);

    return () => clearInterval(intervalId);
  }, [isOnline, checkInterval, checkConnectivity]);

  /**
   * Actualizar conteo de pendientes periódicamente
   */
  useEffect(() => {
    // Actualización inicial
    updatePendingCount();

    // Actualización cada 10 segundos
    const intervalId = setInterval(() => {
      updatePendingCount();
    }, 10000);

    return () => clearInterval(intervalId);
  }, [updatePendingCount]);

  return {
    isOnline,
    hasBackendConnection,
    syncStatus,
    pendingCount,
    syncError,
    triggerSync,
    checkConnectivity
  };
}
