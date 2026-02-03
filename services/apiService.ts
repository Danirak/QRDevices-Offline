import { Device } from '../types';
import { getApiBaseUrl } from '../constants';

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
   */
  updateDeviceLocation: async (cloudId: string, lat: number, lng: number): Promise<boolean> => {
    const API_URL = await getApiBaseUrl();
    const response = await fetch(`${API_URL}/devices/${cloudId}/location`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({
        latitude: lat,
        longitude: lng,
        timestamp: Date.now()
      })
    });

    if (!response.ok) {
      throw new Error("Error al actualizar ubicación");
    }

    return true;
  }
};