using System.Collections.Generic;
using MapApplication.Domain.Entities;

namespace MapApplication.Infrastructure.Persistence.JsonDb
{
    // זה ה-"DB" שלנו (אוביקט אחד שמייצג את כל האחסון)
    public class JsonDbContext
    {
        public List<Polygon> Polygons { get; set; } = new();
        public List<MapObject> Objects { get; set; } = new();
    }
}
