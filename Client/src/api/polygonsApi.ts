import { get, post, del } from './httpClient';
import { CreatePolygonRequest, PolygonResponse, GeoPoint } from '../types/polygons';
import { geoJsonCoordToGeoPoint, geoPointToGeoJsonCoord } from '../utils/mappers';

type GeoJsonPolygonGeometry = {
  type: 'Polygon';
  coordinates: Array<Array<[number, number]>>; // rings: [ [ [lon,lat], ... ] ]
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

type PolygonProperties = {
  id?: string;
  name?: string;
  [key: string]: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPolygonResponse(value: unknown): value is PolygonResponse {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.points)
  );
}

function isFeatureCollection(
  value: unknown
): value is GeoJsonFeatureCollection<GeoJsonPolygonGeometry, PolygonProperties> {
  if (!isRecord(value)) return false;
  return value.type === 'FeatureCollection' && Array.isArray(value.features);
}

function isPolygonFeature(
  value: unknown
): value is GeoJsonFeature<GeoJsonPolygonGeometry, PolygonProperties> {
  if (!isRecord(value)) return false;
  if (value.type !== 'Feature') return false;
  const geometry = value.geometry;
  if (!isRecord(geometry)) return false;
  return geometry.type === 'Polygon' && Array.isArray(geometry.coordinates);
}

function normalizePolygon(value: unknown): PolygonResponse {
  // Backward-compatible: server already returns normalized DTO
  if (isPolygonResponse(value)) return value;

  // GeoJSON Feature (Polygon)
  if (isPolygonFeature(value)) {
    const props = (value.properties ?? {}) as PolygonProperties;
    const idRaw = value.id ?? props.id ?? (props as any).polygonId;
    const id = typeof idRaw === 'string' ? idRaw : idRaw != null ? String(idRaw) : '';
    const name = typeof props.name === 'string' ? props.name : '';

    const geometry = value.geometry;
    const rings = geometry.coordinates as unknown[];
    const outerRing = Array.isArray(rings[0]) ? (rings[0] as unknown[]) : [];

    const points: GeoPoint[] = outerRing
      .filter((c) => Array.isArray(c) && c.length >= 2)
      .map((c) => {
        const lon = Number((c as unknown[])[0]);
        const lat = Number((c as unknown[])[1]);
        return geoJsonCoordToGeoPoint([lon, lat]);
      });

    if (!id || !name || points.length === 0) {
      throw new Error('Invalid GeoJSON polygon feature shape');
    }

    return { id, name, points };
  }

  throw new Error('Unsupported polygons payload shape');
}

function normalizePolygonList(value: unknown): PolygonResponse[] {
  if (Array.isArray(value)) {
    return value.map(normalizePolygon);
  }
  if (isFeatureCollection(value)) {
    return value.features.map((f) => normalizePolygon(f));
  }
  throw new Error('Unsupported polygons list payload shape');
}

function isClosedRing(coords: Array<[number, number]>): boolean {
  if (coords.length < 2) return false;
  const first = coords[0];
  const last = coords[coords.length - 1];
  return first[0] === last[0] && first[1] === last[1];
}

export const polygonsApi = {
  list: async (): Promise<PolygonResponse[]> => {
    const data = await get<unknown>('/api/polygons');
    return normalizePolygonList(data);
  },

  getById: async (id: string): Promise<PolygonResponse> => {
    const data = await get<unknown>(`/api/polygons/${id}`);
    // Some servers may return a FeatureCollection even for getById
    if (isFeatureCollection(data) && data.features.length > 0) {
      return normalizePolygon(data.features[0]);
    }
    return normalizePolygon(data);
  },

  create: async (dto: CreatePolygonRequest): Promise<PolygonResponse> => {
    // Build outer ring as GeoJSON coords [lon, lat]
    let outerRing: Array<[number, number]> = dto.points.map(geoPointToGeoJsonCoord);

    // Ensure closed polygon (first coordinate repeated as last)
    if (outerRing.length > 0 && !isClosedRing(outerRing)) {
      outerRing = [...outerRing, outerRing[0]];
    }

    const feature: GeoJsonFeature<GeoJsonPolygonGeometry, PolygonProperties> = {
      type: 'Feature',
      properties: {
        name: dto.name,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [outerRing],
      },
    };

    const data = await post<typeof feature, unknown>('/api/polygons', feature);
    return normalizePolygon(data);
  },

  deleteById: async (id: string): Promise<void> => {
    return del(`/api/polygons/${id}`);
  },

  deleteAll: async (): Promise<void> => {
    return del('/api/polygons');
  },
};
