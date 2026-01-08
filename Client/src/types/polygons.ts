// Backend DTOs for Polygons

export interface GeoPoint {
  x: number;
  y: number;
}

export interface CreatePolygonRequest {
  name: string;
  points: GeoPoint[];
}

export interface PolygonResponse {
  id: string; // GUID
  name: string;
  points: GeoPoint[];
}
