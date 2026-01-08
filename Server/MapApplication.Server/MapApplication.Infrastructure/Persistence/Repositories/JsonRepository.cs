using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using MapApplication.Application.Interfaces.Persistence;
using MapApplication.Domain.Entities;
using MapApplication.Infrastructure.Options;
using MapApplication.Infrastructure.Persistence.JsonDb;
using Microsoft.Extensions.Options;

namespace MapApplication.Infrastructure.Persistence.Repositories
{
    public class JsonRepository<T> : IRepository<T>
    {
        private static readonly SemaphoreSlim _lock = new(1, 1);

        private readonly JsonDbOptions _options;

        public JsonRepository(IOptions<JsonDbOptions> options)
        {
            _options = options.Value;
        }

        public async Task<List<T>> GetAllAsync()
        {
            var db = await LoadAsync();
            return GetCollection(db).ToList();
        }

        public async Task<T?> GetByIdAsync(Guid id)
        {
            var all = await GetAllAsync();
            return all.FirstOrDefault(e => GetId(e) == id);
        }

        public async Task<T> AddAsync(T entity)
        {
            var db = await LoadAsync();
            var collection = GetCollection(db);

            // אם אין Id (Guid.Empty) נייצר אחד (רק עבור Entities שלנו)
            EnsureId(entity);

            collection.Add(entity);
            SetCollection(db, collection);

            await SaveAsync(db);
            return entity;
        }

        public async Task<List<T>> ReplaceAllAsync(List<T> entities)
        {
            var db = await LoadAsync();

            foreach (var e in entities)
                EnsureId(e);

            SetCollection(db, entities);
            await SaveAsync(db);

            return entities;
        }

        public async Task<bool> DeleteByIdAsync(Guid id)
        {
            var db = await LoadAsync();
            var collection = GetCollection(db);

            var before = collection.Count;
            collection = collection.Where(e => GetId(e) != id).ToList();

            SetCollection(db, collection);
            await SaveAsync(db);

            return before != collection.Count;
        }

        public async Task DeleteAllAsync()
        {
            var db = await LoadAsync();
            SetCollection(db, new List<T>());
            await SaveAsync(db);
        }

        // -------------------------
        // Private helpers
        // -------------------------

        private async Task<JsonDbContext> LoadAsync()
        {
            await _lock.WaitAsync();
            try
            {
                var path = ResolvePath();

                if (!File.Exists(path))
                    return new JsonDbContext();

                var json = await File.ReadAllTextAsync(path);
                if (string.IsNullOrWhiteSpace(json))
                    return new JsonDbContext();

                return JsonSerializer.Deserialize<JsonDbContext>(json, JsonOptions())
                       ?? new JsonDbContext();
            }
            finally
            {
                _lock.Release();
            }
        }

        private async Task SaveAsync(JsonDbContext db)
        {
            await _lock.WaitAsync();
            try
            {
                var path = ResolvePath();
                Directory.CreateDirectory(Path.GetDirectoryName(path)!);

                var json = JsonSerializer.Serialize(db, JsonOptions());
                await File.WriteAllTextAsync(path, json);
            }
            finally
            {
                _lock.Release();
            }
        }

        private string ResolvePath()
        {
            // מאפשר גם "App_Data/db.json" וגם נתיב מלא
            if (Path.IsPathRooted(_options.FilePath))
                return _options.FilePath;

            // נרצה שהקובץ יהיה תחת MapApplication.Api/App_Data
            // בפועל, ה-API הוא הפרויקט שרץ, לכן CurrentDirectory מצביע עליו בזמן ריצה.
            return Path.Combine(Directory.GetCurrentDirectory(), _options.FilePath);
        }

        private static JsonSerializerOptions JsonOptions()
        {
            return new JsonSerializerOptions
            {
                WriteIndented = true,
                PropertyNameCaseInsensitive = true
            };
        }

        private static List<T> GetCollection(JsonDbContext db)
        {
            if (typeof(T) == typeof(Polygon))
                return (db.Polygons as List<T>)!;

            if (typeof(T) == typeof(MapObject))
                return (db.Objects as List<T>)!;

            throw new NotSupportedException($"JsonRepository does not support type '{typeof(T).Name}'.");
        }

        private static void SetCollection(JsonDbContext db, List<T> entities)
        {
            if (typeof(T) == typeof(Polygon))
            {
                db.Polygons = entities.Cast<Polygon>().ToList();
                return;
            }

            if (typeof(T) == typeof(MapObject))
            {
                db.Objects = entities.Cast<MapObject>().ToList();
                return;
            }

            throw new NotSupportedException($"JsonRepository does not support type '{typeof(T).Name}'.");
        }

        private static Guid GetId(T entity)
        {
            // בהנחה של Entities עם Id
            var prop = entity!.GetType().GetProperty("Id");
            if (prop == null) return Guid.Empty;

            var value = prop.GetValue(entity);
            return value is Guid g ? g : Guid.Empty;
        }

        private static void EnsureId(T entity)
        {
            var prop = entity!.GetType().GetProperty("Id");
            if (prop == null) return;

            var value = prop.GetValue(entity);
            if (value is Guid g && g != Guid.Empty) return;

            if (prop.CanWrite && prop.PropertyType == typeof(Guid))
                prop.SetValue(entity, Guid.NewGuid());
        }
    }
}
