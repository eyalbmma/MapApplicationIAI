using System;
using System.Text.Json.Serialization;
using MapApplication.Domain.GeoJson;

namespace MapApplication.Domain.Entities
{
    // Stored as a GeoJSON Feature-like document
    public class MapObject
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        // GeoJSON Feature
        public string Type { get; set; } = "Feature";

        public GeoJsonPoint Geometry { get; set; } = new GeoJsonPoint();

        public MapObjectProperties Properties { get; set; } = new MapObjectProperties();

        // Convenience fields for your existing code/DTOs (NOT stored separately)
        [JsonIgnore]
        public string Name
        {
            get => Properties.Name;
            set => Properties.Name = value ?? "";
        }

        [JsonIgnore]
        public string Symbol
        {
            get => Properties.Symbol;
            set => Properties.Symbol = value ?? "Marker";
        }

        [JsonIgnore]
        public double Lat
        {
            get => Geometry.Lat;
            set => Geometry.Lat = value;
        }

        [JsonIgnore]
        public double Lon
        {
            get => Geometry.Lon;
            set => Geometry.Lon = value;
        }
    }

    public class MapObjectProperties
    {
        public string Name { get; set; } = "";
        public string Symbol { get; set; } = "Marker";
    }
}
