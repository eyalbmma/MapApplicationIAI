using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Serialization;
using MapApplication.Domain.GeoJson;
using MapApplication.Domain.ValueObjects;

namespace MapApplication.Domain.Entities
{
    // Stored as a GeoJSON Feature-like document
    public class Polygon
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        // GeoJSON Feature
        public string Type { get; set; } = "Feature";

        public GeoJsonPolygon Geometry { get; set; } = new GeoJsonPolygon();

        public PolygonProperties Properties { get; set; } = new PolygonProperties();

        // Convenience fields for existing DTOs (NOT stored separately)
        [JsonIgnore]
        public string Name
        {
            get => Properties.Name;
            set => Properties.Name = value ?? "";
        }

        // Returns points as (X=Lat, Y=Lon) like your current DTOs
        // Note: GeoJSON stores [Lon,Lat]
        [JsonIgnore]
        public List<GeoPoint> Points
        {
            get
            {
                var ring = Geometry?.Coordinates?.FirstOrDefault();
                if (ring == null || ring.Count == 0) return new List<GeoPoint>();

                // If polygon is closed, last == first; DTO points usually exclude the closing point.
                var effective = ring;
                if (ring.Count >= 2 && SamePoint(ring[0], ring[^1]))
                    effective = ring.Take(ring.Count - 1).ToList();

                return effective
                    .Select(p => new GeoPoint { X = p[1], Y = p[0] }) // X=Lat, Y=Lon
                    .ToList();
            }
        }

        private static bool SamePoint(double[] a, double[] b)
        {
            if (a == null || b == null || a.Length < 2 || b.Length < 2) return false;
            return a[0] == b[0] && a[1] == b[1];
        }
    }

    public class PolygonProperties
    {
        public string Name { get; set; } = "";
    }
}
