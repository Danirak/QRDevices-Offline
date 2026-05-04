import React, { useEffect } from 'react';
import { Layout } from '../components/Layout';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { 
  CheckCircle, 
  XCircle, 
  Home as HomeIcon,
  AlertTriangle,
  TrendingUp,
  Package,
  Settings,
  LogOut,
  Users,
  ArrowLeft
} from 'lucide-react';

/**
 * Resultados del procesamiento batch
 */
interface ProcessBatchResults {
  success: string[];
  errors: Array<{ cloudId: string; error: string }>;
  rejected: string[];
  total: number;
}

/**
 * ProcessSummaryScreen - Pantalla de resumen post-procesamiento
 * 
 * Muestra:
 * - Cantidad de dispositivos procesados exitosamente
 * - Cantidad de dispositivos con errores
 * - Cantidad de dispositivos rechazados
 * - Detalle de errores si los hay
 * - Opciones de navegación
 */
export const ProcessSummaryScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, showToast } = useAuth();
  
  // Obtener resultados desde el state de navegación
  const results = location.state as ProcessBatchResults | null;

  useEffect(() => {
    // Si no hay resultados, redirigir a home
    if (!results) {
      console.warn('⚠️ No hay resultados de procesamiento, redirigiendo...');
      navigate('/home', { replace: true });
    }
  }, [results, navigate]);

  if (!results) {
    return null; // Se redirigirá automáticamente
  }

  const { success, errors, rejected, total } = results;
  const successRate = total > 0 ? Math.round((success.length / total) * 100) : 0;

  return (
    <Layout className="bg-white">
      {/* Header */}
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
            <span className="text-xl font-bold">{user ? user.name.charAt(0) : '👤'}</span>
          </div>
          <div>
            <p className="text-white/80 text-sm italic font-light">Hola,</p>
            <p className="text-white text-lg font-medium leading-tight">{user ? user.name : 'Invitado'}</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 py-6 pb-24">
        <div className="max-w-md mx-auto">
          {/* Header Icon */}
          <div className="text-center mb-6">
            {errors.length === 0 && success.length > 0 ? (
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                <CheckCircle size={48} className="text-green-600" />
              </div>
            ) : errors.length > 0 && success.length > 0 ? (
              <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 rounded-full mb-4">
                <AlertTriangle size={48} className="text-yellow-600" />
              </div>
            ) : (
              <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-4">
                <XCircle size={48} className="text-red-600" />
              </div>
            )}
            
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Procesamiento Completado
            </h2>
            <p className="text-gray-600">
              {success.length > 0 && errors.length === 0 && '¡Todos los dispositivos fueron procesados correctamente!'}
              {success.length > 0 && errors.length > 0 && 'Procesamiento completado con algunos errores'}
              {success.length === 0 && errors.length > 0 && 'No se pudieron procesar los dispositivos'}
            </p>
          </div>

          {/* Stats Cards */}
          <div className="space-y-3 mb-6">
            {/* Success Card */}
            <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle size={24} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Procesados</p>
                    <p className="text-2xl font-bold text-gray-800">{success.length}</p>
                  </div>
                </div>
                <TrendingUp size={24} className="text-green-500" />
              </div>
            </div>

            {/* Errors Card */}
            {errors.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-red-500">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                      <XCircle size={24} className="text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Con Errores</p>
                      <p className="text-2xl font-bold text-gray-800">{errors.length}</p>
                    </div>
                  </div>
                  <AlertTriangle size={24} className="text-red-500" />
                </div>
              </div>
            )}

            {/* Rejected Card */}
            {rejected.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-gray-400">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Package size={24} className="text-gray-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Rechazados</p>
                      <p className="text-2xl font-bold text-gray-800">{rejected.length}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Success Rate */}
          <div className="bg-white rounded-xl shadow-md p-5 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-700">Tasa de Éxito</h3>
              <span className={`text-2xl font-bold ${
                successRate === 100 ? 'text-green-600' :
                successRate >= 80 ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {successRate}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${
                  successRate === 100 ? 'bg-green-500' :
                  successRate >= 80 ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${successRate}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {success.length} de {total} dispositivos procesados correctamente
            </p>
          </div>

          {/* Error Details */}
          {errors.length > 0 && (
            <div className="bg-red-50 rounded-xl border-2 border-red-200 p-5 mb-6">
              <div className="flex items-start gap-3 mb-3">
                <AlertTriangle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-red-900 mb-1">
                    Dispositivos con Errores
                  </h3>
                  <p className="text-sm text-red-700">
                    Los siguientes dispositivos no pudieron ser procesados:
                  </p>
                </div>
              </div>
              
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {errors.map((err, idx) => (
                  <div 
                    key={idx}
                    className="bg-white rounded-lg p-3 border border-red-200"
                  >
                    <p className="font-mono font-bold text-sm text-gray-800 mb-1">
                      {err.cloudId}
                    </p>
                    <p className="text-xs text-red-700">
                      {err.error}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Success List (Optional - Collapsible) */}
          {success.length > 0 && (
            <details className="bg-green-50 rounded-xl border-2 border-green-200 p-5 mb-3">
              <summary className="cursor-pointer font-bold text-green-900 flex items-center justify-between">
                <span>Ver dispositivos procesados ({success.length})</span>
                <CheckCircle size={20} className="text-green-600" />
              </summary>
              <div className="mt-3 space-y-1 max-h-60 overflow-y-auto">
                {success.map((cloudId, idx) => (
                  <div 
                    key={idx}
                    className="bg-white rounded-lg px-3 py-2 border border-green-200"
                  >
                    <p className="font-mono text-sm text-gray-800">
                      {cloudId}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          )}

          {/* Rejected List (Optional - Collapsible) */}
          {rejected.length > 0 && (
            <details className="bg-gray-50 rounded-xl border-2 border-gray-200 p-5 mb-6">
              <summary className="cursor-pointer font-bold text-gray-900 flex items-center justify-between">
                <span>Ver dispositivos rechazados ({rejected.length})</span>
                <XCircle size={20} className="text-gray-600" />
              </summary>
              <div className="mt-3 space-y-1 max-h-60 overflow-y-auto">
                {rejected.map((cloudId, idx) => (
                  <div 
                    key={idx}
                    className="bg-white rounded-lg px-3 py-2 border border-gray-200"
                  >
                    <p className="font-mono text-sm text-gray-800">
                      {cloudId}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          )}

          {/* Action Buttons */}
          <div className="pb-4">
            {errors.length > 0 && (
              <button
                onClick={() => {
                  showToast('Funcionalidad de reintento disponible próximamente', 'info');
                }}
                className="w-full py-3 text-sm text-gray-600 hover:text-gray-800 font-medium transition-colors"
              >
                Reintentar dispositivos con errores
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Bottom Nav */}
      <nav className="bg-white border-t border-gray-100 pt-3 pb-10 px-6 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
        <div className="flex justify-around items-center">
          <button 
            onClick={() => navigate('/home')}
            className="flex flex-col items-center gap-1 text-primary"
          >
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
    </Layout>
  );
};
