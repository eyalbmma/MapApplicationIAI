import { useState, useEffect, useRef } from 'react';
import { useMap } from '../../state/useMap';
import { validateObjectName } from '../../utils/validators';

export default function ObjectsPanel() {
  const { state, actions } = useMap();
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('Marker');
  const [isPlacingMode, setIsPlacingMode] = useState(false);
  const [manualLat, setManualLat] = useState('');
  const [manualLon, setManualLon] = useState('');
  const prevSavingObjectRef = useRef(state.savingObject);

  // Clear error when user changes inputs
  useEffect(() => {
    if (state.saveObjectError) {
      actions.clearObjectError();
    }
  }, [name, symbol, manualLat, manualLon, actions]);

  // Clear inputs on successful save (when savingObject transitions from true to false with no error)
  useEffect(() => {
    const wasSaving = prevSavingObjectRef.current;
    const isSaving = state.savingObject;
    prevSavingObjectRef.current = isSaving;

    // Detect successful save: was saving, now not saving, and no error
    if (wasSaving && !isSaving && !state.saveObjectError && name.trim()) {
      setName('');
      setManualLat('');
      setManualLon('');
      setIsPlacingMode(false);
    }
  }, [state.savingObject, state.saveObjectError, name]);

  const nameError = validateObjectName(name);

  useEffect(() => {
    if (isPlacingMode) {
      // Listen for map clicks when in placing mode
      const handleMapClick = (e: CustomEvent<{ lat: number; lon: number }>) => {
        if (isPlacingMode && name.trim() && !nameError) {
          // Clear error when starting new save attempt
          if (state.saveObjectError) {
            actions.clearObjectError();
          }
          actions.addObject({
            name: name.trim(),
            lat: e.detail.lat,
            lon: e.detail.lon,
            symbol,
          });
          // Inputs will be cleared on success via useEffect
        }
      };

      window.addEventListener('map-click', handleMapClick as EventListener);
      return () => {
        window.removeEventListener('map-click', handleMapClick as EventListener);
      };
    }
  }, [isPlacingMode, name, symbol, nameError, actions]);

  const handlePlaceOnMap = () => {
    if (!name.trim() || nameError) {
      return;
    }
    // Clear error when starting new save attempt
    if (state.saveObjectError) {
      actions.clearObjectError();
    }
    actions.startObjectPlacement();
    setIsPlacingMode(true);
  };

  const handleManualAdd = () => {
    if (!name.trim() || nameError) {
      return;
    }
    const lat = parseFloat(manualLat);
    const lon = parseFloat(manualLon);
    if (isNaN(lat) || isNaN(lon)) {
      return;
    }
    // Clear error when starting new save attempt
    if (state.saveObjectError) {
      actions.clearObjectError();
    }
    actions.addObject({
      name: name.trim(),
      lat,
      lon,
      symbol,
    });
    // Inputs will be cleared on success via useEffect
  };

  const canAdd = name.trim().length > 0 && !nameError;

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
        Objects
      </h2>

      {state.saveObjectError && (
        <div
          style={{
            padding: '12px',
            marginBottom: '12px',
            backgroundColor: '#f8d7da',
            color: '#721c24',
            border: '1px solid #f5c6cb',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        >
          {state.saveObjectError}
        </div>
      )}

      <div style={{ marginBottom: '12px' }}>
        <label
          style={{
            display: 'block',
            marginBottom: '4px',
            fontSize: '14px',
            fontWeight: '500',
          }}
        >
          Name:
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter object name"
          disabled={isPlacingMode}
          style={{
            width: '100%',
            padding: '6px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        />
        {nameError && (
          <div style={{ color: '#dc3545', fontSize: '12px', marginTop: '4px' }}>
            {nameError}
          </div>
        )}
      </div>

      <div style={{ marginBottom: '12px' }}>
        <label
          style={{
            display: 'block',
            marginBottom: '4px',
            fontSize: '14px',
            fontWeight: '500',
          }}
        >
          Symbol:
        </label>
        <select
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          disabled={isPlacingMode}
          style={{
            width: '100%',
            padding: '6px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontSize: '14px',
          }}
        >
          <option value="Marker">Marker</option>
          <option value="Jeep">Jeep</option>
        </select>
      </div>

      {isPlacingMode ? (
        <div>
          <div
            style={{
              padding: '8px',
              marginBottom: '12px',
              backgroundColor: '#fff3cd',
              color: '#856404',
              borderRadius: '4px',
              fontSize: '13px',
            }}
          >
            Click on the map to place the object
          </div>
          <button
            onClick={() => {
              setIsPlacingMode(false);
              actions.cancelObjectPlacement();
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              width: '100%',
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
      ) : (
        <div>
          <button
            onClick={handlePlaceOnMap}
            disabled={!canAdd || state.savingObject}
            style={{
              padding: '8px 16px',
              backgroundColor: canAdd && !state.savingObject ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: canAdd && !state.savingObject ? 'pointer' : 'not-allowed',
              width: '100%',
              marginBottom: '12px',
            }}
            onMouseOver={(e) => {
              if (canAdd && !state.savingObject) {
                e.currentTarget.style.backgroundColor = '#0056b3';
              }
            }}
            onMouseOut={(e) => {
              if (canAdd && !state.savingObject) {
                e.currentTarget.style.backgroundColor = '#007bff';
              }
            }}
          >
            Place on Map
          </button>

          <div style={{ marginBottom: '8px', fontSize: '13px', color: '#666' }}>
            Or enter coordinates manually:
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              type="number"
              value={manualLat}
              onChange={(e) => setManualLat(e.target.value)}
              placeholder="Lat"
              step="any"
              style={{
                flex: 1,
                padding: '6px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                fontSize: '14px',
              }}
            />
            <input
              type="number"
              value={manualLon}
              onChange={(e) => setManualLon(e.target.value)}
              placeholder="Lon"
              step="any"
              style={{
                flex: 1,
                padding: '6px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                fontSize: '14px',
              }}
            />
          </div>

          <button
            onClick={handleManualAdd}
            disabled={!canAdd || !manualLat || !manualLon || state.savingObject}
            style={{
              padding: '8px 16px',
              backgroundColor:
                canAdd && manualLat && manualLon && !state.savingObject
                  ? '#28a745'
                  : '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor:
                canAdd && manualLat && manualLon && !state.savingObject
                  ? 'pointer'
                  : 'not-allowed',
              width: '100%',
              marginBottom: '12px',
            }}
            onMouseOver={(e) => {
              if (canAdd && manualLat && manualLon && !state.savingObject) {
                e.currentTarget.style.backgroundColor = '#218838';
              }
            }}
            onMouseOut={(e) => {
              if (canAdd && manualLat && manualLon && !state.savingObject) {
                e.currentTarget.style.backgroundColor = '#28a745';
              }
            }}
          >
            Add with Coordinates
          </button>
        </div>
      )}

      <div style={{ marginTop: '16px', marginBottom: '12px' }}>
        <strong>Count:</strong> {state.objects.length}
      </div>

      {state.objects.length > 0 && (
        <div>
          <button
            onClick={actions.deleteAllObjects}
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

      {state.selectedObjectId && (
        <div style={{ marginTop: '12px' }}>
          <button
            onClick={() => actions.deleteObject(state.selectedObjectId!)}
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
  );
}
