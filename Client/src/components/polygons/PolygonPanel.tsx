import { useMap } from '../../state/useMap';
import {
  validatePolygonName,
  validatePolygonPoints,
} from '../../utils/validators';
import { isPolygonClosed } from '../../utils/polygonGeometry';

export default function PolygonPanel() {
  const { state, actions } = useMap();

  const nameError = validatePolygonName(state.draftPolygonName);
  const pointsError = validatePolygonPoints(state.draftPolygonLatLngs.length);

  // Save is enabled ONLY when polygon is truly closed (first ≈ last)
  // pointsError is shown for UI feedback but does NOT enable Save
  const canSave =
    state.isDrawingPolygon &&
    !nameError &&
    state.draftPolygonName.trim().length > 0 &&
    isPolygonClosed(state.draftPolygonLatLngs);

  return (
    <div
      style={{
        padding: '16px',
        border: '1px solid #ccc',
        borderRadius: '4px',
        marginBottom: '16px',
        backgroundColor: '#f9f9f9',
      }}
    >
      <h2 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 'bold' }}>
        Polygons
      </h2>

      {state.error && (
        <div
          style={{
            padding: '8px',
            marginBottom: '12px',
            backgroundColor: '#fee',
            color: '#c00',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        >
          {state.error}
        </div>
      )}

      {!state.isDrawingPolygon ? (
        <div>
          <button
            onClick={actions.startPolygonDrawing}
            style={{
              padding: '8px 16px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginBottom: '12px',
              width: '100%',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#0056b3';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#007bff';
            }}
          >
            Add Polygon
          </button>

          <div style={{ marginBottom: '12px' }}>
            <strong>Count:</strong> {state.polygons.length}
          </div>

          {state.polygons.length > 0 && (
            <div>
              <button
                onClick={actions.deleteAllPolygons}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#c82333';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#dc3545';
                }}
              >
                Delete All
              </button>
            </div>
          )}

          {state.selectedPolygonId && (
            <div style={{ marginTop: '12px' }}>
              <button
                onClick={() =>
                  actions.deletePolygon(state.selectedPolygonId!)
                }
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#c82333';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#dc3545';
                }}
              >
                Delete Selected
              </button>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: '12px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '4px',
                fontSize: '14px',
                fontWeight: '500',
              }}
            >
              Polygon Name:
            </label>
            <input
              type="text"
              value={state.draftPolygonName}
              onChange={(e) => actions.setDraftPolygonName(e.target.value)}
              placeholder="Enter polygon name"
              style={{
                width: '100%',
                padding: '6px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                fontSize: '14px',
              }}
            />
            {nameError && (
              <div
                style={{
                  color: '#dc3545',
                  fontSize: '12px',
                  marginTop: '4px',
                }}
              >
                {nameError}
              </div>
            )}
          </div>

          <div style={{ marginBottom: '12px', fontSize: '14px' }}>
            <strong>Points:</strong> {state.draftPolygonLatLngs.length}
            {pointsError && (
              <div style={{ color: '#dc3545', fontSize: '12px', marginTop: '4px' }}>
                {pointsError}
              </div>
            )}
          </div>

          <div style={{ marginBottom: '12px', fontSize: '13px', color: '#666' }}>
            Click on the map to add points. Click near the first point to close the
            polygon.
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={actions.saveDraftPolygon}
              disabled={!canSave || state.savingPolygon}
              style={{
                padding: '8px 16px',
                backgroundColor: canSave && !state.savingPolygon ? '#28a745' : '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: canSave && !state.savingPolygon ? 'pointer' : 'not-allowed',
                flex: 1,
              }}
              onMouseOver={(e) => {
                if (canSave && !state.savingPolygon) {
                  e.currentTarget.style.backgroundColor = '#218838';
                }
              }}
              onMouseOut={(e) => {
                if (canSave && !state.savingPolygon) {
                  e.currentTarget.style.backgroundColor = '#28a745';
                }
              }}
            >
              {state.savingPolygon ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={actions.cancelPolygonDrawing}
              style={{
                padding: '8px 16px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                flex: 1,
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#5a6268';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = '#6c757d';
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
