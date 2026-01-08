using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MapApplication.Application.Interfaces.Persistence
{
    public interface IRepository<T>
    {
        Task<List<T>> GetAllAsync();
        Task<T?> GetByIdAsync(Guid id);

        Task<T> AddAsync(T entity);
        Task<List<T>> ReplaceAllAsync(List<T> entities);

        Task<bool> DeleteByIdAsync(Guid id);
        Task DeleteAllAsync();
    }
}
