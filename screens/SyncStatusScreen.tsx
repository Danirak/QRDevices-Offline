import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { useNavigate } from 'react-router-dom';
import { useAuth, useNetwork } from '../App';
import { syncService } from '../services/syncService';
import { 
  ArrowLeft, 
  RefreshCw, 
  Check, 
  X, 
  Clock, 
  AlertCircle,
  Trash2,
  Download,
  History
} from 'lucide-react';
import { SyncQueueItem, SyncHistoryEntry } from '../types';

/**
 * SyncStatusScreen - Pantalla de monitoreo de sincronización
 * 
 * Muestra:
 * - Estado actual de la cola de sincronización
 * - Dispositivos pendientes, en proceso, completados y fallidos
 * - Historial de sincronizaciones
 * - Acciones manuales: reintentar, limpiar cola
 * - Exportar logs de sincronización
 */
export const SyncStatusScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    syncStatus, 
    pendingCount, 
    triggerSync, 
    isOnline, 
    hasBackendConnection 
  } = useNetwork();
  
  const [queue, setQueue] = useState<SyncQueueItem[]>([]);
  const [history, setHistory] = useState<SyncHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'queue' | 'history'>('queue');
  const [syncing, setSyncing] = useState(false);

  /**
   * Carga la cola y el historial
   */
  const loadData = async () => {
    setLoading(true);
    try {
      const [queueData, historyData] = await Promise.all([
        syncService.getQueue(),
        syncService.getHistory()
      ]);
      
      setQueue(queueData);
      setHistory(historyData);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    // Recargar cada 5 segundos
    const interval = setInterval(loadData, 5000);
    
    return () => clearInterval(interval);
  }, []);

  /**
   * Maneja la sincronización manual
   */
  const handleSync = async () => {
    if (!user?.token) return;
    
    setSyncing(true);
    try {
      await triggerSync();
      await loadData();
    } catch (error) {
      console.error('Error en sincronización:', error);
    } finally {
      setSyncing(false);
    }
  };

  /**
   * Reintenta solo los items fallidos
   */
  const handleRetryFailed = async () => {
    if (!user?.token) return;
    
    setSyncing(true);
    try {
      await syncService.retryFailed(user.token);
      await loadData();
    } catch (error) {
      console.error('Error reintentando:', error);
    } finally {
      setSyncing(false);
    }
  };

  /**
   * Limpia la cola completa
   */
  const handleClearQueue = async () => {
    if (!confirm('¿Estás seguro de que quieres limpiar toda la cola? Esta acción no se puede deshacer.')) {
      return;
    }
    
    try {
      await syncService.clearQueue();
      await loadData();
    } catch (error) {
      console.error('Error limpiando cola:', error);
    }
  };

  /**
   * Limpia el historial
   */
  const handleClearHistory = async () => {
    if (!confirm('¿Limpiar el historial de sincronización?')) {
      return;
    }
    
    try {
      await syncService.clearHistory();
      await loadData();
    } catch (error) {
      console.error('Error limpiando historial:', error);
    }
  };

  /**
   * Exporta logs en formato JSON
   */
  const handleExportLogs = () => {
    const data = {
      queue,
      history,
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sync-logs-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  /**
   * Agrupa items de la cola por estado
   */
  const groupedQueue = {
    pending: queue.filter(item => item.status === 'pending'),
    syncing: queue.filter(item => item.status === 'syncing'),
    failed: queue.filter(item => item.status === 'failed'),
    retrying: queue.filter(item => item.status === 'retrying'),
    completed: queue.filter(item => item.status === 'completed')
  };

  /**
   * Formatea timestamp relativo
   */
  const formatRelativeTime = (timestamp: string): string => {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Ahora mismo';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    return `Hace ${diffDays} días`;
  };

  /**
   * Render de un item de la cola
   */
  const renderQueueItem = (item: SyncQueueItem) => {
    const statusConfig = {
      pending: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50', label: 'Pendiente' },
      syncing: { icon: RefreshCw, color: 'text-yellow-500', bg: 'bg-yellow-50', label: 'Sincronizando' },
      completed: { icon: Check, color: 'text-green-500', bg: 'bg-green-50', label: 'Completado' },
      failed: { icon: X, color: 'text-red-500', bg: 'bg-red-50', label: 'Fallido' },
      retrying: { icon: RefreshCw, color: 'text-orange-500', bg: 'bg-orange-50', label: 'Reintentando' }
    };

    const config = statusConfig[item.status];
    const Icon = config.icon;

    return (
      <div key={item.id} className={`${config.bg} rounded-lg p-4 border border-gray-200`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Icon size={18} className={`${config.color} ${item.status === 'syncing' || item.status === 'retrying' ? 'animate-spin' : ''}`} />
              <span className="font-semibold text-gray-800">{item.device.cloudId}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${config.bg} ${config.color} font-medium`}>
                {config.label}
              </span>
            </div>
            
            <div className="text-sm text-gray-600 space-y-1">
              <p>Ubicación: {item.device.latitude.toFixed(6)}, {item.device.longitude.toFixed(6)}</p>
              <p>Agregado: {formatRelativeTime(item.addedAt)}</p>
              {item.attempts > 0 && (
                <p>Intentos: {item.attempts} / 4</p>
              )}
              {item.lastAttempt && (
                <p>Último intento: {formatRelativeTime(item.lastAttempt)}</p>
              )}
              {item.error && (
                <p className="text-red-600 font-medium">Error: {item.error}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  /**
   * Render de entrada del historial
   */
  const renderHistoryEntry = (entry: SyncHistoryEntry) => {
    const isSuccess = entry.result.success;
    
    return (
      <div key={entry.id} className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            {isSuccess ? (
              <Check size={18} className="text-green-500" />
            ) : (
              <AlertCircle size={18} className="text-red-500" />
            )}
            <span className="font-semibold text-gray-800">
              {isSuccess ? 'Sincronización exitosa' : 'Sincronización con errores'}
            </span>
          </div>
          <span className="text-xs text-gray-500">
            {formatRelativeTime(entry.timestamp)}
          </span>
        </div>
        
        <div className="text-sm text-gray-600 space-y-1">
          <p>✓ Sincronizados: {entry.result.syncedCount}</p>
          {entry.result.failedCount > 0 && (
            <p className="text-red-600">✗ Fallidos: {entry.result.failedCount}</p>
          )}
          <p>Tipo: {entry.type === 'manual' ? 'Manual' : 'Automática'}</p>
          
          {entry.result.errors && entry.result.errors.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs font-medium text-gray-700">
                Ver errores ({entry.result.errors.length})
              </summary>
              <ul className="mt-1 text-xs text-red-600 space-y-0.5 pl-4">
                {entry.result.errors.map((err, idx) => (
                  <li key={idx}>{err.cloudId}: {err.error}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
    );
  };

  const canSync = isOnline && hasBackendConnection && pendingCount > 0 && !syncing;

  return (
    <Layout showConnectivityIndicator>
      {/* Header */}
      <header className="bg-primary pb-8 pt-12 px-6 rounded-b-[2.5rem] shadow-lg relative z-10">
        <button 
          onClick={() => navigate(-1)}
          className="absolute top-12 left-6 w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all"
        >
          <ArrowLeft size={24} />
        </button>
        
        <div className="flex flex-col items-center justify-center">
          <h1 className="text-2xl font-bold text-white tracking-wide mb-1">
            Estado de Sincronización
          </h1>
          <p className="text-white/80 text-sm">
            {pendingCount} dispositivos pendientes
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-gradient-to-br from-gray-50 to-white overflow-auto pb-6">
        {/* Tabs */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="flex px-6 pt-4">
            <button
              onClick={() => setActiveTab('queue')}
              className={`flex-1 pb-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'queue'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Cola ({queue.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 pb-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'history'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Historial ({history.length})
            </button>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="bg-white px-6 py-3 border-b border-gray-100 flex gap-2 flex-wrap">
          <button
            onClick={handleSync}
            disabled={!canSync}
            className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-all ${
              canSync
                ? 'bg-primary text-white hover:bg-primary-dark active:scale-95'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Sincronizando...' : 'Sincronizar'}
          </button>
          
          <button
            onClick={handleRetryFailed}
            disabled={groupedQueue.failed.length === 0 || syncing}
            className="px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-medium bg-orange-50 text-orange-600 hover:bg-orange-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw size={16} />
            Reintentar fallidos
          </button>
          
          <button
            onClick={handleExportLogs}
            className="px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 active:scale-95 transition-all"
          >
            <Download size={16} />
            Exportar
          </button>
          
          <button
            onClick={activeTab === 'queue' ? handleClearQueue : handleClearHistory}
            disabled={activeTab === 'queue' ? queue.length === 0 : history.length === 0}
            className="px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 size={16} />
            Limpiar
          </button>
        </div>

        {/* Content */}
        <div className="px-6 pt-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw size={32} className="text-primary animate-spin" />
            </div>
          ) : (
            <>
              {/* Queue Tab */}
              {activeTab === 'queue' && (
                <div className="space-y-4">
                  {queue.length === 0 ? (
                    <div className="text-center py-12">
                      <Check size={48} className="text-green-500 mx-auto mb-2" />
                      <p className="text-gray-600">La cola está vacía</p>
                    </div>
                  ) : (
                    <>
                      {/* Agrupados por estado */}
                      {groupedQueue.syncing.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                            Sincronizando ({groupedQueue.syncing.length})
                          </h3>
                          <div className="space-y-2">
                            {groupedQueue.syncing.map(renderQueueItem)}
                          </div>
                        </div>
                      )}
                      
                      {groupedQueue.pending.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                            Pendientes ({groupedQueue.pending.length})
                          </h3>
                          <div className="space-y-2">
                            {groupedQueue.pending.map(renderQueueItem)}
                          </div>
                        </div>
                      )}
                      
                      {groupedQueue.failed.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                            Fallidos ({groupedQueue.failed.length})
                          </h3>
                          <div className="space-y-2">
                            {groupedQueue.failed.map(renderQueueItem)}
                          </div>
                        </div>
                      )}
                      
                      {groupedQueue.completed.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                            Completados ({groupedQueue.completed.length})
                          </h3>
                          <div className="space-y-2">
                            {groupedQueue.completed.slice(0, 5).map(renderQueueItem)}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* History Tab */}
              {activeTab === 'history' && (
                <div className="space-y-3">
                  {history.length === 0 ? (
                    <div className="text-center py-12">
                      <History size={48} className="text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600">Sin historial de sincronización</p>
                    </div>
                  ) : (
                    history.map(renderHistoryEntry)
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </Layout>
  );
};
