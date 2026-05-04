import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { useAuth } from '../App';
import { useNavigate } from 'react-router-dom';
import { QrCode, List, Info, Home as HomeIcon, Settings, LogOut, Trash2, X, AlertTriangle, Users } from 'lucide-react';
import { localStorageService } from '../services/localStorageService';
import { LocalDevice } from '../types';

export const HomeScreen: React.FC = () => {
  const { user, logout, setReturnTo, showToast } = useAuth();
  const navigate = useNavigate();
  
  // Estados para la lista local
  const [localDevices, setLocalDevices] = useState<LocalDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteAllModalOpen, setDeleteAllModalOpen] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState<LocalDevice | null>(null);
  const [deleting, setDeleting] = useState(false);
  
  // Cargar dispositivos locales al montar
  useEffect(() => {
    loadLocalDevices();
  }, []);
  
  const loadLocalDevices = async () => {
    setLoading(true);
    try {
      const devices = await localStorageService.getDevices();
      setLocalDevices(devices);
      console.log('✅ Dispositivos locales cargados:', devices.length);
    } catch (error) {
      console.error('❌ Error cargando dispositivos:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteDevice = async (device: LocalDevice) => {
    setDeviceToDelete(device);
    setDeleteModalOpen(true);
  };
  
  const confirmDeleteDevice = async () => {
    if (!deviceToDelete || deleting) return;
    
    setDeleting(true);
    try {
      await localStorageService.deleteDevice(deviceToDelete.id);
      console.log('✅ Dispositivo eliminado:', deviceToDelete.cloudId);
      showToast('Dispositivo eliminado', 'success');
      await loadLocalDevices();
      setDeleteModalOpen(false);
      setDeviceToDelete(null);
    } catch (error) {
      console.error('❌ Error eliminando dispositivo:', error);
      showToast('Error al eliminar dispositivo', 'error');
    } finally {
      setDeleting(false);
    }
  };
  
  const handleDeleteAll = () => {
    setDeleteAllModalOpen(true);
  };
  
  const confirmDeleteAll = async () => {
    if (deleting) return;
    
    setDeleting(true);
    try {
      const count = localDevices.length;
      await localStorageService.clearAll();
      console.log('✅ Todos los dispositivos eliminados');
      showToast(`${count} dispositivo${count !== 1 ? 's' : ''} eliminado${count !== 1 ? 's' : ''}`, 'success');
      await loadLocalDevices();
      setDeleteAllModalOpen(false);
    } catch (error) {
      console.error('❌ Error eliminando todos:', error);
      showToast('Error al eliminar dispositivos', 'error');
    } finally {
      setDeleting(false);
    }
  };
  
  const handleProcess = () => {
    console.log('🔄 Iniciando procesamiento de dispositivos offline...');
    
    // Verificar autenticación
    if (!user) {
      console.log('⚠️ Usuario no autenticado, redirigiendo a login...');
      // Guardar ruta de destino para volver después del login
      setReturnTo('/process/review');
      navigate('/login');
    } else {
      console.log('✅ Usuario autenticado, procediendo a revisión...');
      // Usuario ya autenticado, ir directo a la pantalla de revisión
      navigate('/process/review');
    }
  };

  return (
    <Layout className="bg-white">
      {/* Header */}
      <header className="bg-primary pb-8 pt-12 px-6 rounded-b-[2.5rem] shadow-lg relative z-10">
        <div className="flex flex-col items-center justify-center mb-6">
          <h1 className="text-2xl font-bold italic tracking-wide text-white">
            <span className="text-secondary not-italic">SQM</span> QR Devices
          </h1>
        </div>
        
        <div className="flex items-center gap-4 mt-2">
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-sm border border-white/10">
            <span className="text-xl font-bold">{user ? user.name.charAt(0) : '👤'}</span>
          </div>
          <div>
            <p className="text-white/80 text-sm italic font-light">Hola,</p>
            <p className="text-white text-lg font-medium leading-tight">{user ? user.name : 'Invitado'}</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-6 pt-6 pb-4 relative overflow-y-auto">
        {/* Decorative background blobs */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-secondary/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Botones principales - tamaño reducido */}
        <div className="grid grid-cols-2 gap-4 w-full mb-6">
          <button 
            onClick={() => navigate('/scan')}
            className="group flex flex-col items-center justify-center h-32 bg-primary rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 p-3 relative overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-2 group-hover:bg-white/30 transition-colors backdrop-blur-sm">
                <QrCode className="text-white" size={24} />
             </div>
             <span className="text-white font-medium text-sm text-center">Escanear QR</span>
          </button>

          <button 
            onClick={() => navigate('/devices')}
            className="group flex flex-col items-center justify-center h-32 bg-primary rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 p-3 relative overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-2 group-hover:bg-white/30 transition-colors backdrop-blur-sm">
                <List className="text-white" size={24} />
             </div>
             <span className="text-white font-medium text-sm text-center">Dispositivos</span>
          </button>
        </div>
        
        {/* Sección de dispositivos offline */}
        <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-primary/90 px-4 py-3 flex items-center justify-between">
            <div>
              <h2 className="text-white font-bold text-sm">Dispositivos Offline</h2>
              <p className="text-white/70 text-xs mt-0.5">
                {loading ? 'Cargando...' : `${localDevices.length} ${localDevices.length === 1 ? 'dispositivo' : 'dispositivos'}`}
              </p>
            </div>
            {localDevices.length > 0 && (
              <div className="flex gap-2">
                <button
                  onClick={handleDeleteAll}
                  className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-medium rounded-lg transition-all active:scale-95"
                  title="Borrar todos"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
          
          {/* Lista scrolleable */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : localDevices.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-gray-400">
                <QrCode size={32} className="mb-2 opacity-50" />
                <p className="text-sm font-medium">No hay dispositivos escaneados</p>
                <p className="text-xs mt-1">Usa el escáner QR para agregar</p>
              </div>
            ) : (
              localDevices.map((device) => (
                <div 
                  key={device.id} 
                  className="bg-gray-50 rounded-xl p-3 border border-gray-200 hover:border-primary/30 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-800 text-sm truncate">{device.cloudId}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(device.scannedAt).toLocaleDateString('es-CL', { 
                        day: '2-digit', 
                        month: 'short', 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 font-mono">
                      {device.latitude.toFixed(4)}, {device.longitude.toFixed(4)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteDevice(device)}
                    className="w-9 h-9 flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-500 rounded-lg transition-all active:scale-95 flex-shrink-0"
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
          
          {/* Botón Procesar */}
          {localDevices.length > 0 && (
            <div className="p-3 bg-gray-50 border-t border-gray-200">
              <Button
                variant="secondary"
                fullWidth
                onClick={handleProcess}
                className="font-bold shadow-lg"
              >
                Procesar Dispositivos ({localDevices.length})
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Nav */}
      <nav className="bg-white border-t border-gray-100 pt-3 pb-10 px-6 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
        <div className="flex justify-around items-center">
          <button className="flex flex-col items-center gap-1 text-primary">
            <HomeIcon size={24} strokeWidth={2.5} />
            <span className="text-[10px] font-bold">Inicio</span>
          </button>
          
          {/* Botón Usuarios - Solo visible para admins */}
          {user?.role === 'admin' && (
            <button 
              onClick={() => navigate('/users')}
              className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary transition-colors"
            >
              <Users size={24} />
              <span className="text-[10px] font-medium">Usuarios</span>
            </button>
          )}
          
          <button 
            onClick={() => navigate('/settings')}
            className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary transition-colors"
          >
            <Settings size={24} />
            <span className="text-[10px] font-medium">Ajustes</span>
          </button>
          <button 
            onClick={() => {
              if (user) {
                logout();
              } else {
                navigate('/login');
              }
            }}
            className="flex flex-col items-center gap-1 text-gray-400 hover:text-danger transition-colors"
          >
            <LogOut size={24} />
            <span className="text-[10px] font-medium">{user ? 'Salir' : 'Entrar'}</span>
          </button>
        </div>
      </nav>
      
      {/* Modal: Confirmar eliminación individual */}
      {deleteModalOpen && deviceToDelete && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6">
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
                ¿Estás seguro de eliminar este dispositivo?
              </p>
              <div className="bg-gray-50 rounded-lg p-3 mb-4 border border-gray-200">
                <p className="font-mono font-bold text-gray-800">{deviceToDelete.cloudId}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(deviceToDelete.scannedAt).toLocaleString('es-CL')}
                </p>
              </div>
              <p className="text-xs text-gray-500">
                Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="px-6 pb-6 grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => setDeleteModalOpen(false)} disabled={deleting}>
                Cancelar
              </Button>
              <Button variant="danger" onClick={confirmDeleteDevice} isLoading={deleting}>
                Eliminar
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Modal: Confirmar borrar todos */}
      {deleteAllModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="bg-red-500 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="text-white" size={24} />
                <h3 className="text-white font-bold">Borrar Todos</h3>
              </div>
              <button 
                onClick={() => setDeleteAllModalOpen(false)}
                className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center text-white hover:bg-white/30"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6">
              <p className="text-gray-700 mb-4">
                ¿Estás seguro de eliminar <strong>todos los {localDevices.length} dispositivos</strong>?
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <p className="text-red-800 text-sm font-medium">
                  ⚠️ Esta acción eliminará todos los dispositivos escaneados offline.
                </p>
              </div>
              <p className="text-xs text-gray-500">
                Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="px-6 pb-6 grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => setDeleteAllModalOpen(false)} disabled={deleting}>
                Cancelar
              </Button>
              <Button variant="danger" onClick={confirmDeleteAll} isLoading={deleting}>
                Borrar Todos
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};