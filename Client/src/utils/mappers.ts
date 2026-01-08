import { LatLng } from 'leaflet';
import { GeoPoint } from '../types/polygons';

/**
 * Maps Leaflet LatLng to backend GeoPoint
 * Convention: x = lat, y = lng
 */
export function latLngToGeoPoint(latlng: LatLng): GeoPoint {
  return {
    x: latlng.lat,
    y: latlng.lng,
  };
}

/**
 * Maps backend GeoPoint to Leaflet LatLng
 * Convention: x = lat, y = lng
 */
export function geoPointToLatLng(point: GeoPoint): LatLng {
  return new LatLng(point.x, point.y);
}

/**
 * Maps array of LatLng to array of GeoPoint
 */
export function latLngsToGeoPoints(latlngs: LatLng[]): GeoPoint[] {
  return latlngs.map(latLngToGeoPoint);
}

/**
 * Maps array of GeoPoint to array of LatLng
 */
export function geoPointsToLatLngs(points: GeoPoint[]): LatLng[] {
  return points.map(geoPointToLatLng);
}

/**
 * GeoJSON coord tuple is [lon, lat].
 * Internal convention: GeoPoint.x = lat, GeoPoint.y = lon
 */
export function geoJsonCoordToGeoPoint(coord: [number, number]): GeoPoint {
  const [lon, lat] = coord;
  return { x: lat, y: lon };
}

/**
 * Internal convention: GeoPoint.x = lat, GeoPoint.y = lon
 * GeoJSON coord tuple is [lon, lat].
 */
export function geoPointToGeoJsonCoord(point: GeoPoint): [number, number] {
  return [point.y, point.x];
}

export function geoJsonCoordToLatLng(coord: [number, number]): LatLng {
  const [lon, lat] = coord;
  return new LatLng(lat, lon);
}

export function latLngToGeoJsonCoord(latlng: LatLng): [number, number] {
  return [latlng.lng, latlng.lat];
}