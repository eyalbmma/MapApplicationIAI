import { MapProvider } from './state/MapProvider'
import MapPage from './pages/MapPage'

function App() {
  return (
    <MapProvider>
      <MapPage />
    </MapProvider>
  )
}

export default App
