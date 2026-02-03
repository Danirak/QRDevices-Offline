import React, { useEffect, useRef, useState } from 'react';
import { Layout } from '../components/Layout';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Zap, Camera as CameraIcon } from 'lucide-react';
import { apiService } from '../services/apiService';
import { Capacitor } from '@capacitor/core';
import { Html5Qrcode } from 'html5-qrcode';

export const QRScannerScreen: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [flashOn, setFlashOn] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [isNative] = useState(Capacitor.isNativePlatform());
  const [cameraStarted, setCameraStarted] = useState(false);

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
        setErrorMessage('No se pudo acceder a la cámara. Verifica los permisos.');
        setErrorModalOpen(true);
      }
    };

    startScanner();

    return () => {
      // Cleanup
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
      }
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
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
    console.log('🔍 Verificando dispositivo:', cloudId);
    
    try {
      // Verificar que el dispositivo existe en la base de datos
      await apiService.getDevice(cloudId);
      
      // Si existe, navegar a los detalles
      console.log('✅ Dispositivo encontrado, navegando...');
      navigate(`/devices/${cloudId}`);
    } catch (error: any) {
      console.error('❌ Error al verificar dispositivo:', error);
      setErrorMessage(error.message || 'QR es inválido o dispositivo no existe');
      setErrorModalOpen(true);
      
      // Permitir nuevo escaneo después de mostrar error
      setTimeout(() => {
        setScanning(false);
      }, 2000);
    }
  };

  const toggleFlash = () => {
    setFlashOn(!flashOn);
    // Note: Web flash control requires advanced MediaStreamTrack capability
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
              <p className="text-white/60 text-sm">{cameraStarted ? 'Alinea el código dentro del recuadro' : 'Iniciando cámara...'}</p>
              
              {/* Status indicator */}
              {scanning && (
                <div className="mt-4 px-4 py-2 bg-secondary/20 text-secondary rounded-lg">
                  Verificando dispositivo...
                </div>
              )}

              {/* Debug Tools (Only visible in development) */}
              {!isNative && (
                <div className="mt-8 flex gap-4 opacity-70 hover:opacity-100 transition-opacity pointer-events-auto">
                 <button 
                   onClick={() => handleScan('node-pressure-012')} 
                   disabled={scanning}
                   className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/50 disabled:opacity-50"
                 >
                   {scanning ? 'Verificando...' : 'Simulate OK'}
                 </button>
                 <button 
                   onClick={() => handleScan('node-pressure-011')} 
                   disabled={scanning}
                   className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded border border-blue-500/50 disabled:opacity-50"
                 >
                   Simulate N/A
                 </button>
                 <button 
                   onClick={() => handleScan('invalid-id')} 
                   disabled={scanning}
                   className="px-3 py-1 bg-red-500/20 text-red-400 text-xs rounded border border-red-500/50 disabled:opacity-50"
                 >
                   Simulate Error
                 </button>
              </div>
              )}
           </div>
        </div>
      </div>

      {/* Error Modal */}
      {errorModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm p-8 text-center shadow-2xl transform scale-100">
             <h3 className="text-danger font-bold text-xl mb-4 tracking-wide">ERROR</h3>
             <p className="text-gray-600 mb-8 font-medium">{errorMessage}</p>
             <button 
               onClick={() => {
                 setErrorModalOpen(false);
                 navigate('/home');
               }}
               className="text-primary font-bold uppercase tracking-wider text-sm py-2 px-6 hover:bg-primary/5 rounded-lg transition-colors"
             >
               Cerrar
             </button>
          </div>
        </div>
      )}
    </Layout>
  );
};