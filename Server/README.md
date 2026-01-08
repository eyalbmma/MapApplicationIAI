\# Map Application — Server (ASP.NET Core REST API)



Short, exam-ready README for the server side of the Map Application. The server provides CRUD for Polygons and Map Objects using GeoJSON shapes. Current persistence is a simple JSON file backend (`App\_Data/db.json`) via a generic repository. (Note: MongoDB is not used in this repository.)



\## 1. Project overview

This API manages:

\- Polygons (GeoJSON Polygon features) — Create / Read / Delete

\- Map Objects (GeoJSON Point features) — Create / Read / Delete



Key characteristics:

\- Request DTOs accept GeoJSON-like features (`GeoJsonPolygonFeature`, `GeoJsonPointFeature`).

\- Response DTOs return simplified domain data (`PolygonResponse`, `MapObjectResponse`).

\- Persistence is implemented by `JsonRepository<T>` which serializes `JsonDbContext` to `App\_Data/db.json`.

\- Global error handling via `ExceptionHandlingMiddleware`.



\## 2. Architecture \& design decisions

\- Separation of Concerns / SRP:

&nbsp; - Controllers are thin and only validate/map requests (`PolygonsController`, `ObjectsController`).

&nbsp; - Services contain business logic (`PolygonService`, `ObjectService`).

&nbsp; - Repository layer abstracts persistence (`IRepository<T>` + `JsonRepository<T>`).

&nbsp; - Domain entities represent GeoJSON and convenience accessors (`MapApplication.Domain`).

\- DTOs vs Domain models:

&nbsp; - Request DTOs: `MapApplication.Application.DTOs.Requests.\*`

&nbsp; - Response DTOs: `MapApplication.Application.DTOs.Responses.\*`

&nbsp; - Domain entities in `MapApplication.Domain` store GeoJSON and expose convenience properties (e.g., `Polygon.Points`, `MapObject.Lat/Lon`).

\- Validation \& error handling:

&nbsp; - Controllers perform basic shape/required-field checks.

&nbsp; - Business validation (duplicate coordinates) is enforced in services and throws `DuplicateCoordinatesException`.

&nbsp; - `ExceptionHandlingMiddleware` maps domain/business exceptions to HTTP responses (409 for duplicates) and unexpected exceptions to 500.

\- Why these patterns:

&nbsp; - Clarity for an exam reviewer, testability (interfaces + DI), and maintainability (easy to swap persistence).



\## 3. Folder / project structure

Projects in solution:

\- `MapApplication.Api` — HTTP API, controllers, DI composition, middleware, `Program.cs`, `App\_Data/db.json`.

\- `MapApplication.Application` — service interfaces, service implementations, DTOs, application exceptions.

\- `MapApplication.Infrastructure` — persistence implementations, DI helpers (`InfrastructureDI`), options (`JsonDbOptions`).

\- `MapApplication.Domain` — entities and GeoJSON value objects.



Responsibilities:

\- API: request routing, validation, swagger, CORS, global middleware.

\- Application: business rules, DTO mapping.

\- Infrastructure: persistence and repository registration.

\- Domain: canonical GeoJSON models and domain logic.



\## 4. API endpoints (high level)



Polygons

\- GET `/api/polygons`

&nbsp; - Returns all polygons.

&nbsp; - Response: `200 OK` → `List<PolygonResponse>` where `PolygonResponse` = `{ id, name, points: \[{x: lat, y: lon}] }`.



\- POST `/api/polygons`

&nbsp; - Create polygon from `GeoJsonPolygonFeature`.

&nbsp; - Request JSON: `{ type: "Feature", properties: { name }, geometry: { type: "Polygon", coordinates: \[ \[ \[lon,lat], ... ] ] } }`

&nbsp; - Validations: name required, ring must have at least 4 coordinates (closing point allowed).

&nbsp; - Response: `201 Created` with `Location` header and `PolygonResponse` body.



\- DELETE `/api/polygons/{id}`

&nbsp; - Delete polygon by id.

&nbsp; - Response: `204 No Content` or `404 Not Found`.



\- DELETE `/api/polygons`

&nbsp; - Delete all polygons.

&nbsp; - Response: `204 No Content`.



Objects

\- GET `/api/objects`

&nbsp; - Returns all objects.

&nbsp; - Response: `200 OK` → `List<MapObjectResponse>` where `MapObjectResponse` = `{ id, name, lat, lon, symbol }`.



\- POST `/api/objects`

&nbsp; - Create object from `GeoJsonPointFeature`.

&nbsp; - Request JSON: `{ type: "Feature", properties: { name, symbol? }, geometry: { type: "Point", coordinates: \[ lon, lat ] } }`

&nbsp; - Validations: name required, coordinates length == 2.

&nbsp; - Duplicate coordinates are rejected (rounded to 6 decimals).

