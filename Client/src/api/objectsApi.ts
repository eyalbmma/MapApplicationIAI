import { get, post, del } from './httpClient';
import { CreateMapObjectRequest, MapObjectResponse } from '../types/objects';

type GeoJsonPointGeometry = {
  type: 'Point';
  coordinates: [number, number]; // [lon, lat]
};

type GeoJsonFeature<G, P> = {
  type: 'Feature';
  id?: string | number;
  geometry: G;
  properties?: P;
};

type GeoJsonFeatureCollection<G, P> = {
  type: 'FeatureCollection';
  features: Array<GeoJsonFeature<G, P>>;
};

type ObjectProperties = {
  id?: string;
  name?: string;
  symbol?: string;
  [key: string]: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isMapObjectResponse(value: unknown): value is MapObjectResponse {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.lat === 'number' &&
    typeof value.lon === 'number' &&
    typeof value.symbol === 'string'
  );
}

function isFeatureCollection(
  value: unknown
): value is GeoJsonFeatureCollection<GeoJsonPointGeometry, ObjectProperties> {
  if (!isRecord(value)) return false;
  return value.type === 'FeatureCollection' && Array.isArray(value.features);
}

function isPointFeature(
  value: unknown
): value is GeoJsonFeature<GeoJsonPointGeometry, ObjectProperties> {
  if (!isRecord(value)) return false;
  if (value.type !== 'Feature') return false;
  const geometry = value.geometry;
  if (!isRecord(geometry)) return false;
  return geometry.type === 'Point' && Array.isArray(geometry.coordinates);
}

function normalizeObject(value: unknown): MapObjectResponse {
  // Backward-compatible: server already returns normalized DTO
  if (isMapObjectResponse(value)) return value;

  // GeoJSON Feature (Point)
  if (isPointFeature(value)) {
    const geometry = value.geometry;
    const coords = geometry.coordinates as unknown[];
    const lon = Number(coords[0]);
    const lat = Number(coords[1]);

    const props = (value.properties ?? {}) as ObjectProperties;
    const idRaw = value.id ?? props.id ?? (props as any).objectId;
    const id = typeof idRaw === 'string' ? idRaw : idRaw != null ? String(idRaw) : '';

    if (!id || Number.isNaN(lat) || Number.isNaN(lon)) {
      throw new Error('Invalid GeoJSON object feature shape');
    }

    return {
      id,
      name: typeof props.name === 'string' ? props.name : '',
      lat,
      lon,
      symbol: typeof props.symbol === 'string' ? props.symbol : 'Marker',
    };
  }

  throw new Error('Unsupported objects payload shape');
}

function normalizeObjectList(value: unknown): MapObjectResponse[] {
  if (Array.isArray(value)) {
    return value.map(normalizeObject);
  }
  if (isFeatureCollection(value)) {
    return value.features.map((f) => normalizeObject(f));
  }
  throw new Error('Unsupported objects list payload shape');
}

export const objectsApi = {
  list: async (): Promise<MapObjectResponse[]> => {
    const data = await get<unknown>('/api/objects');
    return normalizeObjectList(data);
  },

  getById: async (id: string): Promise<MapObjectResponse> => {
    const data = await get<unknown>(`/api/objects/${id}`);
    return normalizeObject(data);
  },

  create: async (dto: CreateMapObjectRequest): Promise<MapObjectResponse> => {
    const feature: GeoJsonFeature<GeoJsonPointGeometry, ObjectProperties> = {
      type: 'Feature',
      properties: {
        name: dto.name,
        symbol: dto.symbol,
      },
      geometry: {
        type: 'Point',
        coordinates: [dto.lon, dto.lat],
      },
    };

    const data = await post<typeof feature, unknown>('/api/objects', feature);
    return normalizeObject(data);
  },

  deleteById: async (id: string): Promise<void> => {
    return del(`/api/objects/${id}`);
  },

  deleteAll: async (): Promise<void> => {
    return del('/api/objects');
  },
};
