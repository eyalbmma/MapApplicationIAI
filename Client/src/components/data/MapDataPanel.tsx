import { useMap } from '../../state/useMap';

export default function MapDataPanel() {
  const { state } = useMap();

  return (
    <div
      style={{
        padding: '16px',
        border: '1px solid #ccc',
        borderRadius: '4px',
        backgroundColor: '#f9f9f9',
      }}
    >
      <h2 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 'bold' }}>
        Map Data
      </h2>

      {state.objects.length === 0 ? (
        <div style={{ color: '#666', fontSize: '14px' }}>No objects to display</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '14px',
            }}
          >
            <thead>
              <tr
                style={{
                  backgroundColor: '#e9ecef',
                  borderBottom: '2px solid #dee2e6',
                }}
              >
                <th
                  style={{
                    padding: '8px',
                    textAlign: 'left',
                    fontWeight: 'bold',
                    borderRight: '1px solid #dee2e6',
                  }}
                >
                  Object
                </th>
                <th
                  style={{
                    padding: '8px',
                    textAlign: 'left',
                    fontWeight: 'bold',
                    borderRight: '1px solid #dee2e6',
                  }}
                >
                  Lat
                </th>
                <th
                  style={{
                    padding: '8px',
                    textAlign: 'left',
                    fontWeight: 'bold',
                  }}
                >
                  Lon
                </th>
              </tr>
            </thead>
            <tbody>
              {state.objects.map((obj) => (
                <tr
                  key={obj.id}
                  style={{
                    borderBottom: '1px solid #dee2e6',
                    backgroundColor:
                      obj.id === state.selectedObjectId ? '#e7f3ff' : 'white',
                  }}
                >
                  <td
                    style={{
                      padding: '8px',
                      borderRight: '1px solid #dee2e6',
                    }}
                  >
                    {obj.name} ({obj.symbol})
                  </td>
                  <td
                    style={{
                      padding: '8px',
                      borderRight: '1px solid #dee2e6',
                    }}
                  >
                    {obj.lat.toFixed(6)}
                  </td>
                  <td style={{ padding: '8px' }}>{obj.lon.toFixed(6)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
