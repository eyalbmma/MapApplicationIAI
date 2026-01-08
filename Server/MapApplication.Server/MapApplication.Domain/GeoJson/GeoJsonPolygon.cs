using System.Collections.Generic;

namespace MapApplication.Domain.GeoJson
{
    public class GeoJsonPolygon
    {
        // GeoJSON: "Polygon"
        public string Type { get; set; } = "Polygon";

        // GeoJSON: coordinates = [ [ [lon,lat], [lon,lat], ... ] ]
        // One outer ring (first list), optional inner rings (holes)
        public List<List<double[]>> Coordinates { get; set; } = new();
    }
}
