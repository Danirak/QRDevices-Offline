import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Navigation,
  AlertTriangle,
  Loader,
  ChevronLeft,
  ChevronRight,
  Trash2,
  X
} from 'lucide-react';
import { localStorageService } from '../services/localStorageService';
import { apiService } from '../services/apiService';
import { LocalDevice, Device } from '../types';
import { calculateDistance, formatDistance } from '../utils/distance';
import { checkBackendConnectivity, checkNetworkStatus } from '../utils/connectivity';

/**
 * Estado de revisión para cada dispositivo
 */
interface ReviewStatus {
  localDevice: LocalDevice;
  backendDevice: Device | null;
  status: 'pending' | 'approved' | 'rejected' | 'removed';
  backendExists: boolean;
  distance: number | null;
  error: string | null;
  loading: boolean;
}

/**
 * ProcessReviewScreen - Carrusel de revisión de dispositivos
 * 
 * Permite revisar dispositivos escaneados offline uno por uno:
 * - Muestra información del dispositivo
 * - Consulta backend para verificar existencia
 * - Calcula distancia entre coordenadas escaneadas y del backend
 * - Permite aprobar/rechazar/eliminar cada dispositivo
 * - Procesa lote final de dispositivos aprobados
 */
export const ProcessReviewScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, showToast } = useAuth();
  
  const [devices, setDevices] = useState<ReviewStatus[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  
  // Estados para gestos táctiles
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Cargar dispositivos locales al montar
  useEffect(() => {
    loadDevices();
  }, []);

  // Verificar dispositivo actual en backend cuando cambia el índice
  useEffect(() => {
    if (devices.length > 0 && currentIndex < devices.length) {
      const current = devices[currentIndex];
      if (current.status === 'pending' && !current.loading && current.backendDevice === null && !current.error) {
        verifyDeviceInBackend(currentIndex);
      }
    }
  }, [currentIndex, devices]);

  const loadDevices = async () => {
    setLoading(true);
    try {
      const localDevices = await localStorageService.getDevices();
      
      if (localDevices.length === 0) {
        showToast('No hay dispositivos para procesar', 'info');
        navigate('/home');
        return;
      }

      // Inicializar estado de revisión para cada dispositivo
      const reviewStatuses: ReviewStatus[] = localDevices.map(device => ({
        localDevice: device,
        backendDevice: null,
        status: 'pending',
        backendExists: false,
        distance: null,
        error: null,
        loading: false
      }));

      setDevices(reviewStatuses);
      setLoading(false);
    } catch (error) {
      console.error('❌ Error cargando dispositivos:', error);
      showToast('Error al cargar dispositivos', 'error');
      setLoading(false);
    }
  };

  const verifyDeviceInBackend = async (index: number) => {
    const updatedDevices = [...devices];
    const current = updatedDevices[index];
    
    current.loading = true;
    setDevices(updatedDevices);

    try {
      console.log(`🔍 Verificando dispositivo en backend: ${current.localDevice.cloudId}`);
      
      const backendDevice = await apiService.getDevice(current.localDevice.cloudId);
      
      current.backendDevice = backendDevice;
      current.backendExists = true;
      current.error = null;

      // Calcular distancia si el backend tiene coordenadas
      if (backendDevice.latitude && backendDevice.longitude) {
        const dist = calculateDistance(
          { 
            latitude: current.localDevice.latitude, 
            longitude: current.localDevice.longitude 
          },
          { 
            latitude: backendDevice.latitude, 
            longitude: backendDevice.longitude 
          }
        );
        current.distance = dist;
        console.log(`📏 Distancia calculada: ${formatDistance(dist)}`);
      }

      current.loading = false;
      setDevices([...updatedDevices]);
      
    } catch (error: any) {
      console.error('❌ Error verificando dispositivo:', error);
      current.loading = false;
      current.backendExists = false;
      current.error = error.message || 'Error desconocido';
      setDevices([...updatedDevices]);
    }
  };

  const handleApprove = () => {
    if (processing) return; // Prevenir durante procesamiento
    
    const updatedDevices = [...devices];
    updatedDevices[currentIndex].status = 'approved';
    setDevices(updatedDevices);
    
    showToast('Dispositivo aprobado', 'success');
  };

  const handleReject = () => {
    if (processing) return; // Prevenir durante procesamiento
    
    const updatedDevices = [...devices];
    updatedDevices[currentIndex].status = 'rejected';
    setDevices(updatedDevices);
    
    showToast('Dispositivo rechazado', 'info');
  };

  const handleRemove = () => {
    setDeleteModalOpen(true);
  };

  const confirmRemove = async () => {
    const current = devices[currentIndex];
    
    try {
      await localStorageService.deleteDevice(current.localDevice.id);
      
      const updatedDevices = devices.filter((_, idx) => idx !== currentIndex);
      setDevices(updatedDevices);
      
      setDeleteModalOpen(false);
      showToast('Dispositivo eliminado', 'success');
      
      // Ajustar índice si es necesario
      if (updatedDevices.length === 0) {
        navigate('/home');
      } else if (currentIndex >= updatedDevices.length) {
        setCurrentIndex(updatedDevices.length - 1);
      }
    } catch (error) {
      console.error('❌ Error eliminando dispositivo:', error);
      showToast('Error al eliminar dispositivo', 'error');
      setDeleteModalOpen(false);
    }
  };

  // Mínima distancia de swipe para activar navegación (en pixels)
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && currentIndex < devices.length - 1) {
      // Swipe izquierda: siguiente
      setCurrentIndex(currentIndex + 1);
    }
    
    if (isRightSwipe && currentIndex > 0) {
      // Swipe derecha: anterior
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleProcessAll = async () => {
    if (processing) return; // Prevenir doble clic
    
    const approvedDevices = devices.filter(d => d.status === 'approved');
    const rejectedDevices = devices.filter(d => d.status === 'rejected');
    
    if (approvedDevices.length === 0) {
      showToast('No hay dispositivos aprobados para procesar', 'info');
      return;
    }

    // Validar que todos los dispositivos tengan coordenadas válidas
    const invalidDevices = approvedDevices.filter(d => 
      !d.localDevice.latitude || 
      !d.localDevice.longitude ||
      Math.abs(d.localDevice.latitude) > 90 ||
      Math.abs(d.localDevice.longitude) > 180
    );

    if (invalidDevices.length > 0) {
      showToast('Algunos dispositivos tienen coordenadas inválidas', 'error');
      console.error('Dispositivos con coordenadas inválidas:', invalidDevices);
      return;
    }

    // Verificar conectividad antes de procesar
    console.log('🔍 Verificando conectividad...');
    
    if (!checkNetworkStatus()) {
      showToast('Sin conexión a internet. Verifica tu conectividad.', 'error');
      return;
    }

    const hasConnection = await checkBackendConnectivity();
    if (!hasConnection) {
      showToast('No se puede conectar al servidor. Intenta más tarde.', 'error');
      return;
    }

    console.log('✅ Conectividad verificada, procediendo a procesar...');

    setProcessing(true);

    try {
      console.log(`🚀 Procesando ${approvedDevices.length} dispositivos aprobados en batch...`);
      
      // Preparar datos para batch processing
      const batchDevices = approvedDevices.map(d => ({
        cloudId: d.localDevice.cloudId,
        latitude: d.localDevice.latitude,
        longitude: d.localDevice.longitude
      }));

      // Llamar al endpoint batch
      const batchResult = await apiService.processBatchLocations(batchDevices);

      console.log('✅ Batch completado:', batchResult.results);

      // Eliminar del storage local solo los dispositivos procesados exitosamente
      for (const cloudId of batchResult.results.successDevices) {
        const device = approvedDevices.find(d => d.localDevice.cloudId === cloudId);
        if (device) {
          try {
            await localStorageService.deleteDevice(device.localDevice.id);
            console.log(`🗑️ Eliminado del storage local: ${cloudId}`);
          } catch (error) {
            console.error(`⚠️ Error eliminando ${cloudId} del storage:`, error);
          }
        }
      }
      
      setProcessing(false);
      
      // Navegar a pantalla de resumen con resultados
      navigate('/process/summary', {
        state: {
          success: batchResult.results.successDevices,
          errors: batchResult.results.errors,
          rejected: rejectedDevices.map(d => d.localDevice.cloudId),
          total: devices.length
        }
      });
      
    } catch (error: any) {
      console.error('❌ Error en procesamiento batch:', error);
      
      // Mensaje de error más descriptivo
      let errorMessage = 'Error al procesar dispositivos';
      
      if (error.message?.includes('Failed to fetch')) {
        errorMessage = 'Sin conexión al servidor. Verifica tu conexión a internet';
      } else if (error.message?.includes('Token')) {
        errorMessage = 'Sesión expirada. Por favor, inicia sesión nuevamente';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      showToast(errorMessage, 'error');
      setProcessing(false);
    }
  };

  const currentDevice = devices[currentIndex];
  const approvedCount = devices.filter(d => d.status === 'approved').length;
  const rejectedCount = devices.filter(d => d.status === 'rejected').length;
  const pendingCount = devices.filter(d => d.status === 'pending').length;

  if (loading) {
    return (
      <Layout className="bg-background">
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader size={48} className="text-primary animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Cargando dispositivos...</p>
          </div>
        </main>
      </Layout>
    );
  }

  if (devices.length === 0) {
    return (
      <Layout className="bg-background">
        <main className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <AlertTriangle size={48} className="text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              No hay dispositivos
            </h2>
            <p className="text-gray-600 mb-6">
              Escanea algunos dispositivos primero
            </p>
            <Button onClick={() => navigate('/home')}>
              Volver al Inicio
            </Button>
          </div>
        </main>
      </Layout>
    );
  }

  return (
    <Layout className="bg-gradient-to-br from-primary/5 to-secondary/5">
      {/* Header */}
      <header className="bg-primary pb-6 pt-12 px-6 rounded-b-[2rem] shadow-lg relative">
        <button 
          onClick={() => navigate('/home')}
          className="absolute top-12 left-6 w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all"
        >
          <ArrowLeft size={24} />
        </button>
        
        <div className="text-center">
          <h1 className="text-xl font-bold text-white mb-2">
            Revisar Dispositivos
          </h1>
          <p className="text-white/80 text-sm">
            {currentIndex + 1} de {devices.length}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 bg-white/20 rounded-full h-2 overflow-hidden">
          <div 
            className="bg-white h-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / devices.length) * 100}%` }}
          />
        </div>

        {/* Stats */}
        <div className="mt-4 flex justify-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <CheckCircle size={16} className="text-green-300" />
            <span className="text-white font-medium">{approvedCount}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <XCircle size={16} className="text-red-300" />
            <span className="text-white font-medium">{rejectedCount}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-full border-2 border-yellow-300" />
            <span className="text-white font-medium">{pendingCount}</span>
          </div>
        </div>
      </header>

      {/* Main Content - Device Card */}
      <main 
        className="flex-1 overflow-y-auto px-4 py-6"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="max-w-md mx-auto relative">
          {/* Device Card */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
            {/* Status Badge */}
            <div className={`px-6 py-3 flex items-center justify-between ${
              currentDevice.status === 'approved' ? 'bg-green-50 border-b-2 border-green-200' :
              currentDevice.status === 'rejected' ? 'bg-red-50 border-b-2 border-red-200' :
              'bg-gray-50 border-b border-gray-200'
            }`}>
              <span className="text-sm font-semibold text-gray-600">
                {currentDevice.status === 'approved' && '✅ Aprobado'}
                {currentDevice.status === 'rejected' && '❌ Rechazado'}
                {currentDevice.status === 'pending' && '⏳ Pendiente'}
              </span>
              {currentDevice.loading && (
                <Loader size={16} className="text-primary animate-spin" />
              )}
            </div>

            {/* Device Info */}
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-1">
                {currentDevice.localDevice.cloudId}
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                Escaneado: {new Date(currentDevice.localDevice.scannedAt).toLocaleString('es-CL')}
              </p>

              {/* Backend Status */}
              {currentDevice.loading && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-blue-800 flex items-center gap-2">
                    <Loader size={16} className="animate-spin" />
                    Verificando en el servidor...
                  </p>
                </div>
              )}

              {currentDevice.error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-2">
                    <AlertTriangle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-red-800">
                        Error de verificación
                      </p>
                      <p className="text-xs text-red-700 mt-1">
                        {currentDevice.error}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {!currentDevice.loading && currentDevice.backendExists && currentDevice.backendDevice && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start gap-2 mb-3">
                    <CheckCircle size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-green-800">
                        Dispositivo verificado
                      </p>
                      <p className="text-xs text-green-700 mt-1">
                        {currentDevice.backendDevice.name || 'Sin nombre'}
                      </p>
                    </div>
                  </div>

                  {/* Distance Info */}
                  {currentDevice.distance !== null && (
                    <div className="mt-3 pt-3 border-t border-green-200">
                      <p className="text-xs text-green-700 font-semibold mb-2">
                        📏 Distancia con ubicación actual:
                      </p>
                      <p className={`text-lg font-bold ${
                        currentDevice.distance < 10 ? 'text-green-700' :
                        currentDevice.distance < 100 ? 'text-yellow-700' :
                        'text-orange-700'
                      }`}>
                        {formatDistance(currentDevice.distance)}
                      </p>
                      {currentDevice.distance > 100 && (
                        <p className="text-xs text-orange-600 mt-1">
                          ⚠️ Distancia considerable detectada
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Location Info */}
              <div className="space-y-3">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="text-primary flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-gray-600 mb-1">
                        Ubicación Escaneada
                      </p>
                      <p className="text-sm font-mono text-gray-800">
                        {currentDevice.localDevice.latitude.toFixed(6)}, {currentDevice.localDevice.longitude.toFixed(6)}
                      </p>
                    </div>
                  </div>
                </div>

                {currentDevice.backendDevice?.latitude && currentDevice.backendDevice?.longitude && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Navigation size={18} className="text-secondary flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-gray-600 mb-1">
                          Ubicación Actual (BD)
                        </p>
                        <p className="text-sm font-mono text-gray-800">
                          {currentDevice.backendDevice.latitude.toFixed(6)}, {currentDevice.backendDevice.longitude.toFixed(6)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons - Siempre visibles */}
            <div className="p-6 pt-0 flex gap-3">
              <button
                onClick={handleReject}
                disabled={currentDevice.loading || processing}
                className={`
                  flex-1 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95
                  flex items-center justify-center gap-2
                  ${currentDevice.status === 'rejected'
                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 border-2 border-red-600'
                    : 'bg-white text-red-600 border-2 border-red-200 hover:border-red-400 hover:bg-red-50'
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
              >
                <XCircle size={20} />
                {currentDevice.status === 'rejected' ? 'Rechazado' : 'Rechazar'}
              </button>
              <button
                onClick={handleApprove}
                disabled={currentDevice.loading || !!currentDevice.error || processing}
                className={`
                  flex-1 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95
                  flex items-center justify-center gap-2
                  ${currentDevice.status === 'approved'
                    ? 'bg-primary text-white shadow-lg shadow-primary/30 border-2 border-primary'
                    : 'bg-white text-primary border-2 border-primary/30 hover:border-primary hover:bg-primary/5'
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
              >
                <CheckCircle size={20} />
                {currentDevice.status === 'approved' ? 'Aprobado' : 'Aprobar'}
              </button>
            </div>

            {/* Remove Button */}
            <div className="px-6 pb-6">
              <button
                onClick={handleRemove}
                className="w-full py-2 text-sm text-red-600 hover:text-red-700 font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Trash2 size={16} />
                Eliminar del lote
              </button>
            </div>
          </div>

          {/* Modal: Confirmar eliminación */}
          {deleteModalOpen && currentDevice && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6">
              <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
                <div className="bg-red-500 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="text-white" size={24} />
                    <h3 className="text-white font-bold">Eliminar Dispositivo</h3>
                  </div>
                  <button 
                    onClick={() => setDeleteModalOpen(false)}
                    className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center text-white hover:bg-white/30"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="p-6">
                  <p className="text-gray-700 mb-4">
                    ¿Estás seguro de eliminar este dispositivo del lote?
                  </p>
                  <div className="bg-gray-50 rounded-lg p-3 mb-4 border border-gray-200">
                    <p className="font-mono font-bold text-gray-800">{currentDevice.localDevice.cloudId}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(currentDevice.localDevice.scannedAt).toLocaleString('es-CL')}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500">
                    Esta acción no se puede deshacer.
                  </p>
                </div>
                <div className="px-6 pb-6 grid grid-cols-2 gap-3">
                  <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
                    Cancelar
                  </Button>
                  <Button variant="danger" onClick={confirmRemove}>
                    Eliminar
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons - Small side buttons */}
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="fixed left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-lg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white hover:shadow-xl transition-all active:scale-95 flex items-center justify-center text-primary"
            style={{ marginTop: '-40px' }}
          >
            <ChevronLeft size={24} strokeWidth={3} />
          </button>
          <button
            onClick={() => setCurrentIndex(Math.min(devices.length - 1, currentIndex + 1))}
            disabled={currentIndex === devices.length - 1}
            className="fixed right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-lg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white hover:shadow-xl transition-all active:scale-95 flex items-center justify-center text-primary"
            style={{ marginTop: '-40px' }}
          >
            <ChevronRight size={24} strokeWidth={3} />
          </button>

          {/* Process All Button - Solo visible cuando todos están revisados */}
          {pendingCount === 0 && approvedCount > 0 && (
            <Button
              variant="primary"
              fullWidth
              onClick={handleProcessAll}
              disabled={processing}
              className="py-4 text-lg font-bold shadow-xl"
            >
              {processing ? (
                <>
                  <Loader size={24} className="animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  Procesar {approvedCount} Dispositivo{approvedCount !== 1 ? 's' : ''}
                </>
              )}
            </Button>
          )}

          {/* Mensaje informativo cuando hay pendientes - Minimalista */}
          {pendingCount > 0 && (
            <div className="bg-yellow-50 border border-yellow-300 rounded-lg px-4 py-2.5 flex items-center justify-center gap-2">
              <AlertTriangle size={16} className="text-yellow-600 flex-shrink-0" />
              <p className="text-sm text-yellow-800 font-medium">
                {devices.length - pendingCount} de {devices.length} revisados
              </p>
            </div>
          )}

          {/* Mensaje cuando todos están revisados pero ninguno aprobado */}
          {pendingCount === 0 && approvedCount === 0 && rejectedCount > 0 && (
            <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <XCircle size={20} className="text-gray-600" />
                <p className="font-bold text-gray-900">
                  No hay dispositivos aprobados
                </p>
              </div>
              <p className="text-sm text-gray-700 mb-3">
                Todos los dispositivos fueron rechazados
              </p>
              <Button
                variant="outline"
                fullWidth
                onClick={() => navigate('/home')}
              >
                Volver al Inicio
              </Button>
            </div>
          )}
        </div>
      </main>
    </Layout>
  );
};
