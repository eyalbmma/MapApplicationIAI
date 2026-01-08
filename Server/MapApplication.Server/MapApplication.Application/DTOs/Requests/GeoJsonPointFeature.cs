namespace MapApplication.Application.DTOs.Requests
{
    public class GeoJsonPointFeature
    {
        public string Type { get; set; } = "Feature";
        public GeoJsonPointProperties Properties { get; set; } = new();
        public GeoJsonPointGeometry Geometry { get; set; } = new();
    }

    public class GeoJsonPointProperties
    {
        public string Name { get; set; } = "";
        public string? Symbol { get; set; }
    }

    public class GeoJsonPointGeometry
    {
        public string Type { get; set; } = "Point";
        public List<double> Coordinates { get; set; } = new(); // [lon, lat]
    }
}
