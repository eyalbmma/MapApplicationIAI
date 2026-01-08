using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MapApplication.Application.DTOs.Requests;
using MapApplication.Application.DTOs.Responses;

namespace MapApplication.Application.Interfaces.Services
{
    public interface IObjectService
    {
        Task<List<MapObjectResponse>> GetAllAsync();
        Task<MapObjectResponse?> GetByIdAsync(Guid id);
        Task<MapObjectResponse> CreateAsync(CreateMapObjectRequest request);
        Task<bool> DeleteAsync(Guid id);
        Task DeleteAllAsync();
    }
}
