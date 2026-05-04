import React from 'react';
import { ConnectivityIndicator } from './ConnectivityIndicator';
import { useNetwork } from '../App';

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  hideStatusBar?: boolean;
  showConnectivityIndicator?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  className = '', 
  hideStatusBar = false,
  showConnectivityIndicator = false 
}) => {
  const networkStatus = useNetwork();

  return (
    <div className="app-container shadow-2xl overflow-hidden font-sans text-gray-800">
      {/* Simulated Status Bar */}
      {!hideStatusBar && (
        <div className="w-full h-8 bg-transparent absolute top-0 left-0 z-50 flex justify-between items-center px-6 text-xs font-medium text-white opacity-90">
          <span>9:41</span>
          <div className="flex gap-1.5">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"/></svg>
          </div>
        </div>
      )}
      
      {/* Connectivity Indicator (posicionado abajo de la status bar) */}
      {showConnectivityIndicator && networkStatus && (
        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 z-40">
          <ConnectivityIndicator
            isOnline={networkStatus.isOnline}
            hasBackendConnection={networkStatus.hasBackendConnection}
            syncStatus={networkStatus.syncStatus}
            pendingCount={networkStatus.pendingCount}
            onSync={networkStatus.triggerSync}
          />
        </div>
      )}
      
      <div className={`flex-1 flex flex-col relative h-full w-full ${className}`}>
        {children}
      </div>
      
      {/* Mobile Home Indicator */}
      <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gray-300 rounded-full z-50 opacity-50"></div>
    </div>
  );
};