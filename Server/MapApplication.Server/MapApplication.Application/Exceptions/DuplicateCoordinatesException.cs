using System;

namespace MapApplication.Application.Exceptions
{
    public class DuplicateCoordinatesException : Exception
    {
        public double Lat { get; }
        public double Lon { get; }

        public DuplicateCoordinatesException(double lat, double lon)
            : base($"Duplicate coordinates: lat={lat}, lon={lon}")
        {
            Lat = lat;
            Lon = lon;
        }
    }
}
