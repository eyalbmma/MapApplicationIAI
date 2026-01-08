using MapApplication.Application.DTOs.Requests;
using MapApplication.Application.DTOs.Responses;
using MapApplication.Application.Interfaces.Persistence;
using MapApplication.Application.Interfaces.Services;
using MapApplication.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace MapApplication.Application.Services
{
    public class PolygonService : IPolygonService
    {
        private readonly IRepository<Polygon> _repo;

        public PolygonService(IRepository<Polygon> repo)
        {
            _repo = repo;
        }

        public async Task<List<PolygonResponse>> GetAllAsync()
        {
            var items = await _repo.GetAllAsync();
            return items.Select(ToResponse).ToList();
        }

        public async Task<PolygonResponse?> GetByIdAsync(Guid id)
        {
            var item = await _repo.GetByIdAsync(id);
            return item == null ? null : ToResponse(item);
        }

        public async Task<PolygonResponse> CreateAsync(DTOs.Requests.GeoJsonPolygonFeature feature)
        {
            var name = feature.Properties.Name.Trim();

            var ring = feature.Geometry.Coordinates.First();

            // GeoJSON: [lon,lat]
            var points = ring
                .Take(ring.Count - 1) // להסיר נקודת סגירה כפולה
                .Select(c => (
                    lat: Math.Round(c[1], 6),
                    lon: Math.Round(c[0], 6)
                ))
                .ToList();

            var entity = new Polygon
            {
                Name = name
            };

            entity.Geometry.Type = "Polygon";
            entity.Geometry.Coordinates = feature.Geometry.Coordinates;

            var created = await _repo.AddAsync(entity);
            return ToResponse(created);
        }


        public Task<bool> DeleteAsync(Guid id) => _repo.DeleteByIdAsync(id);

        public Task DeleteAllAsync() => _repo.DeleteAllAsync();

        private static PolygonResponse ToResponse(Polygon p)
        {
            // DTO keeps your old shape: Points = [{X,Y}] where X=lat, Y=lon
            return new PolygonResponse
            {
                Id = p.Id,
                Name = p.Name,
                Points = p.Points
                    .Select(pt => new GeoPointResponse { X = pt.X, Y = pt.Y })
                    .ToList()
            };
        }

        private static bool SamePoint(double[] a, double[] b)
        {
            if (a == null || b == null || a.Length < 2 || b.Length < 2) return false;
            return a[0] == b[0] && a[1] == b[1];
        }
    }
}
