import React from 'react';
import { Wifi, WifiOff, RefreshCw, Check, AlertCircle, Loader } from 'lucide-react';
import { SyncStatus } from '../types';

/**
 * Props del componente
 */
interface ConnectivityIndicatorProps {
  /** Estado de conexión a internet */
  isOnline: boolean;
  
  /** Estado de conexión con el backend */
  hasBackendConnection: boolean;
  
  /** Estado actual de sincronización */
  syncStatus: SyncStatus;
  
  /** Número de dispositivos pendientes */
  pendingCount: number;
  
  /** Función para disparar sincronización manual */
  onSync?: () => void;
  
  /** Clase CSS adicional */
  className?: string;
}

/**
 * Componente de indicador de conectividad y sincronización
 * 
 * Muestra el estado actual de:
 * - Conectividad a internet
 * - Conectividad con el backend
 * - Estado de sincronización
 * - Dispositivos pendientes
 * 
 * El indicador cambia de color y icono según el estado:
 * - Verde: Online y sincronizado
 * - Amarillo: Sincronizando o pendientes
 * - Rojo: Offline o error
 * - Gris: Sin conexión
 * 
 * @example
 * ```tsx
 * <ConnectivityIndicator
 *   isOnline={true}
 *   hasBackendConnection={true}
 *   syncStatus="synced"
 *   pendingCount={3}
 *   onSync={handleSync}
 * />
 * ```
 */
export const ConnectivityIndicator: React.FC<ConnectivityIndicatorProps> = ({
  isOnline,
  hasBackendConnection,
  syncStatus,
  pendingCount,
  onSync,
  className = ''
}) => {
  /**
   * Determina el color del badge según el estado
   */
  const getBadgeColor = (): string => {
    if (!isOnline) {
      return 'bg-gray-500'; // Offline
    }
    
    if (!hasBackendConnection) {
      return 'bg-orange-500'; // Online pero sin backend
    }
    
    switch (syncStatus) {
      case 'syncing':
        return 'bg-yellow-500'; // Sincronizando
      case 'synced':
        return 'bg-green-500'; // Sincronizado
      case 'error':
        return 'bg-red-500'; // Error
      case 'pending':
        return 'bg-blue-500'; // Pendientes
      default:
        return 'bg-green-500'; // Idle (online y sin pendientes)
    }
  };

  /**
   * Determina el icono según el estado
   */
  const getIcon = () => {
    if (!isOnline) {
      return <WifiOff size={16} className="text-white" />;
    }
    
    if (!hasBackendConnection) {
      return <AlertCircle size={16} className="text-white" />;
    }
    
    switch (syncStatus) {
      case 'syncing':
        return <Loader size={16} className="text-white animate-spin" />;
      case 'synced':
        return <Check size={16} className="text-white" />;
      case 'error':
        return <AlertCircle size={16} className="text-white" />;
      case 'pending':
        return <RefreshCw size={16} className="text-white" />;
      default:
        return <Wifi size={16} className="text-white" />;
    }
  };

  /**
   * Determina el texto a mostrar
   */
  const getText = (): string => {
    if (!isOnline) {
      return 'Offline';
    }
    
    if (!hasBackendConnection) {
      return 'Sin servidor';
    }
    
    switch (syncStatus) {
      case 'syncing':
        return 'Sincronizando...';
      case 'synced':
        return 'Sincronizado';
      case 'error':
        return 'Error de sync';
      case 'pending':
        return pendingCount > 0 ? `${pendingCount} pendiente${pendingCount > 1 ? 's' : ''}` : 'Pendientes';
      default:
        return 'Online';
    }
  };

  /**
   * Determina si el botón de sync debe mostrarse
   */
  const showSyncButton = (): boolean => {
    return isOnline && 
           hasBackendConnection && 
           syncStatus !== 'syncing' && 
           pendingCount > 0 &&
           !!onSync;
  };

  const badgeColor = getBadgeColor();
  const icon = getIcon();
  const text = getText();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Badge principal */}
      <div className={`
        ${badgeColor} 
        px-3 py-1.5 
        rounded-full 
        flex items-center gap-2
        shadow-sm
        transition-all duration-300
      `}>
        <div className="flex-shrink-0">
          {icon}
        </div>
        <span className="text-white text-xs font-medium whitespace-nowrap">
          {text}
        </span>
      </div>

      {/* Botón de sincronización manual (si aplica) */}
      {showSyncButton() && (
        <button
          onClick={onSync}
          className="
            bg-primary 
            hover:bg-primary-dark 
            active:scale-95
            px-3 py-1.5 
            rounded-full 
            flex items-center gap-1.5
            shadow-sm
            transition-all duration-200
          "
          aria-label="Sincronizar ahora"
        >
          <RefreshCw size={14} className="text-white" />
          <span className="text-white text-xs font-medium">
            Sincronizar
          </span>
        </button>
      )}
    </div>
  );
};

/**
 * Variante compacta del indicador (solo icono circular)
 */
export const ConnectivityIndicatorCompact: React.FC<Omit<ConnectivityIndicatorProps, 'className'>> = (props) => {
  const { isOnline, hasBackendConnection, syncStatus } = props;
  
  const getBadgeColor = (): string => {
    if (!isOnline) return 'bg-gray-500';
    if (!hasBackendConnection) return 'bg-orange-500';
    
    switch (syncStatus) {
      case 'syncing': return 'bg-yellow-500';
      case 'synced': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      case 'pending': return 'bg-blue-500';
      default: return 'bg-green-500';
    }
  };

  return (
    <div className={`
      ${getBadgeColor()} 
      w-3 h-3 
      rounded-full 
      transition-colors duration-300
      relative
    `}>
      {/* Pulse animation para "syncing" */}
      {syncStatus === 'syncing' && (
        <span className="absolute inset-0 rounded-full bg-yellow-400 animate-ping opacity-75" />
      )}
    </div>
  );
};
