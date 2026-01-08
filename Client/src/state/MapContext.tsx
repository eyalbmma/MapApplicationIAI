import { createContext } from 'react';
import { LatLng } from 'leaflet';
import { PolygonResponse } from '../types/polygons';
import { MapObjectResponse } from '../types/objects';

export interface MapState {
  // Data
  polygons: PolygonResponse[];
  objects: MapObjectResponse[];

  // Selection
  selectedPolygonId?: string;
  selectedObjectId?: string;

  // Polygon drawing
  isDrawingPolygon: boolean;
  draftPolygonLatLngs: LatLng[];
  draftPolygonName: string;

  // Object placement
  isPlacingObject: boolean;

  // Loading flags
  loadingPolygons: boolean;
  loadingObjects: boolean;
  savingPolygon: boolean;
  savingObject: boolean;

  // Error
  error?: string;
  saveObjectError?: string;
}

export interface MapActions {
  // Loading
  loadPolygons: () => Promise<void>;
  loadObjects: () => Promise<void>;
  loadAll: () => Promise<void>;

  // Selection
  selectPolygon: (id?: string) => void;
  selectObject: (id?: string) => void;

  // Polygon
  startPolygonDrawing: () => void;
  cancelPolygonDrawing: () => void;
  setDraftPolygon: (latlngs: LatLng[]) => void;
  setDraftPolygonName: (name: string) => void;
  saveDraftPolygon: () => Promise<void>;
  deletePolygon: (id: string) => Promise<void>;
  deleteAllPolygons: () => Promise<void>;

  // Objects
  startObjectPlacement: () => void;
  cancelObjectPlacement: () => void;
  addObject: (dto: {
    name: string;
    lat: number;
    lon: number;
    symbol: string;
  }) => Promise<void>;
  deleteObject: (id: string) => Promise<void>;
  deleteAllObjects: () => Promise<void>;

  // Error
  clearError: () => void;
  clearObjectError: () => void;
}

export interface MapContextValue {
  state: MapState;
  actions: MapActions;
}

export const MapContext = createContext<MapContextValue | undefined>(
  undefined
);
