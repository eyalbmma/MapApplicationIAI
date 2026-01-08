# Map Application - Client (React + Leaflet)

## Overview

This is a React-based web client for an interactive map application. Users can:

- **Draw polygons** on a Leaflet map by clicking points, close polygons by clicking near the first point, and save them with a name
- **Add map objects** (markers or custom symbols like "Jeep") either by clicking on the map or entering coordinates manually
- **View saved polygons and objects** on the map with selection highlighting
- **Delete polygons/objects** individually or in bulk
- **View map data** in a read-only table showing all objects with coordinates

The application uses a Context-based state management pattern with a single source of truth (`MapProvider`) and communicates with a backend API via REST endpoints.

---

## Tech Stack

- **React 18.2.0** - UI framework
- **TypeScript 5.2.2** - Type safety
- **Leaflet 1.9.4** - Map rendering library
- **react-leaflet 4.2.1** - React bindings for Leaflet
- **Vite 5.0.8** - Build tool and dev server
- **Context API** - State management (no Redux/state library)

---

## UI Layout

The application has a **4-panel layout**:

1. **Map Panel (Left, 60% width)**
   - Interactive Leaflet map showing saved polygons and objects
   - Draft polygon rendering (Polyline when open, Polygon when closed)
   - Click handlers for drawing polygons and placing objects

2. **Polygon Panel (Top Right)**
   - "Add Polygon" button to start drawing mode
   - Name input, points counter, Save/Cancel buttons when drawing
   - Delete buttons (selected/all polygons)
   - Polygon count display

3. **Objects Panel (Mid Right)**
   - Name and symbol inputs
   - "Place on Map" button (enters placement mode)
   - Manual coordinate entry option
   - Cancel button during placement

4. **Map Data Table (Bottom Right)**
   - Read-only table listing all objects with name, symbol, lat, lon
   - Highlights selected object row

---

## Project Structure

```
src/
├── main.tsx                    # React entry point, mounts App
├── App.tsx                     # Top-level component, wraps MapProvider
├── pages/
│   └── MapPage.tsx             # Main page layout, orchestrates panels and triggers initial data load
├── state/
│   ├── MapContext.tsx          # Type definitions for MapState, MapActions, MapContextValue
│   ├── MapProvider.tsx          # State owner: manages all map state, implements actions, provides context
│   └── useMap.ts               # Hook to access MapContext (throws if used outside provider)
├── components/
│   ├── map/
│   │   ├── MapPanel.tsx        # Bridge component: reads context, passes props to MapCanvas
│   │   └── MapCanvas.tsx       # Leaflet map component: renders polygons/objects, handles map clicks
│   ├── polygons/
│   │   └── PolygonPanel.tsx   # Polygon UI controls: Add/Save/Cancel/Delete buttons, name input
│   ├── objects/
│   │   └── ObjectsPanel.tsx    # Object UI controls: Add/Cancel buttons, name/symbol inputs
│   └── data/
│       └── MapDataPanel.tsx    # Read-only table displaying all objects with coordinates
├── api/
│   ├── httpClient.ts           # Fetch wrapper: baseUrl config, error handling, get/post/del helpers
│   ├── polygonsApi.ts          # Polygon API client: list/get/create/delete, GeoJSON normalization
│   └── objectsApi.ts           # Object API client: list/get/create/delete, GeoJSON normalization
├── utils/
│   ├── mappers.ts              # Data conversion: LatLng ↔ GeoPoint, GeoJSON coordinate conversions
│   ├── validators.ts           # Form validation: polygon name/points, object name (UI feedback only)
│   └── polygonGeometry.ts     # Geometry logic: isPolygonClosed(), CLOSED_EPS_METERS constant
└── types/
    ├── polygons.ts             # Polygon DTOs: CreatePolygonRequest, PolygonResponse, GeoPoint
    └── objects.ts              # Object DTOs: CreateMapObjectRequest, MapObjectResponse
```

### Folder Responsibilities (SRP/SOC)

- **`pages/`** - Page-level composition and layout
- **`state/`** - Centralized state management (single source of truth)
- **`components/`** - Reusable UI components (presentation + user interaction)
- **`api/`** - API communication layer (normalization, error handling)
- **`utils/`** - Pure utility functions (mappers, validators, geometry)
- **`types/`** - TypeScript type definitions for DTOs

