/**
 * Utilidad para auto-descubrir el servidor backend en la red local
 */

// Rangos de IP comunes en redes locales
const COMMON_IP_RANGES = [
  '192.168.1',   // Router común
  '192.168.0',   // Router común
  '10.0.0',      // Redes empresariales
  '172.20.160',  // Red actual
  '172.20.161',  // Red anterior
  '172.30.128',  // Otra red detectada
];

interface DiscoveryResult {
  found: boolean;
  ip?: string;
  message: string;
}

/**
 * Intenta descubrir el servidor en la red local
 */
export async function discoverServer(
  onProgress?: (message: string) => void
): Promise<DiscoveryResult> {
  
  onProgress?.('🔍 Iniciando búsqueda automática del servidor...');

  // Primero, intentar con rangos comunes conocidos
  for (const range of COMMON_IP_RANGES) {
    onProgress?.(`Buscando en red ${range}.x...`);
    
    // Probar algunas IPs comunes en cada rango (las más típicas)
    const commonLastOctets = [1, 100, 101, 96, 52, 10, 20, 50];
    
    for (const lastOctet of commonLastOctets) {
      const testIP = `${range}.${lastOctet}`;
      
      try {
        const response = await fetch(`http://${testIP}:3000/api/discover`, {
          method: 'GET',
          signal: AbortSignal.timeout(2000), // Timeout de 2 segundos
        });

        if (response.ok) {
          const data = await response.json();
          if (data.service === 'sqm-qr-backend') {
            onProgress?.(`✅ ¡Servidor encontrado en ${testIP}!`);
            return {
              found: true,
              ip: testIP,
              message: `Servidor encontrado en ${testIP}`
            };
          }
        }
      } catch (error) {
        // Continuar con la siguiente IP
        continue;
      }
    }
  }

  // Si no se encontró, intentar un escaneo más exhaustivo en el rango más probable
  onProgress?.('🔄 Buscando en rango extendido...');
  
  const primaryRange = '172.20.160'; // El más probable según logs
  for (let i = 1; i < 255; i += 5) { // Saltar de 5 en 5 para ser más rápido
    const testIP = `${primaryRange}.${i}`;
    
    try {
      const response = await fetch(`http://${testIP}:3000/api/discover`, {
        method: 'GET',
        signal: AbortSignal.timeout(1500),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.service === 'sqm-qr-backend') {
          onProgress?.(`✅ ¡Servidor encontrado en ${testIP}!`);
          return {
            found: true,
            ip: testIP,
            message: `Servidor encontrado en ${testIP}`
          };
        }
      }
    } catch (error) {
      continue;
    }
  }

  return {
    found: false,
    message: 'No se pudo encontrar el servidor. Verifica que esté corriendo y en la misma red WiFi.'
  };
}

/**
 * Verifica si una IP específica tiene el servidor corriendo
 */
export async function verifyServerIP(ip: string): Promise<boolean> {
  try {
    const response = await fetch(`http://${ip}:3000/api/discover`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    });

    if (response.ok) {
      const data = await response.json();
      return data.service === 'sqm-qr-backend';
    }
    return false;
  } catch (error) {
    return false;
  }
}
