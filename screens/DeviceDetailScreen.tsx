import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { apiService } from '../services/apiService';
import { calculateDistance, formatDistance } from '../utils/distance';
import { useParams, useNavigate } from 'react-router-dom';
import { Device, Coordinates } from '../types';
import { MapPin, ArrowLeft } from 'lucide-react';
import { useAuth } from '../App';

export const DeviceDetailScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [device, setDevice] = useState<Device | null>(null);
  const [currentLoc, setCurrentLoc] = useState<Coordinates | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  useEffect(() => {
    const init = async () => {
      if (!id) return;
      try {
        setLoading(true);
        // 1. Fetch Device Data
        const deviceData = await apiService.getDevice(id);
        setDevice(deviceData);

        // 2. Get Current Location
        if ("geolocation" in navigator) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const coords = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
              };
              setCurrentLoc(coords);

              // 3. Calc Distance if device has stored location
              if (deviceData.latitude !== null && deviceData.longitude !== null) {
                const dist = calculateDistance(
                  { latitude: deviceData.latitude, longitude: deviceData.longitude },
                  coords
                );
                setDistance(dist);
              }
            },
            (error) => {
              console.error("GPS Error", error);
              // Fallback for demo if GPS fails/denied
              const fallbackCoords = { latitude: -20.2123, longitude: -69.7833 };
              setCurrentLoc(fallbackCoords);
              
              // Calculate distance with fallback coords if device has stored location
              if (deviceData.latitude !== null && deviceData.longitude !== null) {
                const dist = calculateDistance(
                  { latitude: deviceData.latitude, longitude: deviceData.longitude },
                  fallbackCoords
                );
                setDistance(dist);
              }
            }
          );
        }
      } catch (e) {
        console.error(e);
        navigate('/scan'); // Go back on error
      } finally {
        setLoading(false);
      }
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSave = async () => {
    if (!device || !currentLoc) return;
    setSaving(true);
    try {
      await apiService.updateDeviceLocation(device.cloudId, currentLoc.latitude, currentLoc.longitude);
      setSaving(false);
      setSuccessModalOpen(true);
      
      // Cerrar modal y navegar después de 2 segundos
      setTimeout(() => {
        setSuccessModalOpen(false);
        navigate('/home');
      }, 2000);
    } catch (e) {
      setSaving(false);
      alert("Error guardando ubicación");
    }
  };

  if (loading || !device) {
    return (
      <Layout className="bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
           <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
           <p className="text-gray-500 font-medium">Cargando datos...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout className="bg-background">
      {/* Header */}
      <header className="bg-primary pb-8 pt-12 px-6 rounded-b-[2.5rem] shadow-lg relative z-10">
        <div className="flex flex-col items-center justify-center mb-6">
          <h1 className="text-2xl font-bold italic tracking-wide text-white">
            <span className="text-secondary not-italic">SQM</span> QR Devices
          </h1>
        </div>
        
        <div className="flex items-center gap-4 mt-2">
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-sm border border-white/10">
            <span className="text-xl font-bold">{user?.name.charAt(0)}</span>
          </div>
          <div>
            <p className="text-white/80 text-sm italic font-light">Hola,</p>
            <p className="text-white text-lg font-medium leading-tight">{user?.name}</p>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-6 space-y-5">
        
        {/* Device Info Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border-2 border-primary/20">
          <h2 className="text-primary font-bold text-lg text-center mb-6">Información del Dispositivo</h2>
          <div className="space-y-4 text-sm">
            <InfoRow label="ID Nube" value={device.cloudId} />
            <InfoRow label="Nombre" value={device.name} />
            <InfoRow label="Sector" value={device.sector} />
            <InfoRow label="Latitud" value={device.latitude} />
            <InfoRow label="Longitud" value={device.longitude} />
          </div>
        </div>

        {/* Current Location Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border-2 border-secondary/40">
          <div className="flex items-center gap-2 mb-4">
            <MapPin size={20} className="text-secondary" />
            <h2 className="text-secondary font-bold text-lg">Ubicación actual</h2>
          </div>
          
          <div className="space-y-3 text-sm px-2">
            <InfoRow label="Latitud" value={currentLoc?.latitude} />
            <InfoRow label="Longitud" value={currentLoc?.longitude} />
          </div>

          <div className="mt-8 mb-2 text-center">
             <p className="text-lg text-gray-800">
               <span className="font-bold">Diferencia: </span>
               <span className={`${distance !== null && distance > 100 ? 'text-red-500' : 'text-gray-600'}`}>
                 {distance !== null ? formatDistance(distance) : 'N/A'}
               </span>
             </p>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-4 pt-2 pb-6">
           <Button 
             variant="secondary" 
             onClick={handleSave} 
             isLoading={saving}
             className="font-semibold shadow-lg"
           >
             Guardar
           </Button>
           <Button 
             variant="danger" 
             onClick={() => navigate('/home')}
             disabled={saving}
             className="font-semibold shadow-lg"
           >
             Cancelar
           </Button>
        </div>

      </main>

      {/* Success Modal */}
      {successModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm p-8 text-center shadow-2xl transform scale-100">
             <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
               <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
               </svg>
             </div>
             <h3 className="text-green-600 font-bold text-xl mb-4 tracking-wide">¡ÉXITO!</h3>
             <p className="text-gray-600 mb-2 font-medium">Ubicación guardada correctamente</p>
          </div>
        </div>
      )}
    </Layout>
  );
};

const InfoRow: React.FC<{label: string, value: string | number | null | undefined}> = ({label, value}) => (
  <div className="flex justify-between items-baseline">
    <span className="font-bold text-gray-700 w-1/3">{label}:</span>
    <span className="text-gray-500 w-2/3 text-right truncate font-mono">
      {value !== null && value !== undefined ? value : "N/A"}
    </span>
  </div>
);