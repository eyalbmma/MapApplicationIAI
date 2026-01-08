using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using MapApplication.Application.DTOs.Requests;
using MapApplication.Application.DTOs.Responses;
using MapApplication.Application.Exceptions;
using MapApplication.Application.Interfaces.Persistence;
using MapApplication.Application.Interfaces.Services;
using MapApplication.Domain.Entities;

namespace MapApplication.Application.Services
{
    public class ObjectService : IObjectService
    {
        private readonly IRepository<MapObject> _repo;

        public ObjectService(IRepository<MapObject> repo)
        {
            _repo = repo;
        }

        public async Task<List<MapObjectResponse>> GetAllAsync()
        {
            var items = await _repo.GetAllAsync();
            return items.Select(ToResponse).ToList();
        }

        public async Task<MapObjectResponse?> GetByIdAsync(Guid id)
        {
            var item = await _repo.GetByIdAsync(id);
            return item == null ? null : ToResponse(item);
        }

        public async Task<MapObjectResponse> CreateAsync(CreateMapObjectRequest request)
        {
            // Normalize to prevent float duplicates
            var lat = Math.Round(request.Lat, 6);
            var lon = Math.Round(request.Lon, 6);

            var all = await _repo.GetAllAsync();
            var exists = all.Any(x =>
                Math.Round(x.Lat, 6) == lat &&
                Math.Round(x.Lon, 6) == lon);

            if (exists)
                throw new DuplicateCoordinatesException(lat, lon);
            if (string.IsNullOrWhiteSpace(request.Name))
                throw new ArgumentException("Name is required");
            var entity = new MapObject
            {
                Name = request.Name.Trim(),
                Symbol = string.IsNullOrWhiteSpace(request.Symbol) ? "Marker" : request.Symbol.Trim(),
            };

            // GeoJSON: [lon,lat]
            entity.Geometry.Lon = lon;
            entity.Geometry.Lat = lat;

            var created = await _repo.AddAsync(entity);
            return ToResponse(created);
        }

        public Task<bool> DeleteAsync(Guid id) => _repo.DeleteByIdAsync(id);

        public Task DeleteAllAsync() => _repo.DeleteAllAsync();

        private static MapObjectResponse ToResponse(MapObject e)
        {
            return new MapObjectResponse
            {
                Id = e.Id,
                Name = e.Name,
                Lat = e.Lat,
                Lon = e.Lon,
                Symbol = e.Symbol
            };
        }
    }
}
