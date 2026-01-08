// Backend DTOs for Map Objects

export interface CreateMapObjectRequest {
  name: string;
  lat: number;
  lon: number;
  symbol: string; // default "Marker"
}

export interface MapObjectResponse {
  id: string; // GUID
  name: string;
  lat: number;
  lon: number;
  symbol: string;
}
