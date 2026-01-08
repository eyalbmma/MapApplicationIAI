import { useState, useCallback, useMemo, ReactNode } from 'react';
import { LatLng } from 'leaflet';
import { MapContext, MapState, MapActions } from './MapContext';
import { CreateMapObjectRequest } from '../types/objects';
import { polygonsApi } from '../api/polygonsApi';
import { objectsApi } from '../api/objectsApi';
import { ApiError } from '../api/httpClient';
import { latLngsToGeoPoints } from '../utils/mappers';
import {
  validatePolygonName,
  validatePolygonPoints,
} from '../utils/validators';
import { isPolygonClosed } from '../utils/polygonGeometry';

const initialState: MapState = {
  polygons: [],
  objects: [],
  selectedPolygonId: undefined,
  selectedObjectId: undefined,
  isDrawingPolygon: false,
  draftPolygonLatLngs: [],
  draftPolygonName: '',
  isPlacingObject: false,
  loadingPolygons: false,
  loadingObjects: false,
  savingPolygon: false,
  savingObject: false,
  error: undefined,
  saveObjectError: undefined,
};

interface MapProviderProps {
  children: ReactNode;
}

export function MapProvider({ children }: MapProviderProps) {
  const [state, setState] = useState<MapState>(initialState);

  const setError = useCallback((error: string | undefined) => {
    setState((prev) => ({ ...prev, error }));
  }, []);

  // Loading actions
  const loadPolygons = useCallback(async () => {
    setState((prev) => ({ ...prev, loadingPolygons: true, error: undefined }));
    try {
      const polygons = await polygonsApi.list();
      setState((prev) => ({
        ...prev,
        polygons,
        loadingPolygons: false,
      }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load polygons';
      setState((prev) => ({
        ...prev,
        loadingPolygons: false,
        error: message,
      }));
    }
  }, []);

  const loadObjects = useCallback(async () => {
    setState((prev) => ({ ...prev, loadingObjects: true, error: undefined }));
    try {
      const objects = await objectsApi.list();
      setState((prev) => ({
        ...prev,
        objects,
        loadingObjects: false,
      }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load objects';
      setState((prev) => ({
        ...prev,
        loadingObjects: false,
        error: message,
      }));
    }
  }, []);

  const loadAll = useCallback(async () => {
    await Promise.all([loadPolygons(), loadObjects()]);
  }, [loadPolygons, loadObjects]);

  // Selection actions
  const selectPolygon = useCallback((id?: string) => {
    setState((prev) => ({ ...prev, selectedPolygonId: id }));
  }, []);

  const selectObject = useCallback((id?: string) => {
    setState((prev) => ({ ...prev, selectedObjectId: id }));
  }, []);

  // Polygon actions
  const startPolygonDrawing = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isDrawingPolygon: true,
      draftPolygonLatLngs: [],
      draftPolygonName: '',
      error: undefined,
    }));
  }, []);

  const cancelPolygonDrawing = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isDrawingPolygon: false,
      draftPolygonLatLngs: [],
      draftPolygonName: '',
    }));
  }, []);

  const setDraftPolygon = useCallback((latlngs: LatLng[]) => {
    setState((prev) => ({ ...prev, draftPolygonLatLngs: latlngs }));
  }, []);

  const setDraftPolygonName = useCallback((name: string) => {
    setState((prev) => ({ ...prev, draftPolygonName: name }));
  }, []);

  const saveDraftPolygon = useCallback(async () => {
    // Validate
    const nameError = validatePolygonName(state.draftPolygonName);
    const pointsError = validatePolygonPoints(state.draftPolygonLatLngs.length);

    if (nameError || pointsError) {
      setError(nameError || pointsError || undefined);
      return;
    }

    // Safety check: polygon must be truly closed (first ≈ last)
    if (!isPolygonClosed(state.draftPolygonLatLngs)) {
      setError('Polygon must be closed before saving');
      return;
    }

    setState((prev) => ({
      ...prev,
      savingPolygon: true,
      error: undefined,
    }));

    try {
      const points = latLngsToGeoPoints(state.draftPolygonLatLngs);
      const created = await polygonsApi.create({
        name: state.draftPolygonName,
        points,
      });

      setState((prev) => ({
        ...prev,
        polygons: [...prev.polygons, created],
        isDrawingPolygon: false,
        draftPolygonLatLngs: [],
        draftPolygonName: '',
        savingPolygon: false,
      }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to save polygon';
      setState((prev) => ({
        ...prev,
        savingPolygon: false,
        error: message,
      }));
    }
  }, [state.draftPolygonName, state.draftPolygonLatLngs, setError]);

  const deletePolygon = useCallback(
    async (id: string) => {
      try {
        await polygonsApi.deleteById(id);
        setState((prev) => ({
          ...prev,
          polygons: prev.polygons.filter((p) => p.id !== id),
          selectedPolygonId:
            prev.selectedPolygonId === id
              ? undefined
              : prev.selectedPolygonId,
        }));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete polygon';
        setError(message);
      }
    },
    [setError]
  );

  const deleteAllPolygons = useCallback(
    async () => {
      try {
        await polygonsApi.deleteAll();
        setState((prev) => ({
          ...prev,
          polygons: [],
          selectedPolygonId: undefined,
        }));
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to delete all polygons';
        setError(message);
      }
    },
    [setError]
  );

  // Object actions
  const startObjectPlacement = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isPlacingObject: true,
      error: undefined,
    }));
  }, []);

  const cancelObjectPlacement = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isPlacingObject: false,
    }));
  }, []);

  const addObject = useCallback(
    async (dto: { name: string; lat: number; lon: number; symbol: string }) => {
      setState((prev) => ({
        ...prev,
        savingObject: true,
        saveObjectError: undefined,
      }));

      try {
        const created = await objectsApi.create(dto as CreateMapObjectRequest);
        setState((prev) => ({
          ...prev,
          objects: [...prev.objects, created],
          savingObject: false,
          isPlacingObject: false,
          saveObjectError: undefined,
        }));
      } catch (error) {
        let errorMessage = 'Failed to add object';

        if (error instanceof ApiError) {
          if (error.status === 409) {
            errorMessage =
              error.errorBody || 'An object already exists at these coordinates';
          } else if (error.errorBody) {
            errorMessage = error.errorBody;
          } else if (error.message) {
            errorMessage = error.message;
          }
        } else if (error instanceof Error) {
          errorMessage = error.message;
        }

        setState((prev) => ({
          ...prev,
          savingObject: false,
          saveObjectError: errorMessage,
        }));
      }
    },
    []
  );

  const deleteObject = useCallback(
    async (id: string) => {
      try {
        await objectsApi.deleteById(id);
        setState((prev) => ({
          ...prev,
          objects: prev.objects.filter((o) => o.id !== id),
          selectedObjectId:
            prev.selectedObjectId === id ? undefined : prev.selectedObjectId,
        }));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete object';
        setError(message);
      }
    },
    [setError]
  );

  const deleteAllObjects = useCallback(
    async () => {
      try {
        await objectsApi.deleteAll();
        setState((prev) => ({
          ...prev,
          objects: [],
          selectedObjectId: undefined,
        }));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete all objects';
        setError(message);
      }
    },
    [setError]
  );

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: undefined }));
  }, []);

  const clearObjectError = useCallback(() => {
    setState((prev) => ({ ...prev, saveObjectError: undefined }));
  }, []);

  // ✅ IMPORTANT: Memoize actions so the reference doesn't change every render
  const actions = useMemo<MapActions>(
    () => ({
      loadPolygons,
      loadObjects,
      loadAll,
      selectPolygon,
      selectObject,
      startPolygonDrawing,
      cancelPolygonDrawing,
      setDraftPolygon,
      setDraftPolygonName,
      saveDraftPolygon,
      deletePolygon,
      deleteAllPolygons,
      startObjectPlacement,
      cancelObjectPlacement,
      addObject,
      deleteObject,
      deleteAllObjects,
      clearError,
      clearObjectError,
    }),
    [
      loadPolygons,
      loadObjects,
      loadAll,
      selectPolygon,
      selectObject,
      startPolygonDrawing,
      cancelPolygonDrawing,
      setDraftPolygon,
      setDraftPolygonName,
      saveDraftPolygon,
      deletePolygon,
      deleteAllPolygons,
      startObjectPlacement,
      cancelObjectPlacement,
      addObject,
      deleteObject,
      deleteAllObjects,
      clearError,
      clearObjectError,
    ]
  );

  return (
    <MapContext.Provider value={{ state, actions }}>
      {children}
    </MapContext.Provider>
  );
}
