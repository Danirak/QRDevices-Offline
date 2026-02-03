export interface User {
  id: string;
  name: string;
  email: string;
  token: string;
}

export interface Device {
  cloudId: string;
  name: string;
  sector: string | null;
  latitude: number | null;
  longitude: number | null;
  enabled?: boolean;
  lastUpdated?: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export enum AuthStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  AUTHENTICATED = 'AUTHENTICATED',
  ERROR = 'ERROR'
}

export interface ApiError {
  message: string;
  code?: number;
}