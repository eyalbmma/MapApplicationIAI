using System.Collections.Generic;

namespace MapApplication.Application.DTOs.Requests
{
    public class GeoJsonPolygonFeature
    {
        public string Type { get; set; } = "Feature";
        public GeoJsonPolygonProperties Properties { get; set; } = new();
        public GeoJsonPolygonGeometry Geometry { get; set; } = new();
    }

    public class GeoJsonPolygonProperties
    {
        public string? Name { get; set; }
    }

    public class GeoJsonPolygonGeometry
    {
        public string Type { get; set; } = "Polygon";

        // GeoJSON: [ [ [lon, lat], [lon, lat], ... ] ]
        public List<List<double[]>> Coordinates { get; set; } = new();
    }
}
