import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polygon, Polyline, Marker, useMapEvents, useMap } from 'react-leaflet';
import { LatLng, Icon } from 'leaflet';
import { geoPointsToLatLngs } from '../../utils/mappers';
import { PolygonResponse } from '../../types/polygons';
import { MapObjectResponse } from '../../types/objects';
import { isPolygonClosed } from '../../utils/polygonGeometry';

const CLOSE_DISTANCE_METERS = 5000; // Used ONLY to decide when a click closes the polygon

// Fix for default marker icons in React-Leaflet
// Using CDN URLs to avoid Vite import issues
const DefaultIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Custom Jeep icon (simple emoji-based or colored marker)
const JeepIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMTMuMDkgOC4yNkwyMCA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDQgOUwxMC45MSA4LjI2TDEyIDJaIiBmaWxsPSIjRkY2QjAwIi8+Cjwvc3ZnPgo=',
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

interface MapCanvasProps {
  polygons: PolygonResponse[];
  objects: MapObjectResponse[];
  selectedPolygonId?: string;
  selectedObjectId?: string;
  isDrawingPolygon: boolean;
  draftPolygonLatLngs: LatLng[];
  onPolygonCreated: (latlngs: LatLng[]) => void;
  onMapClick: (latlng: LatLng) => void;
  onPolygonClick: (polygonId: string) => void;
  onObjectClick: (objectId: string) => void;
  isPlacingObject?: boolean;
}

// Component to handle map click events for polygon drawing and object placement
function MapClickHandler({
  onMapClick,
  isDrawingPolygon,
  isPlacingObject,
  onPolygonCreated,
  draftPolygonLatLngs,
}: {
  onMapClick: (latlng: LatLng) => void;
  isDrawingPolygon: boolean;
  isPlacingObject?: boolean;
  onPolygonCreated: (latlngs: LatLng[]) => void;
  draftPolygonLatLngs: LatLng[];
}) {
  const map = useMap();
  const clickPointsRef = useRef<LatLng[]>([]);

  useMapEvents({
    click: (e) => {
      if (isPlacingObject) {
        // Dispatch custom event for object placement
        window.dispatchEvent(
          new CustomEvent('map-click', {
            detail: { lat: e.latlng.lat, lon: e.latlng.lng },
          })
        );
        return;
      }

      if (isDrawingPolygon) {
        // Block adding points if polygon is already closed (based on state)
        if (isPolygonClosed(draftPolygonLatLngs)) {
          return;
        }

        const newPoint = e.latlng;
        const currentPoints = clickPointsRef.current;

        // Check if clicking near the first point (close polygon)
        if (currentPoints.length >= 3) {
          const firstPoint = currentPoints[0];
          const distance = newPoint.distanceTo(firstPoint);
          if (distance <= CLOSE_DISTANCE_METERS) {
            // Close polygon
            onPolygonCreated([...currentPoints, firstPoint]);
            return;
          }
        }

        clickPointsRef.current = [...currentPoints, newPoint];
        onPolygonCreated([...clickPointsRef.current]);
      }
    },
  });

  useEffect(() => {
    if (!isDrawingPolygon) {
      clickPointsRef.current = [];
    }
  }, [isDrawingPolygon]);

  return null;
}

export default function MapCanvas({
  polygons,
  objects,
  selectedPolygonId,
  selectedObjectId,
  isDrawingPolygon,
  draftPolygonLatLngs,
  onPolygonCreated,
  onMapClick,
  onPolygonClick,
  onObjectClick,
  isPlacingObject = false,
}: MapCanvasProps) {
  return (
    <MapContainer
      center={[31.7683, 35.2137]} // Default center (Jerusalem area)
      zoom={10}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Render saved polygons */}
      {polygons.map((polygon) => {
        const latlngs = geoPointsToLatLngs(polygon.points);
        const isSelected = polygon.id === selectedPolygonId;
        return (
          <Polygon
            key={polygon.id}
            positions={latlngs}
            pathOptions={{
              color: isSelected ? '#ff0000' : '#3388ff',
              fillColor: isSelected ? '#ff6666' : '#3388ff',
              fillOpacity: 0.2,
              weight: isSelected ? 3 : 2,
            }}
            eventHandlers={{
              click: () => onPolygonClick(polygon.id),
            }}
          />
        );
      })}

      {/* Render draft polygon: Polyline when not closed, Polygon when closed */}
      {draftPolygonLatLngs.length > 0 && (
        <>
          {isPolygonClosed(draftPolygonLatLngs) ? (
            <Polygon
              positions={draftPolygonLatLngs}
              pathOptions={{
                color: '#00ff00',
                fillColor: '#00ff00',
                fillOpacity: 0.3,
                weight: 2,
                dashArray: '5, 5',
              }}
            />
          ) : (
            <Polyline
              positions={draftPolygonLatLngs}
              pathOptions={{
                color: '#00ff00',
                weight: 2,
                dashArray: '5, 5',
              }}
            />
          )}
        </>
      )}

      {/* Render objects as markers */}
      {objects.map((obj) => {
        const isSelected = obj.id === selectedObjectId;
        const icon = obj.symbol === 'Jeep' ? JeepIcon : DefaultIcon;
        return (
          <Marker
            key={obj.id}
            position={[obj.lat, obj.lon]}
            icon={icon}
            eventHandlers={{
              click: () => onObjectClick(obj.id),
            }}
          />
        );
      })}

      {/* Handle map clicks for drawing mode and object placement */}
      <MapClickHandler
        onMapClick={onMapClick}
        isDrawingPolygon={isDrawingPolygon}
        isPlacingObject={isPlacingObject}
        onPolygonCreated={onPolygonCreated}
        draftPolygonLatLngs={draftPolygonLatLngs}
      />
    </MapContainer>
  );
}