&nbsp; - Response: `201 Created` with `MapObjectResponse`.



\- DELETE `/api/objects/{id}`

&nbsp; - Delete object by id.

&nbsp; - Response: `204 No Content` or `404 Not Found`.



\- DELETE `/api/objects`

&nbsp; - Delete all objects.

&nbsp; - Response: `204 No Content`.



\## 5. Data model

\- `JsonDbContext` (persistence) contains `List<Polygon> Polygons` and `List<MapObject> Objects`. Serialized to `App\_Data/db.json`.

\- GeoJSON conventions used:

&nbsp; - Polygon: `GeoJsonPolygon` with `Type = "Polygon"` and `Coordinates` type `List<List<double\[]>>`. Coordinates order: `\[longitude, latitude]`.

&nbsp; - Point: `GeoJsonPoint` with `Coordinates = double\[2]` and convenience `Lon` / `Lat` properties.

\- Domain convenience:

&nbsp; - `Polygon.Points` returns a list of `{ X = lat, Y = lon }` for compatibility with existing DTOs.



\## 6. Flow examples



Save Polygon

1\. Client POSTs GeoJSON feature to `/api/polygons`.

2\. `PolygonsController` validates shape and name, calls `PolygonService.CreateAsync`.

3\. `PolygonService` normalizes the ring (removes closing point if duplicated), sets `entity.Geometry.Coordinates`, calls `\_repo.AddAsync(entity)`.

4\. `JsonRepository` reads `App\_Data/db.json`, appends polygon to `Polygons`, writes file.

5\. Controller returns `201 Created` with `PolygonResponse`.



Save Object

1\. Client POSTs GeoJSON point to `/api/objects`.

2\. `ObjectsController` validates shape and maps to `CreateMapObjectRequest`.

3\. `ObjectService` normalizes coords (round to 6 decimals), checks duplicates via `\_repo.GetAllAsync()`.

4\. If unique, builds `MapObject` entity and calls `\_repo.AddAsync(entity)` which persists to `App\_Data/db.json`.

5\. Controller returns `201 Created` with `MapObjectResponse`. Duplicate -> `DuplicateCoordinatesException` -> middleware returns `409 Conflict`.



\## 7. How to run locally



Prerequisites:

\- .NET 8 SDK.

\- Visual Studio 2022 or `dotnet` CLI.

\- MongoDB: N/A for this codebase (persistence is file-based). To use MongoDB, implement an `IRepository<T>` backed by MongoDB and register it in `InfrastructureDI`.



Configuration:

\- Default JSON DB path: `App\_Data/db.json` (configured by `MapApplication.Infrastructure.Options.JsonDbOptions`).

\- Visual Studio launch profiles are in `MapApplication.Api\\Properties\\launchSettings.json` (see \_\_launchSettings\_\_).



Run:

\- Restore: `dotnet restore`

\- Build: `dotnet build`

\- Run: `dotnet run --project MapApplication.Api`



Local URLs (from `MapApplication.Api\\Properties\\launchSettings.json`):

\- HTTP: `http://localhost:5078`

\- HTTPS: `https://localhost:7076`

\- IIS Express app URL (if using IIS profile): `http://localhost:31343`

\- Swagger UI (development): `http://localhost:5078/swagger` or `https://localhost:7076/swagger`



Quick test:

\- Open Swagger UI at `/swagger` and exercise endpoints.

\- Or use `curl` / Postman with the example request bodies above.



\## 8. Notes

\- CORS policy: `AllowReact` (registered in `Program.cs`) allows `http://localhost:5174` and allows any header/method.

\- Logging: standard ASP.NET Core logging. `ExceptionHandlingMiddleware` logs warnings for duplicate coordinates and errors for unhandled exceptions.

\- Known limitations \& assumptions:

&nbsp; - Persistence uses a single JSON file; not suitable for production concurrency or multi-instance use.

&nbsp; - No authentication/authorization.

&nbsp; - No paging/filtering on GET endpoints.

&nbsp; - Duplicate detection uses coordinate rounding to 6 decimals.



\## 9. Quick code pointers

\- Startup \& DI: `MapApplication.Api\\Program.cs`

\- Middleware: `MapApplication.Api\\Middleware\\ExceptionHandlingMiddleware.cs`

\- Controllers: `MapApplication.Api\\Controllers\\PolygonsController.cs`, `MapApplication.Api\\Controllers\\ObjectsController.cs`

\- Services: `MapApplication.Application\\Services\\PolygonService.cs`, `MapApplication.Application\\Services\\ObjectService.cs`

\- Repository: `MapApplication.Infrastructure\\Persistence\\Repositories\\JsonRepository.cs`

\- Domain models: `MapApplication.Domain\\\*`

\- Data file: `MapApplication.Api\\App\_Data\\db.json`





