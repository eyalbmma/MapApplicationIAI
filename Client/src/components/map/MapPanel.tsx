import { useMap } from '../../state/useMap';
import MapCanvas from './MapCanvas';

export default function MapPanel() {
  const { state, actions } = useMap();

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      <MapCanvas
        polygons={state.polygons}
        objects={state.objects}
        selectedPolygonId={state.selectedPolygonId}
        selectedObjectId={state.selectedObjectId}
        isDrawingPolygon={state.isDrawingPolygon}
        draftPolygonLatLngs={state.draftPolygonLatLngs}
        isPlacingObject={state.isPlacingObject}
        onPolygonCreated={actions.setDraftPolygon}
        onMapClick={(latlng) => {
          // This is for object placement, handled via window events
        }}
        onPolygonClick={actions.selectPolygon}
        onObjectClick={actions.selectObject}
      />
    </div>
  );
}
