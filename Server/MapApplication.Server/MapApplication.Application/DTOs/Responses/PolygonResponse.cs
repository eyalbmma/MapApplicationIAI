using System;
using System.Collections.Generic;

namespace MapApplication.Application.DTOs.Responses
{
    public class PolygonResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = "";
        public List<GeoPointResponse> Points { get; set; } = new();
    }

    public class GeoPointResponse
    {
        public double X { get; set; }
        public double Y { get; set; }
    }
}
