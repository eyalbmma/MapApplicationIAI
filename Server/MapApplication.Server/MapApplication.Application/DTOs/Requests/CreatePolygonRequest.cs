using System.Collections.Generic;

namespace MapApplication.Application.DTOs.Requests
{
    public class CreatePolygonRequest
    {
        public string Name { get; set; } = "";
        public List<GeoPointRequest> Points { get; set; } = new();
    }

    public class GeoPointRequest
    {
        public double X { get; set; }
        public double Y { get; set; }
    }
}
