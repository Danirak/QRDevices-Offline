import { Device } from '../types';
import { getApiBaseUrl } from '../constants';

/**
 * Dispositivo para procesamiento batch
 */
interface BatchDeviceInput {
  cloudId: string;
  latitude: number;
  longitude: number;
}

/**
 * Resultado del procesamiento batch desde el backend
 */
interface BatchProcessResult {
  success: boolean;
  results: {
    processed: number;
    failed: number;
    total: number;
    successDevices: string[];
    errors: Array<{ cloudId: string; error: string }>;
  };
}

function getAuthHeader() {
  const token = localStorage.getItem('authToken');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export const apiService = {
  /**
   * GET /devices/{cloudId}
   */
  getDevice: async (cloudId: string): Promise<Device> => {
    const API_URL = await getApiBaseUrl();
    const response = await fetch(`${API_URL}/devices/${cloudId}`, {
      headers: { ...getAuthHeader() }
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("ERROR- QR es invalido o dispositivo no existe");
      }
      throw new Error("Error al obtener dispositivo");
    }

    return await response.json();
  },

  /**
   * GET /devices - List all devices
   */
  getDevices: async (): Promise<Device[]> => {
    const API_URL = await getApiBaseUrl();
    const response = await fetch(`${API_URL}/devices`, {
      headers: { ...getAuthHeader() }
    });

    if (!response.ok) {
      throw new Error("Error al listar dispositivos");
    }

    return await response.json();
  },

  /**
   * POST /devices/{cloudId}/location
   * Actualiza la ubicación de un dispositivo
   * 
   * @param cloudId ID del dispositivo en la nube
   * @param coordinates Objeto con latitude y longitude, o directamente lat como número
   * @param tokenOrLng Token JWT (opcional si ya está en localStorage), o longitude si se usa firma antigua
   */
  updateDeviceLocation: async (
    cloudId: string, 
    coordinates: { latitude: number; longitude: number } | number,
    tokenOrLng?: string | number
  ): Promise<boolean> => {
    const API_URL = await getApiBaseUrl();
    
    // Determinar parámetros según la firma usada
    let lat: number;
    let lng: number;
    let token: string | undefined;
    
    if (typeof coordinates === 'object') {
      // Nueva firma: (cloudId, { latitude, longitude }, token?)
      lat = coordinates.latitude;
      lng = coordinates.longitude;
      token = typeof tokenOrLng === 'string' ? tokenOrLng : undefined;
    } else {
      // Firma antigua: (cloudId, lat, lng)
      lat = coordinates;
      lng = typeof tokenOrLng === 'number' ? tokenOrLng : 0;
    }
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    };
    
    // Si se proporciona token explícito, usarlo
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_URL}/devices/${cloudId}/location`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        latitude: lat,
        longitude: lng,
        timestamp: Date.now()
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Error desconocido' }));
      throw new Error(errorData.error || "Error al actualizar ubicación");
    }

    return true;
  },

  /**
   * POST /devices/batch-location
   * Procesa múltiples dispositivos en una sola transacción
   */
  processBatchLocations: async (devices: BatchDeviceInput[]): Promise<BatchProcessResult> => {
    const API_URL = await getApiBaseUrl();
    
    console.log(`🚀 Enviando batch de ${devices.length} dispositivos al backend...`);
    
    const response = await fetch(`${API_URL}/devices/batch-location`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ devices })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Error desconocido' }));
      throw new Error(errorData.error || 'Error en procesamiento batch');
    }

    const result = await response.json();
    console.log(`✅ Batch completado: ${result.results.processed} exitosos, ${result.results.failed} errores`);
    
    return result;
  }
};