# Map Application (Client + Server)

## Quick overview
- **Client**: React + Leaflet (draw polygons, add map objects, save/delete)
- **Server**: ASP.NET Core REST API (CRUD for polygons/objects)
- **Persistence**: local JSON file (`Server/MapApplication.Api/App_Data/db.json`)

---

## Run Server
1. Open solution:
   `Server/MapApplication.Server.sln`
2. Run project:
   `MapApplication.Api`
3. Swagger:
   `https://localhost:7076/swagger` (or the port shown in launchSettings)

---

## Run Client
1. Go to client:
   `cd Client`
2. Install:
   `npm install`
3. Create env:
   - Copy `Client/.env.example` -> `Client/.env`
   - Set: `VITE_API_BASE_URL=https://localhost:7076`
4. Run:
   `npm run dev`

---

## Detailed docs
- Client documentation: `Client/README.md`
- Server documentation: `Server/README.md`
