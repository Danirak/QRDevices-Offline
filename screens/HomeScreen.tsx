import React from 'react';
import { Layout } from '../components/Layout';
import { useAuth } from '../App';
import { useNavigate } from 'react-router-dom';
import { QrCode, List, Info, Home as HomeIcon, Settings, LogOut } from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
            <span className="text-xl font-bold">{user?.name.charAt(0)}</span>
          </div>
          <div>
            <p className="text-white/80 text-sm italic font-light">Hola,</p>
            <p className="text-white text-lg font-medium leading-tight">{user?.name}</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-6 pt-8 pb-4 relative overflow-y-auto">
        {/* Decorative background blobs */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-secondary/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="grid grid-cols-2 gap-5 w-full mb-8">
          <button 
            onClick={() => navigate('/scan')}
            className="group flex flex-col items-center justify-center aspect-square bg-primary rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-200 active:scale-95 p-4 relative overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mb-3 group-hover:bg-white/30 transition-colors backdrop-blur-sm">
                <QrCode className="text-white" size={32} />
             </div>
             <span className="text-white font-medium text-center">Escanear QR</span>
          </button>

          <button 
            onClick={() => navigate('/devices')}
            className="group flex flex-col items-center justify-center aspect-square bg-primary rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-200 active:scale-95 p-4 relative overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mb-3 group-hover:bg-white/30 transition-colors backdrop-blur-sm">
                <List className="text-white" size={32} />
             </div>
             <span className="text-white font-medium text-center">Dispositivos</span>
          </button>
        </div>

        {/* System Status */}
        <div className="mt-auto mb-4 w-full">
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 shadow-sm flex items-start gap-3">
            <Info size={18} className="text-gray-400 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Estado del Sistema</h3>
              <p className="text-sm text-gray-600">Todos los servicios operativos.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Nav */}
      <nav className="bg-white border-t border-gray-100 pt-3 pb-6 px-6 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
        <div className="flex justify-around items-center">
          <button className="flex flex-col items-center gap-1 text-primary">
            <HomeIcon size={24} strokeWidth={2.5} />
            <span className="text-[10px] font-bold">Inicio</span>
          </button>
          <button 
            onClick={() => navigate('/settings')}
            className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary transition-colors"
          >
            <Settings size={24} />
            <span className="text-[10px] font-medium">Ajustes</span>
          </button>
          <button 
            onClick={logout}
            className="flex flex-col items-center gap-1 text-gray-400 hover:text-danger transition-colors"
          >
            <LogOut size={24} />
            <span className="text-[10px] font-medium">Salir</span>
          </button>
        </div>
      </nav>
    </Layout>
  );
};