---

## State Management & Data Flow

### Single Source of Truth: MapProvider

All application state is managed in `MapProvider` (`src/state/MapProvider.tsx`). The state includes:

**Polygon State:**
- `isDrawingPolygon: boolean` - Whether user is currently drawing
- `draftPolygonLatLngs: LatLng[]` - Current polygon vertices being drawn
- `draftPolygonName: string` - Name input value
- `polygons: PolygonResponse[]` - All saved polygons
- `selectedPolygonId?: string` - Currently selected polygon

**Object State:**
- `objects: MapObjectResponse[]` - All saved objects
- `selectedObjectId?: string` - Currently selected object
- `isPlacingObject: boolean` - Whether user is in placement mode

**Loading/Saving Flags:**
- `loadingPolygons`, `loadingObjects` - Data fetch in progress
- `savingPolygon`, `savingObject` - Save operation in progress

**Errors:**
- `error?: string` - General error (polygon-related)
- `saveObjectError?: string` - Object-specific error

### Props vs Context

**Context (`useMap` hook) is used by:**
- `MapPage` - Reads `actions` to call `loadAll()` on mount
- `MapPanel` - Reads `state` to pass props to `MapCanvas`
- `PolygonPanel` - Reads `state` and calls `actions` (startPolygonDrawing, saveDraftPolygon, etc.)
- `ObjectsPanel` - Reads `state` and calls `actions` (startObjectPlacement, addObject, etc.)
- `MapDataPanel` - Reads `state.objects` to display table

**Props are used for:**
- `MapPanel` → `MapCanvas`: Data props (`polygons`, `objects`, `isDrawingPolygon`, `draftPolygonLatLngs`, etc.) and callback props (`onPolygonCreated`, `onPolygonClick`, `onObjectClick`)

**Why props for MapCanvas?**
- `MapCanvas` is a Leaflet component that needs explicit props for rendering
- Props make data flow explicit and testable
- `MapPanel` acts as a bridge, transforming context state into props

---

## Core User Flows

### A) Draw + Save Polygon Flow

**Step 1: User clicks "Add Polygon"**
- **File:** `src/components/polygons/PolygonPanel.tsx`
- **Action:** Button `onClick={actions.startPolygonDrawing}` (line 54)
- **Implementation:** `MapProvider.startPolygonDrawing()` (`src/state/MapProvider.tsx`, lines 98-105)
- **State Change:** Sets `isDrawingPolygon: true`, `draftPolygonLatLngs: []`, `draftPolygonName: ''`

**Step 2: User clicks on map to add points**
- **File:** `src/components/map/MapCanvas.tsx`
- **Handler:** `MapClickHandler.useMapEvents({ click: ... })` (lines 58-93)
- **Logic:** 
  - Checks if polygon is closed (`isPolygonClosed(draftPolygonLatLngs)`) - if yes, blocks further clicks
  - Adds point to local `clickPointsRef.current`
  - Calls `onPolygonCreated([...clickPointsRef.current])` (line 91)
- **Prop → Action:** `onPolygonCreated` is wired to `actions.setDraftPolygon` (`MapPanel.tsx`, line 17)
- **State Update:** `MapProvider.setDraftPolygon()` updates `draftPolygonLatLngs` (lines 117-119)
- **UI Update:** `MapCanvas` re-renders draft shape as `Polyline` (lines 165-172)

**Step 3: User closes polygon by clicking near first point**
- **File:** `src/components/map/MapCanvas.tsx`
- **Logic:** `MapClickHandler` checks if `currentPoints.length >= 3` and distance to first point `<= CLOSE_DISTANCE_METERS` (5000m) (lines 80-86)
- **Action:** Calls `onPolygonCreated([...currentPoints, firstPoint])` - appends first point to close ring (line 85)
- **State Update:** `draftPolygonLatLngs` now has first point repeated at end
- **UI Update:** `MapCanvas` renders draft as `Polygon` instead of `Polyline` (line 153 checks `isPolygonClosed(draftPolygonLatLngs)`)

