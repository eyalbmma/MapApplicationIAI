using System;
using System.Text.Json.Serialization;

namespace MapApplication.Domain.GeoJson
{
    public class GeoJsonPoint
    {
        // GeoJSON: "Point"
        public string Type { get; set; } = "Point";

        // GeoJSON order is: [longitude, latitude]
        public double[] Coordinates { get; set; } = new double[2];

        [JsonIgnore]
        public double Lon
        {
            get => Coordinates.Length > 0 ? Coordinates[0] : 0;
            set
            {
                EnsureSize();
                Coordinates[0] = value;
            }
        }

        [JsonIgnore]
        public double Lat
        {
            get => Coordinates.Length > 1 ? Coordinates[1] : 0;
            set
            {
                EnsureSize();
                Coordinates[1] = value;
            }
        }

        private void EnsureSize()
        {
            if (Coordinates == null || Coordinates.Length != 2)
                Coordinates = new double[2];
        }
    }
}
