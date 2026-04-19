import React, { useEffect, useRef, useState } from 'react';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { ChevronLeft, MapPin, X } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { Html5Qrcode } from 'html5-qrcode';
import { localStorageService } from '../services/localStorageService';
import { Coordinates } from '../types';

export const QRScannerScreen: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [scanning, setScanning] = useState(false);
  const [isNative] = useState(Capacitor.isNativePlatform());
  const [cameraStarted, setCameraStarted] = useState(false);
  
  // Estados para modal de confirmación (modo offline)
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [scannedCloudId, setScannedCloudId] = useState('');
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [existingDeviceId, setExistingDeviceId] = useState<string | null>(null);

  // Initialize Scanner
  useEffect(() => {
    const startScanner = async () => {
      try {
        const html5QrCode = new Html5Qrcode('qr-reader');
        scannerRef.current = html5QrCode;
        
        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            console.log('✅ QR Detectado:', decodedText);
            handleScan(decodedText);
          },
          (errorMessage) => {
            // Ignorar errores de escaneo continuo
          }
        );
        
        setCameraStarted(true);
        console.log('✅ Escáner QR iniciado');
      } catch (err) {
        console.error('❌ Error al iniciar escáner:', err);
        setCameraStarted(false);
        // No mostrar modal de error, solo mensaje en consola
        // El usuario puede usar los botones de simulación en modo desarrollo
        console.warn('💡 Usa los botones de simulación en la parte inferior para probar');
      }
    };

    startScanner();

    return () => {
      // Cleanup - solo detener si el scanner está corriendo
      const stopScanner = async () => {
        if (scannerRef.current) {
          try {
            const state = await scannerRef.current.getState();
            if (state === 2) { // 2 = SCANNING state
              await scannerRef.current.stop();
              console.log('✅ Scanner detenido correctamente');
            }
          } catch (err) {
            // Ignorar errores al detener
            console.log('ℹ️ Scanner ya estaba detenido');
          }
        }
      };
      
      stopScanner();
      
      if (stream) {
        stream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startWebCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.warn("Camera access denied or unavailable", err);
    }
  };

  const handleScan = async (cloudId: string) => {
    if (scanning) return;
    
    setScanning(true);
    console.log('� [OFFLINE] QR Escaneado:', cloudId);
    
    // Guardar el cloudId escaneado
    setScannedCloudId(cloudId);
        // Verificar si ya existe un dispositivo con el mismo cloudId
    const existingDevices = await localStorageService.getDevices();
    const duplicate = existingDevices.find(d => d.cloudId === cloudId);
    
    if (duplicate) {
      console.log('⚠️ Dispositivo duplicado encontrado:', duplicate.id);
      setExistingDeviceId(duplicate.id);
    } else {
      setExistingDeviceId(null);
    }
        // Obtener ubicación GPS actual
    setLoadingLocation(true);
    try {
      console.log('🌍 Obteniendo ubicación GPS...');
      
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      });
      
      const coords: Coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      };
      
      setCurrentLocation(coords);
      console.log('✅ Ubicación obtenida:', coords);
      
      // Mostrar modal de confirmación
      setConfirmModalOpen(true);
      setLoadingLocation(false);
      setScanning(false);
    } catch (error: any) {
      // GPS no disponible (esperado en HTTP sin SSL)
      console.warn('⚠️ GPS no disponible (requiere HTTPS):', error.message);
      
      // Usar coordenadas fallback si GPS falla
      const fallbackCoords: Coordinates = {
        latitude: -20.2123,
        longitude: -69.7833
      };
      
      setCurrentLocation(fallbackCoords);
      console.log('📍 Usando coordenadas de ejemplo -', 
        'En producción con HTTPS se obtendrá GPS real');
      
      setConfirmModalOpen(true);
      setLoadingLocation(false);
      setScanning(false);
    }
  };
  
  const handleSaveOffline = async () => {
    if (!currentLocation) return;
    
    // Validar coordenadas antes de guardar
    if (Math.abs(currentLocation.latitude) > 90 || Math.abs(currentLocation.longitude) > 180) {
      console.error('❌ Coordenadas inválidas:', currentLocation);
      showToast('Coordenadas GPS inválidas. Intenta nuevamente.', 'error');
      setConfirmModalOpen(false);
      setCurrentLocation(null);
      setScanning(false);
      return;
    }
    
    setSaving(true);
    try {
      console.log('💾 Guardando dispositivo offline...');
      
      // Si existe un duplicado, eliminarlo primero
      if (existingDeviceId) {
        console.log('🔄 Reemplazando dispositivo existente:', existingDeviceId);
        await localStorageService.deleteDevice(existingDeviceId);
      }
      
      // Guardar el nuevo dispositivo
      await localStorageService.saveDevice({
        cloudId: scannedCloudId,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude
      });
      
      console.log('✅ Dispositivo guardado localmente');
      
      const action = existingDeviceId ? 'actualizado' : 'guardado';
      showToast(`Dispositivo ${action} correctamente`, 'success');
      
      // Cerrar modal y volver a home
      setConfirmModalOpen(false);
      setSaving(false);
      setExistingDeviceId(null);
      navigate('/home');
    } catch (error: any) {
      console.error('❌ Error guardando:', error);
      showToast('Error al guardar el dispositivo', 'error');
      setSaving(false);
    }
  };
  
  const handleCancelScan = () => {
    console.log('❌ Escaneo cancelado');
    setConfirmModalOpen(false);
    setScannedCloudId('');
    setCurrentLocation(null);
    setExistingDeviceId(null);
  };



  return (
    <Layout hideStatusBar className="bg-black">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 w-full z-20 pt-12 px-6 pb-4 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
        <button 
          onClick={() => navigate('/home')}
          className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold italic tracking-wide text-white">
          <span className="text-secondary not-italic">SQM</span> QR Devices
        </h1>
        <div className="w-10"></div>
      </div>

      {/* Camera View */}
      <div className="relative flex-1 bg-gray-900 flex flex-col overflow-hidden">
        {/* QR Reader Container */}
        <div id="qr-reader" className="absolute inset-0 w-full h-full"></div>
        
        {/* Overlay Mask */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
           {/* Top mask */}
           <div className="w-full flex-1 bg-black/60 backdrop-blur-[2px]"></div>
           
           <div className="flex w-full">
             <div className="bg-black/60 backdrop-blur-[2px] flex-1"></div>
             
             {/* Scanner Box */}
             <div className="relative w-72 h-72 border-0">
               {/* Corners */}
               <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-primary rounded-tl-3xl"></div>
               <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-primary rounded-tr-3xl"></div>
               <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-primary rounded-bl-3xl"></div>
               <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-primary rounded-br-3xl"></div>
               
               {/* Animated Line */}
               <div className="absolute top-0 left-0 w-full h-1 bg-secondary shadow-[0_0_15px_rgba(156,203,59,0.8)] animate-scan-line opacity-80"></div>
             </div>

             <div className="bg-black/60 backdrop-blur-[2px] flex-1"></div>
           </div>
           
           {/* Bottom mask */}
           <div className="w-full flex-1 bg-black/60 backdrop-blur-[2px] flex flex-col items-center pt-8">
              <h2 className="text-white text-lg font-bold mb-2">Escanear QR</h2>
              <p className="text-white/60 text-sm">
                {cameraStarted 
                  ? 'Alinea el código dentro del recuadro' 
                  : 'Cámara no disponible en navegador (requiere HTTPS)'}
              </p>
              
              {!cameraStarted && !isNative && (
                <p className="text-yellow-400 text-xs mt-2 max-w-xs text-center">
                  💡 Usa los botones de simulación abajo o prueba en la app móvil
                </p>
              )}
              
              {/* Status indicator */}
              {loadingLocation && (
                <div className="mt-4 px-4 py-2 bg-secondary/20 text-secondary rounded-lg">
                  Obteniendo ubicación GPS...
                </div>
              )}

              {/* Debug Tools (Only visible in development) */}
              {!isNative && (
                <div className="mt-8 flex gap-3 opacity-70 hover:opacity-100 transition-opacity pointer-events-auto">
                 <button 
                   onClick={() => handleScan('node-pressure-012')} 
                   disabled={scanning || loadingLocation}
                   className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/50 disabled:opacity-50"
                 >
                   Sim QR-012
                 </button>
                 <button 
                   onClick={() => handleScan('node-sensor-099')} 
                   disabled={scanning || loadingLocation}
                   className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded border border-blue-500/50 disabled:opacity-50"
                 >
                   Sim QR-099
                 </button>
                 <button 
                   onClick={() => handleScan('test-device-' + Date.now())} 
                   disabled={scanning || loadingLocation}
                   className="px-3 py-1 bg-purple-500/20 text-purple-400 text-xs rounded border border-purple-500/50 disabled:opacity-50"
                 >
                   Sim Random
                 </button>
              </div>
              )}
           </div>
        </div>
      </div>

      {/* Modal de Confirmación (Modo Offline) */}
      {confirmModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md px-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl transform scale-100 overflow-hidden">
            {/* Header del modal */}
            <div className="bg-primary px-6 py-4 relative">
              <button 
                onClick={handleCancelScan}
                disabled={saving}
                className="absolute top-4 right-4 w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-white hover:bg-white/20 active:scale-95 transition-all disabled:opacity-50"
              >
                <X size={20} />
              </button>
              <h3 className="text-white font-bold text-lg">Dispositivo Escaneado</h3>
              <p className="text-white/70 text-sm mt-1">Modo Offline</p>
            </div>
            
            {/* Contenido del modal */}
            <div className="p-6 space-y-4">
              {/* ID del QR */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Código QR</h4>
                <p className="text-gray-800 font-mono font-bold text-lg break-all">{scannedCloudId}</p>
              </div>
              
              {/* Ubicación GPS */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin size={16} className="text-secondary" />
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ubicación GPS</h4>
                </div>
                {currentLocation ? (
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Latitud:</span>
                      <span className="font-mono font-semibold text-gray-800">{currentLocation.latitude.toFixed(6)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Longitud:</span>
                      <span className="font-mono font-semibold text-gray-800">{currentLocation.longitude.toFixed(6)}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">Obteniendo ubicación...</p>
                )}
              </div>
              
              {/* Nota informativa - solo si hay duplicado */}
              {existingDeviceId && (
                <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                  <p className="text-xs font-medium text-yellow-800">
                    ⚠️ Este dispositivo ya fue escaneado anteriormente. Al guardar, se reemplazará la ubicación anterior con la nueva.
                  </p>
                </div>
              )}
            </div>
            
            {/* Botones de acción */}
            <div className="px-6 pb-6 grid grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                onClick={handleCancelScan}
                disabled={saving}
                className="font-semibold"
              >
                Cancelar
              </Button>
              <Button 
                variant="secondary" 
                onClick={handleSaveOffline}
                isLoading={saving}
                disabled={!currentLocation || saving}
                className="font-semibold"
              >
                {existingDeviceId ? 'Reemplazar' : 'Guardar'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};