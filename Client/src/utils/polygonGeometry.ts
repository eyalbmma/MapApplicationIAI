import { LatLng } from 'leaflet';

/**
 * Epsilon distance in meters for detecting if a polygon is closed.
 * A polygon is considered closed if the first and last points are within this distance.
 */
export const CLOSED_EPS_METERS = 1;

/**
 * Checks if a polygon is closed (first point equals last point within threshold).
 * 
 * @param latlngs - Array of LatLng points representing the polygon
 * @returns true if polygon is closed (first point ≈ last point), false otherwise
 */
export function isPolygonClosed(latlngs: LatLng[]): boolean {
  if (latlngs.length < 4) {
    return false; // Need at least 4 points (3 distinct + first repeated)
  }
  const first = latlngs[0];
  const last = latlngs[latlngs.length - 1];
  return first.distanceTo(last) <= CLOSED_EPS_METERS;
}