**Step 4: Save button becomes enabled**
- **File:** `src/components/polygons/PolygonPanel.tsx`
- **Logic:** `canSave` calculation (lines 16-20):
  ```typescript
  canSave = state.isDrawingPolygon && 
            !nameError && 
            state.draftPolygonName.trim().length > 0 && 
            isPolygonClosed(state.draftPolygonLatLngs)
  ```
- **Geometry Check:** `isPolygonClosed()` from `src/utils/polygonGeometry.ts`:
  - Returns `false` if `latlngs.length < 4`
  - Returns `true` if `first.distanceTo(last) <= CLOSED_EPS_METERS` (1 meter)
- **Note:** `pointsError` (>= 3 points) is shown for UI feedback but does NOT enable Save

**Step 5: User clicks Save**
- **File:** `src/components/polygons/PolygonPanel.tsx`
- **Action:** Button `onClick={actions.saveDraftPolygon}` (line 199)
- **Implementation:** `MapProvider.saveDraftPolygon()` (`src/state/MapProvider.tsx`, lines 125-171)

**Step 6: Validation & Safety Check**
- **File:** `src/state/MapProvider.tsx`
- **Validates:** Name and points count (lines 127-132)
- **Safety Check:** `if (!isPolygonClosed(state.draftPolygonLatLngs))` - sets error and returns (lines 136-139)
- **Sets:** `savingPolygon: true` (line 143)

**Step 7: API Call**
- **File:** `src/state/MapProvider.tsx`
- **Mapper:** Converts `draftPolygonLatLngs` to `GeoPoint[]` via `latLngsToGeoPoints()` (`src/utils/mappers.ts`, line 26)
- **API Call:** `polygonsApi.create({ name, points })` (line 149)
- **Implementation:** `src/api/polygonsApi.ts`, `create()` function (lines 123-145):
  - Converts `GeoPoint[]` to GeoJSON `Feature<Polygon>` format
  - Ensures closed ring (appends first coordinate if not closed)
  - Calls `post('/api/polygons', feature)` via `httpClient.post()`
- **HTTP Client:** `src/api/httpClient.ts`, `post()` function (lines 79-90):
  - Sends `POST` to `${baseUrl}/api/polygons`
  - Body: JSON stringified GeoJSON Feature
  - Returns normalized `PolygonResponse`

**Step 8: State Update & UI Refresh**
- **File:** `src/state/MapProvider.tsx`
- **On Success:** Updates state (lines 154-161):
  - Adds `created` polygon to `polygons` array
  - Sets `isDrawingPolygon: false`, clears `draftPolygonLatLngs` and `draftPolygonName`
  - Sets `savingPolygon: false`
- **UI Updates:**
  - `PolygonPanel` switches back to list view (no longer drawing)
  - `MapCanvas` renders new saved polygon in "saved polygons" layer (lines 130-148)
  - Map shows filled polygon with default styling

### B) Add + Save Objects Flow

**Step 1: User enters name and selects symbol**
- **File:** `src/components/objects/ObjectsPanel.tsx`
- **State:** Local component state (`name`, `symbol`) (lines 7-8)

**Step 2: User clicks "Place on Map" or enters coordinates manually**
- **File:** `src/components/objects/ObjectsPanel.tsx`
- **Option A - Place on Map:** `handlePlaceOnMap()` (lines 64-74):
  - Calls `actions.startObjectPlacement()` (line 72)
  - Sets local `isPlacingMode: true`
  - Listens for `map-click` window event (lines 38-62)
- **Option B - Manual:** `handleManualAdd()` (lines 76-96):
  - Parses `manualLat` and `manualLon`
  - Calls `actions.addObject({ name, lat, lon, symbol })` (line 89)

**Step 3: Map click (if placing on map)**
- **File:** `src/components/map/MapCanvas.tsx`
- **Handler:** `MapClickHandler` detects `isPlacingObject: true` (line 60)
- **Action:** Dispatches `window.dispatchEvent(new CustomEvent('map-click', { detail: { lat, lon } }))` (lines 62-66)
- **Listener:** `ObjectsPanel` receives event and calls `actions.addObject()` (lines 47-52)

