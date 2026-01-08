using MapApplication.Application.DTOs.Requests;
using MapApplication.Application.DTOs.Responses;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MapApplication.Application.Interfaces.Services
{
    public interface IPolygonService
    {
        Task<List<PolygonResponse>> GetAllAsync();
        Task<PolygonResponse?> GetByIdAsync(Guid id);
        Task<PolygonResponse> CreateAsync(DTOs.Requests.GeoJsonPolygonFeature feature);
        Task<bool> DeleteAsync(Guid id);
        Task DeleteAllAsync();
    }
}
