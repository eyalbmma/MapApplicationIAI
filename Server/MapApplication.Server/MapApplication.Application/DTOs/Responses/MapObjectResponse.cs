using System;

namespace MapApplication.Application.DTOs.Responses
{
    public class MapObjectResponse
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = "";
        public double Lat { get; set; }
        public double Lon { get; set; }
        public string Symbol { get; set; } = "Marker";
    }
}