**Step 4: API Call**
- **File:** `src/state/MapProvider.tsx`
- **Action:** `addObject()` function (lines 230-271)
- **API Call:** `objectsApi.create({ name, lat, lon, symbol })` (line 239)
- **Implementation:** `src/api/objectsApi.ts`, `create()` function (lines 112-127):
  - Builds GeoJSON `Feature<Point>` with `properties.name`, `properties.symbol`, `geometry.coordinates: [lon, lat]`
  - Calls `post('/api/objects', feature)` via `httpClient.post()`
- **HTTP:** `POST` to `${baseUrl}/api/objects`

**Step 5: State Update & UI Refresh**
- **File:** `src/state/MapProvider.tsx`
- **On Success:** Updates state (lines 240-246):
  - Adds object to `objects` array
  - Sets `isPlacingObject: false`, `savingObject: false`
- **UI Updates:**
  - `MapCanvas` renders new object as `Marker` with custom icon if symbol is "Jeep" (lines 178-191)
  - `MapDataPanel` table updates to show new object row
  - `ObjectsPanel` clears inputs via `useEffect` detecting successful save (lines 22-34)

---

## API Endpoints (Client Perspective)

### Polygons Endpoints

- **GET `/api/polygons`** - List all polygons
  - Called by: `polygonsApi.list()` → `MapProvider.loadPolygons()`
  - Returns: `PolygonResponse[]` (normalized from GeoJSON FeatureCollection or array)

- **GET `/api/polygons/:id`** - Get polygon by ID
  - Called by: `polygonsApi.getById(id)`
  - Returns: `PolygonResponse`

- **POST `/api/polygons`** - Create new polygon
  - Called by: `polygonsApi.create(dto)` → `MapProvider.saveDraftPolygon()`
  - Body: GeoJSON `Feature<Polygon>` with `properties.name` and `geometry.coordinates` (closed ring)
  - Returns: `PolygonResponse`

- **DELETE `/api/polygons/:id`** - Delete polygon by ID
  - Called by: `polygonsApi.deleteById(id)` → `MapProvider.deletePolygon(id)`

- **DELETE `/api/polygons`** - Delete all polygons
  - Called by: `polygonsApi.deleteAll()` → `MapProvider.deleteAllPolygons()`

### Objects Endpoints

- **GET `/api/objects`** - List all objects
  - Called by: `objectsApi.list()` → `MapProvider.loadObjects()`
  - Returns: `MapObjectResponse[]`

- **GET `/api/objects/:id`** - Get object by ID
  - Called by: `objectsApi.getById(id)`
  - Returns: `MapObjectResponse`

- **POST `/api/objects`** - Create new object
  - Called by: `objectsApi.create(dto)` → `MapProvider.addObject(dto)`
  - Body: GeoJSON `Feature<Point>` with `properties.name`, `properties.symbol`, `geometry.coordinates: [lon, lat]`
  - Returns: `MapObjectResponse`

- **DELETE `/api/objects/:id`** - Delete object by ID
  - Called by: `objectsApi.deleteById(id)` → `MapProvider.deleteObject(id)`

- **DELETE `/api/objects`** - Delete all objects
  - Called by: `objectsApi.deleteAll()` → `MapProvider.deleteAllObjects()`

### Base URL Configuration

- **File:** `src/api/httpClient.ts` (lines 1-4)
- **Environment Variable:** `VITE_API_BASE_URL`
- **Usage:** `const baseUrl = import.meta.env.VITE_API_BASE_URL`
- **Error:** Throws if `VITE_API_BASE_URL` is not defined
- **Setup:** Create `.env` file in `Client/` directory with:
  ```
  VITE_API_BASE_URL=https://localhost:7076
  ```
  (or your server URL)

---

## How to Run Locally

### Prerequisites

- **Node.js** (version not specified in package.json, but Vite 5.0.8 requires Node 18+)
- **npm** or **yarn**

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

Starts Vite dev server (typically on `http://localhost:5173`)

### Build for Production

```bash
npm run build
```

Outputs to `dist/` directory

### Preview Production Build

```bash
npm run preview
```

### Configuration

1. **Create `.env` file** in the `Client/` directory:
   ```
   VITE_API_BASE_URL=https://localhost:7076
   ```
   (Replace with your actual server URL)

2. **Restart dev server** after changing `.env` file

### Common Troubleshooting

**CORS Errors:**
- Ensure backend server allows requests from your client origin
- Check server CORS configuration

