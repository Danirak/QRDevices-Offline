import React from 'react';
import { Layout } from '../components/Layout';
import { Users, UserPlus, Shield, Home as HomeIcon, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../App';
import { useNavigate } from 'react-router-dom';

/**
 * UsersScreen - Pantalla de gestión de usuarios (solo admins)
 * 
 * Placeholder para FASE futura de gestión de usuarios.
 * Solo accesible para usuarios con role === 'admin'.
 * 
 * Funcionalidades futuras:
 * - Listar usuarios existentes
 * - Crear nuevos usuarios
 * - Editar/eliminar usuarios
 * - Asignar roles (admin/user)
 * - Resetear contraseñas
 */
export const UsersScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  return (
    <Layout title="Gestión de Usuarios" showBackButton>
      <main className="flex-1 bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-4">
            <Shield size={40} className="text-primary" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Gestión de Usuarios
          </h2>
          
          <p className="text-gray-600 mb-6">
            Esta funcionalidad estará disponible en una fase posterior del desarrollo.
          </p>
          
          <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2">
            <div className="flex items-start gap-3">
              <Users size={20} className="text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-gray-800">Listar usuarios</p>
                <p className="text-xs text-gray-500">Ver todos los usuarios del sistema</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <UserPlus size={20} className="text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-gray-800">Crear usuarios</p>
                <p className="text-xs text-gray-500">Agregar nuevos usuarios y asignar roles</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Shield size={20} className="text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-gray-800">Gestionar permisos</p>
                <p className="text-xs text-gray-500">Editar roles y permisos de acceso</p>
              </div>
            </div>
          </div>
          
          <p className="text-xs text-gray-400 mt-6">
            🔒 Acceso exclusivo para administradores
          </p>
        </div>
      </main>

      {/* Bottom Nav */}
      <nav className="bg-white border-t border-gray-100 pt-3 pb-6 px-6 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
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
              className="flex flex-col items-center gap-1 text-primary"
            >
              <Users size={24} strokeWidth={2.5} />
              <span className="text-[10px] font-bold">Usuarios</span>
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
