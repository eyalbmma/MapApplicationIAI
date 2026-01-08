import { useEffect } from 'react';
import { useMap } from '../state/useMap';
import MapPanel from '../components/map/MapPanel';
import PolygonPanel from '../components/polygons/PolygonPanel';
import ObjectsPanel from '../components/objects/ObjectsPanel';
import MapDataPanel from '../components/data/MapDataPanel';

export default function MapPage() {
  const { actions } = useMap();

  useEffect(() => {
    actions.loadAll();
  }, [actions.loadAll]);

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
      }}
    >
      {/* Left Panel - Map */}
      <div
        style={{
          flex: '1 1 60%',
          minWidth: 0,
          height: '100%',
        }}
      >
        <MapPanel />
      </div>

      {/* Right Panel - Controls */}
      <div
        style={{
          flex: '0 0 400px',
          display: 'flex',
          flexDirection: 'column',
          padding: '16px',
          overflowY: 'auto',
          backgroundColor: '#f5f5f5',
        }}
      >
        <PolygonPanel />
        <ObjectsPanel />
        <MapDataPanel />
      </div>
    </div>
  );
}
