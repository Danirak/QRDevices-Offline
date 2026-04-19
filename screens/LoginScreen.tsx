import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { authService } from '../services/authService';
import { useAuth } from '../App';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User as UserIcon, Eye, EyeOff, ChevronLeft } from 'lucide-react';
import { Preferences } from '@capacitor/preferences';

export const LoginScreen: React.FC = () => {
  const { login, returnTo, setReturnTo } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Cargar credenciales guardadas al montar el componente
  useEffect(() => {
    const loadSavedCredentials = async () => {
      try {
        const { value: savedEmail } = await Preferences.get({ key: 'savedEmail' });
        const { value: savedPassword } = await Preferences.get({ key: 'savedPassword' });
        const { value: remember } = await Preferences.get({ key: 'rememberMe' });
        
        if (remember === 'true' && savedEmail && savedPassword) {
          setEmail(savedEmail);
          setPassword(savedPassword);
          setRememberMe(true);
        }
      } catch (err) {
        console.log('No hay credenciales guardadas');
      }
    };
    
    loadSavedCredentials();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔷 [LoginScreen] handleLogin iniciado');
    console.log('🔷 [LoginScreen] Email:', email);
    console.log('🔷 [LoginScreen] Password length:', password.length);
    console.log('🔷 [LoginScreen] Remember me:', rememberMe);
    
    setIsLoading(true);
    setError('');
    try {
      console.log('🔷 [LoginScreen] Llamando a authService.login...');
      const user = await authService.login(email, password);
      console.log('🔷 [LoginScreen] Usuario recibido:', user);
      
      // Guardar o eliminar credenciales según el checkbox
      if (rememberMe) {
        console.log('🔷 [LoginScreen] Guardando credenciales...');
        await Preferences.set({ key: 'savedEmail', value: email });
        await Preferences.set({ key: 'savedPassword', value: password });
        await Preferences.set({ key: 'rememberMe', value: 'true' });
      } else {
        console.log('🔷 [LoginScreen] Eliminando credenciales...');
        await Preferences.remove({ key: 'savedEmail' });
        await Preferences.remove({ key: 'savedPassword' });
        await Preferences.remove({ key: 'rememberMe' });
      }
      
      console.log('🔷 [LoginScreen] Llamando a login del contexto...');
      login(user);
      
      // Redirigir a la ruta de origen o a home por defecto
      const destination = returnTo || '/home';
      console.log('🔷 [LoginScreen] Navegando a:', destination);
      setReturnTo(null); // Limpiar returnTo después de usar
      navigate(destination);
    } catch (err) {
      console.error('❌ [LoginScreen] Error en login:', err);
      setError('Credenciales incorrectas. Verifique sus datos.');
    } finally {
      setIsLoading(false);
      console.log('🔷 [LoginScreen] handleLogin finalizado');
    }
  };

  const handleSSO = async () => {
    setIsLoading(true);
    try {
      const user = await authService.loginSSO();
      login(user);
      
      // Redirigir a la ruta de origen o a home por defecto
      const destination = returnTo || '/home';
      setReturnTo(null); // Limpiar returnTo después de usar
      navigate(destination);
    } catch (err) {
      setError('Error en SSO');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout hideStatusBar className="bg-primary">
      {/* Botón de retroceso */}
      <button 
        onClick={() => navigate('/home')}
        className="absolute top-12 left-6 w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all z-50"
      >
        <ChevronLeft size={24} />
      </button>

      <div className="flex-1 flex flex-col px-8 py-12 relative">
        {/* Background Accents */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/20 to-transparent"></div>

        <div className="flex-1 flex flex-col items-center justify-center z-10">
          {/* Logo Area */}
          <div className="w-32 h-32 mb-10 rounded-3xl overflow-hidden shadow-2xl relative">
             <div className="bg-secondary h-3/4 w-full flex flex-col items-center justify-center pt-2">
                <h1 className="text-white text-4xl font-bold tracking-tighter">SQM</h1>
                <span className="text-tertiary text-sm font-bold italic uppercase tracking-tighter">QR Device</span>
             </div>
             <div className="bg-tertiary h-1/4 w-full"></div>
             {/* Curve decoration */}
             <div className="absolute top-[68%] -left-[10%] w-[120%] h-[20%] bg-white rounded-[100%] transform -rotate-3"></div>
          </div>

          <h2 className="text-white text-xl font-medium mb-8">Acceder</h2>

          {/* SSO Button */}
          <button 
            onClick={handleSSO}
            disabled={isLoading}
            className="w-full py-3.5 px-6 rounded-full bg-[#572C9F] border border-white/20 text-white font-medium hover:bg-opacity-90 active:scale-95 transition-all shadow-lg flex items-center justify-center gap-3 relative overflow-hidden group"
          >
             <div className="w-2 h-2 rounded-full border border-white"></div>
             <span>Cuenta SQM</span>
          </button>

          {/* Divider */}
          <div className="flex items-center w-full my-8 opacity-60">
            <div className="h-px bg-white flex-1"></div>
            <span className="px-3 text-white text-xs">o</span>
            <div className="h-px bg-white flex-1"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="w-full space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/70">
                <Mail size={20} />
              </div>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/10 border border-white/40 text-white placeholder-white/60 rounded-lg py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition-all"
                placeholder="Correo"
              />
            </div>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/70">
                <Lock size={20} />
              </div>
              <input 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/10 border border-white/40 text-white placeholder-white/60 rounded-lg py-3 pl-10 pr-12 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition-all"
                placeholder="Contraseña"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/70 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Checkbox Recordar */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-white/40 bg-white/10 text-secondary focus:ring-2 focus:ring-secondary cursor-pointer"
              />
              <label 
                htmlFor="rememberMe" 
                className="text-white/80 text-sm cursor-pointer select-none"
              >
                Recordar credenciales
              </label>
            </div>

            {error && <p className="text-red-300 text-xs text-center">{error}</p>}

            <Button 
              type="submit" 
              variant="secondary" 
              fullWidth 
              isLoading={isLoading}
              className="mt-6 font-bold shadow-xl"
            >
              INICIAR SESIÓN
            </Button>
          </form>

          <button className="mt-6 text-white/70 text-sm hover:text-white underline decoration-transparent hover:decoration-white transition-all">
            ¿Olvidaste tu contraseña?
          </button>
        </div>
        
        <div className="text-center text-white/20 text-xs mt-4">v1.0.2</div>
      </div>
    </Layout>
  );
};