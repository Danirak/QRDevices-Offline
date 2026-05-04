import React, { useState, useEffect } from 'react';
import { Settings, Wifi, Save, RefreshCw, Search, Home as HomeIcon, Users, LogOut, ArrowLeft } from 'lucide-react';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { getServerIP, setServerIP } from '../constants';
import { Capacitor } from '@capacitor/core';
import { discoverServer } from '../utils/serverDiscovery';
import { useAuth } from '../App';
import { useNavigate } from 'react-router-dom';

export function SettingsScreen() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [serverIP, setServerIPState] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const isNative = Capacitor.isNativePlatform();

  useEffect(() => {
    loadCurrentIP();
  }, []);

  const loadCurrentIP = async () => {
    try {
      const currentIP = await getServerIP();
      setServerIPState(currentIP);
    } catch (error) {
      console.error('Error loading IP:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!serverIP.trim()) {
      setMessage('❌ La IP no puede estar vacía');
      return;
    }

    // Validación básica de formato IP
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(serverIP)) {
      setMessage('❌ Formato de IP inválido (ej: 192.168.1.100)');
      return;
    }

    setIsSaving(true);
    setMessage('');

    try {
      await setServerIP(serverIP);
      setMessage('✅ IP del servidor actualizada correctamente');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving IP:', error);
      setMessage('❌ Error al guardar la configuración');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    if (!serverIP.trim()) {
      setMessage('❌ Ingresa una IP primero');
      return;
    }

    setMessage('🔄 Probando conexión...');

    try {
      const response = await fetch(`http://${serverIP}:3000/api/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        setMessage('✅ Conexión exitosa al servidor');
      } else {
        setMessage('⚠️ El servidor respondió pero con error');
      }
    } catch (error) {
      setMessage('❌ No se pudo conectar al servidor. Verifica la IP y que estés en la misma red WiFi.');
    }
  };

  const handleAutoDiscover = async () => {
    setIsSearching(true);
    setMessage('');

    try {
      const result = await discoverServer((progress) => {
        setMessage(progress);
      });

      if (result.found && result.ip) {
        setServerIPState(result.ip);
        await setServerIP(result.ip);
        setMessage(`✅ ${result.message} - IP configurada automáticamente`);
      } else {
        setMessage(result.message);
      }
    } catch (error) {
      console.error('Error en auto-descubrimiento:', error);
      setMessage('❌ Error durante la búsqueda automática');
    } finally {
      setIsSearching(false);
    }
  };

  if (!isNative) {
    return (
      <Layout className="bg-white">
        {/* Header */}
        <header className="bg-primary pb-8 pt-12 px-6 rounded-b-[2.5rem] shadow-lg relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate('/home')}
              className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors backdrop-blur-sm"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1">
              <h1 className="text-white text-2xl font-bold">Configuración</h1>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 px-6 py-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800">
              ℹ️ La configuración de IP solo está disponible en la app móvil.
              En desarrollo web siempre usa localhost.
            </p>
          </div>
        </main>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout className="bg-white">
        {/* Header */}
        <header className="bg-primary pb-8 pt-12 px-6 rounded-b-[2.5rem] shadow-lg relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate('/home')}
              className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors backdrop-blur-sm"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1">
              <h1 className="text-white text-2xl font-bold">Configuración</h1>
            </div>
          </div>
        </header>

        {/* Loading */}
        <main className="flex-1 flex items-center justify-center px-6 py-6">
          <p className="text-gray-600">Cargando configuración...</p>
        </main>
      </Layout>
    );
  }

  return (
    <Layout className="bg-white">
      {/* Header */}
      <header className="bg-primary pb-8 pt-12 px-6 rounded-b-[2.5rem] shadow-lg relative z-10">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/home')}
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors backdrop-blur-sm"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-white text-2xl font-bold">Configuración</h1>
            <p className="text-white/80 text-sm mt-1">Configuración de red</p>
          </div>
          <Settings className="w-8 h-8 text-white/80" />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-6 py-6 pb-24 space-y-4">
        {/* IP Input */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-3">
              <Wifi className="w-5 h-5 text-primary" />
              IP del Servidor
            </label>
            <input
              type="text"
              value={serverIP}
              onChange={(e) => setServerIPState(e.target.value)}
              placeholder="192.168.1.100"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-base font-medium"
            />
            <p className="text-xs text-gray-500 mt-2">
              Ingresa la dirección IP de tu PC en la red WiFi
            </p>
          </div>

          {/* Message */}
          {message && (
            <div className={`p-3 rounded-xl text-sm font-medium ${
              message.includes('✅') 
                ? 'bg-green-50 text-green-800 border-2 border-green-200'
                : message.includes('❌') || message.includes('⚠️')
                ? 'bg-red-50 text-red-800 border-2 border-red-200'
                : 'bg-blue-50 text-blue-800 border-2 border-blue-200'
            }`}>
              {message}
            </div>
          )}

          {/* Buttons */}
          <div className="space-y-3 pt-2">
            {/* Auto-discover button */}
            <Button
              onClick={handleAutoDiscover}
              disabled={isSearching}
              className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 font-bold py-3.5 text-base"
            >
              <Search className="w-5 h-5" />
              {isSearching ? 'Buscando...' : 'Buscar Automáticamente'}
            </Button>

            {/* Save and Test buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center justify-center gap-2 font-bold py-3.5"
              >
                <Save className="w-5 h-5" />
                {isSaving ? 'Guardando...' : 'Guardar'}
              </Button>
              <Button
                onClick={handleTestConnection}
                variant="secondary"
                className="flex items-center justify-center gap-2 font-bold py-3.5"
              >
                <RefreshCw className="w-5 h-5" />
                Probar
              </Button>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
          <p className="font-bold text-gray-800 mb-3">📝 Cómo obtener la IP de tu PC:</p>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>Windows:</strong> Abre CMD y escribe <code className="bg-gray-200 px-2 py-0.5 rounded font-mono text-xs">ipconfig</code></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>Mac/Linux:</strong> Abre Terminal y escribe <code className="bg-gray-200 px-2 py-0.5 rounded font-mono text-xs">ifconfig</code></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span>Busca la dirección <strong>IPv4</strong> de tu adaptador WiFi</span>
            </li>
          </ul>
        </div>

        {/* Tips */}
        <div className="space-y-3">
          <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
            <p className="text-sm text-green-800">
              <strong className="font-bold">✨ Recomendado:</strong> Usa el botón "Buscar Automáticamente" para encontrar el servidor sin ingresar la IP manualmente.
            </p>
          </div>
          
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
            <p className="text-sm text-yellow-800">
              <strong className="font-bold">⚠️ Importante:</strong> Asegúrate de que tu celular y tu PC estén en la misma red WiFi.
            </p>
          </div>
        </div>
      </main>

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
            className="flex flex-col items-center gap-1 text-primary"
          >
            <Settings size={24} strokeWidth={2.5} />
            <span className="text-[10px] font-bold">Ajustes</span>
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
}
