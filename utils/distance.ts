import { Coordinates } from '../types';

/**
 * Calculates the distance between two coordinates in meters using the Haversine formula.
 */
export const calculateDistance = (
  coords1: Coordinates,
  coords2: Coordinates
): number => {
  const toRad = (x: number) => (x * Math.PI) / 180;

  const R = 6371e3; // Earth radius in meters
  const lat1 = coords1.latitude;
  const lat2 = coords2.latitude;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(coords2.longitude - coords1.longitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

export const formatDistance = (meters: number): string => {
  return `${meters.toFixed(1)} m`;
};