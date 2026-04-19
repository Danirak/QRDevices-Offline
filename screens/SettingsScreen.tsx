import React, { useState, useEffect } from 'react';
import { Settings, Wifi, Save, RefreshCw, Search, Home as HomeIcon, Users, LogOut } from 'lucide-react';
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
      <Layout title="Configuración">
        <div className="p-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800">
              ℹ️ La configuración de IP solo está disponible en la app móvil.
              En desarrollo web siempre usa localhost.
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout title="Configuración">
        <div className="p-6 flex items-center justify-center">
          <p className="text-gray-600">Cargando configuración...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Configuración">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 text-blue-900">
          <Settings className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-bold">Configuración de Red</h2>
            <p className="text-sm text-gray-600">Configura la IP del servidor backend</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Wifi className="w-4 h-4" />
              IP del Servidor
            </label>
            <input
              type="text"
              value={serverIP}
              onChange={(e) => setServerIPState(e.target.value)}
              placeholder="192.168.1.100"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-2">
              Ingresa la dirección IP de tu PC en la red WiFi
            </p>
          </div>

          {/* Instructions */}
          <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-2">
            <p className="font-medium text-gray-700">📝 Para obtener la IP de tu PC:</p>
            <ul className="list-disc list-inside space-y-1 text-gray-600 ml-2">
              <li>Windows: Abre CMD y escribe <code className="bg-gray-200 px-1 rounded">ipconfig</code></li>
              <li>Mac/Linux: Abre Terminal y escribe <code className="bg-gray-200 px-1 rounded">ifconfig</code></li>
              <li>Busca la dirección IPv4 de tu adaptador WiFi</li>
            </ul>
          </div>

          {/* Message */}
          {message && (
            <div className={`p-3 rounded-lg text-sm ${
              message.includes('✅') 
                ? 'bg-green-50 text-green-800 border border-green-200'
                : message.includes('❌') || message.includes('⚠️')
                ? 'bg-red-50 text-red-800 border border-red-200'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}>
              {message}
            </div>
          )}

          {/* Buttons */}
          <div className="space-y-3">
            {/* Auto-discover button - destacado */}
            <Button
              onClick={handleAutoDiscover}
              disabled={isSearching}
              className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700"
            >
              <Search className="w-5 h-5" />
              {isSearching ? 'Buscando servidor...' : '🔍 Buscar Servidor Automáticamente'}
            </Button>

            {/* Save and Test buttons */}
            <div className="flex gap-3">
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                {isSaving ? 'Guardando...' : 'Guardar'}
              </Button>
              <Button
                onClick={handleTestConnection}
                variant="secondary"
                className="flex items-center justify-center gap-2 px-6"
              >
                <RefreshCw className="w-5 h-5" />
                Probar
              </Button>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="space-y-3">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-800">
              <strong>✨ Recomendado:</strong> Usa el botón "Buscar Servidor Automáticamente" para encontrar el servidor sin necesidad de ingresar la IP manualmente.
            </p>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>⚠️ Importante:</strong> Asegúrate de que tu celular y tu PC estén conectados a la misma red WiFi.
            </p>
          </div>
        </div>
      </div>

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
