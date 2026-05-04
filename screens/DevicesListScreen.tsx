import React from 'react';
import { Layout } from '../components/Layout';
import { ArrowLeft, Home as HomeIcon, Users, Settings, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';

export const DevicesListScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  return (
    <Layout className="bg-background">
      <header className="bg-primary pb-8 pt-12 px-6 rounded-b-[2.5rem] shadow-lg relative z-10">
        <button 
          onClick={() => navigate('/home')}
          className="absolute top-12 left-6 w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all"
        >
          <ArrowLeft size={24} />
        </button>
        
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
      <div className="p-8 text-center text-gray-500 mt-10">
         <p>Lista de dispositivos (Placeholder)</p>
      </div>

      {/* Bottom Nav */}
      <nav className="bg-white border-t border-gray-100 pt-3 pb-10 px-6 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
        <div className="flex justify-around items-center">
          <button 
            onClick={() => navigate('/home')}
            className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary transition-colors"
          >
            <HomeIcon size={24} />
            <span className="text-[10px] font-medium">Inicio</span>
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
    </Layout>
  );
};