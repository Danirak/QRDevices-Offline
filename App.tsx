import React, { createContext, useContext, useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginScreen } from './screens/LoginScreen';
import { HomeScreen } from './screens/HomeScreen';
import { QRScannerScreen } from './screens/QRScannerScreen';
import { DeviceDetailScreen } from './screens/DeviceDetailScreen';
import { DevicesListScreen } from './screens/DevicesListScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { ProcessReviewScreen } from './screens/ProcessReviewScreen';
import { ProcessSummaryScreen } from './screens/ProcessSummaryScreen';
import { UsersScreen } from './screens/UsersScreen';
import { SyncStatusScreen } from './screens/SyncStatusScreen';
import { Toast } from './components/Toast';
import { User, SyncStatus } from './types';
import { useNetworkStatus } from './utils/useNetworkStatus';

// --- Auth Context ---
interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  returnTo: string | null;
  setReturnTo: (path: string | null) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AuthContext = createContext<AuthContextType>(null!);

export const useAuth = () => useContext(AuthContext);

// --- Network Context ---
interface NetworkContextType {
  isOnline: boolean;
  hasBackendConnection: boolean;
  syncStatus: SyncStatus;
  pendingCount: number;
  syncError: string | null;
  triggerSync: () => Promise<void>;
  checkConnectivity: () => Promise<void>;
}

const NetworkContext = createContext<NetworkContextType>(null!);

export const useNetwork = () => useContext(NetworkContext);

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    // Check local storage on mount
    const stored = localStorage.getItem('sqm_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('sqm_user', JSON.stringify(userData));
    showToast('Sesión iniciada', 'success');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sqm_user');
    setReturnTo(null);
    showToast('Sesión cerrada', 'info');
  };
  
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, returnTo, setReturnTo, showToast }}>
      {children}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </AuthContext.Provider>
  );
};

// --- Network Provider ---
const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  const networkStatus = useNetworkStatus({
    autoSync: true,
    token: user?.token,
    checkInterval: 30000
  });

  return (
    <NetworkContext.Provider value={networkStatus}>
      {children}
    </NetworkContext.Provider>
  );
};

// --- Protected Route ---
const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// --- Main App ---
export default function App() {
  return (
    <AuthProvider>
      <NetworkProvider>
        <HashRouter>
          <Routes>
            {/* Punto de entrada: redirige a home */}
            <Route path="/" element={<Navigate to="/home" replace />} />
            
            {/* HomeScreen, Scanner y Settings: accesibles sin autenticación (modo offline) */}
            <Route path="/home" element={<HomeScreen />} />
            <Route path="/scan" element={<QRScannerScreen />} />
            <Route path="/settings" element={<SettingsScreen />} />
            
            {/* Login: ruta normal (no requiere autenticación) */}
            <Route path="/login" element={<LoginScreen />} />
            
            {/* Rutas protegidas: requieren autenticación */}
            <Route 
              path="/process/review" 
              element={
                <ProtectedRoute>
                  <ProcessReviewScreen />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/process/summary" 
              element={
                <ProtectedRoute>
                  <ProcessSummaryScreen />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/devices" 
              element={
                <ProtectedRoute>
                  <DevicesListScreen />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/devices/:id" 
              element={
                <ProtectedRoute>
                  <DeviceDetailScreen />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/sync-status" 
              element={
                <ProtectedRoute>
                  <SyncStatusScreen />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/users" 
              element={
                <ProtectedRoute>
                  <UsersScreen />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </HashRouter>
      </NetworkProvider>
    </AuthProvider>
  );
}