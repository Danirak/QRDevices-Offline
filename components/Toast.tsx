import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  duration?: number;
  onClose: () => void;
}

/**
 * Toast - Notificación temporal elegante y responsive
 * 
 * Animación:
 * - Entrada: Slide-in desde arriba + fade-in
 * - Salida: Slide-out hacia arriba + fade-out
 * 
 * Posición: 
 * - Móvil: Top-center con márgenes laterales
 * - Desktop: Top-right
 */
export const Toast: React.FC<ToastProps> = ({ 
  message, 
  type = 'info', 
  duration = 3500, 
  onClose 
}) => {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 300); // Espera a que termine la animación de salida
  };

  const config = {
    success: {
      icon: <CheckCircle size={20} className="text-white" />,
      bg: 'bg-gradient-to-r from-green-500 to-green-600',
      shadow: 'shadow-green-500/20'
    },
    error: {
      icon: <XCircle size={20} className="text-white" />,
      bg: 'bg-gradient-to-r from-red-500 to-red-600',
      shadow: 'shadow-red-500/20'
    },
    info: {
      icon: <Info size={20} className="text-white" />,
      bg: 'bg-gradient-to-r from-blue-500 to-blue-600',
      shadow: 'shadow-blue-500/20'
    }
  };

  const { icon, bg, shadow } = config[type];

  return (
    <div 
      className={`
        fixed top-4 left-4 right-4 md:left-auto md:right-6 md:w-auto z-[9999]
        transition-all duration-300 ease-out
        ${isClosing 
          ? '-translate-y-20 opacity-0' 
          : 'translate-y-0 opacity-100'
        }
      `}
      style={{
        animation: isClosing ? 'none' : 'slideInTop 0.3s ease-out'
      }}
    >
      <div className={`
        ${bg} ${shadow}
        rounded-xl shadow-xl 
        px-4 py-3 
        flex items-center gap-3 
        w-full md:min-w-[320px] md:max-w-md
        backdrop-blur-sm
      `}>
        <div className="flex-shrink-0">
          {icon}
        </div>
        <span className="text-white font-medium text-sm flex-1 leading-snug">
          {message}
        </span>
        <button 
          onClick={handleClose}
          className="flex-shrink-0 text-white/80 hover:text-white transition-colors hover:bg-white/10 rounded-lg p-1"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

// Agregar estilos de animación personalizados al final del documento
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInTop {
    from {
      transform: translateY(-80px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(style);