**"VITE_API_BASE_URL is not defined" Error:**
- Create `.env` file in `Client/` directory
- Set `VITE_API_BASE_URL` to your server URL
- Restart Vite dev server

**Server Not Running:**
- Ensure backend server is running on the configured port
- Check `VITE_API_BASE_URL` matches server URL

**Wrong Base URL:**
- Verify `.env` file exists and has correct `VITE_API_BASE_URL`
- Check for typos in URL (http vs https, port number)
- Restart dev server after changes

**API Errors:**
- Check browser console for error messages
- Verify server endpoints match expected format (GeoJSON Feature/FeatureCollection)
- Check network tab for actual request/response

---

## Design Decisions & Notes

### Single Responsibility Principle (SRP)

- **State Management:** `MapProvider` owns all state; components consume via context
- **API Layer:** `polygonsApi`/`objectsApi` handle normalization and HTTP calls
- **Geometry Logic:** `polygonGeometry.ts` is the single source of truth for polygon closure detection
- **Validation:** `validators.ts` provides UI feedback only; actual save logic uses geometry checks

### Single Source of Truth for Polygon Closure

- **File:** `src/utils/polygonGeometry.ts`
- **Exports:** `CLOSED_EPS_METERS = 1` (constant) and `isPolygonClosed(latlngs: LatLng[]): boolean` (function)
- **Usage:** 
  - `MapCanvas` uses it to decide Polyline vs Polygon rendering
  - `PolygonPanel` uses it for `canSave` calculation
  - `MapProvider` uses it as safety check before saving
- **Rationale:** Prevents duplication, ensures consistent behavior across components

### Validation Strategy

- **UI Validation:** `validators.ts` functions (`validatePolygonName`, `validatePolygonPoints`) show error messages to users
- **Save Guard:** `canSave` in `PolygonPanel` does NOT depend on `pointsError` (>= 3 points); it requires `isPolygonClosed() === true`
- **Server Validation:** `MapProvider.saveDraftPolygon()` validates name/points AND checks `isPolygonClosed()` before API call
- **Rationale:** UI feedback is separate from business logic; geometry correctness is enforced at save time

### No Direct API Calls from Components

- **Pattern:** Components call `MapProvider` actions; `MapProvider` calls API services
- **Benefits:**
  - Centralized error handling
  - Consistent state updates
  - Easier testing (mock actions instead of HTTP)
  - Single point of change for API logic

### Props vs Context Trade-off

- **Context:** Used for state/actions that multiple components need (polygons, objects, drawing state)
- **Props:** Used for `MapPanel` → `MapCanvas` to make data flow explicit and enable Leaflet component rendering
- **Rationale:** `MapCanvas` is a Leaflet component that benefits from explicit props; `MapPanel` bridges context to props

### Constants Separation

- **`CLOSE_DISTANCE_METERS = 5000`** (in `MapCanvas.tsx`): Distance threshold for "click near first point to close" action
- **`CLOSED_EPS_METERS = 1`** (in `polygonGeometry.ts`): Distance threshold for "polygon is closed" detection
- **Rationale:** Different purposes - one for user interaction, one for geometry validation

---

## File Reference Quick Guide

| Component/File | Purpose | Key Functions |
|---------------|---------|---------------|
| `MapProvider.tsx` | State owner | `startPolygonDrawing()`, `saveDraftPolygon()`, `addObject()`, `loadPolygons()`, `loadObjects()` |
| `MapCanvas.tsx` | Map rendering | `MapClickHandler` (handles clicks), renders `Polygon`/`Polyline`/`Marker` |
| `PolygonPanel.tsx` | Polygon UI | `canSave` logic, Save/Cancel/Delete buttons |
| `ObjectsPanel.tsx` | Object UI | Placement mode, manual entry, map click listener |
| `polygonGeometry.ts` | Geometry logic | `isPolygonClosed()` - single source of truth |
| `polygonsApi.ts` | Polygon API | `create()`, `list()`, `deleteById()`, `deleteAll()` |
| `objectsApi.ts` | Object API | `create()`, `list()`, `deleteById()`, `deleteAll()` |
| `httpClient.ts` | HTTP wrapper | `get()`, `post()`, `del()` with error handling |

---

## License

Private project - not for distribution.

