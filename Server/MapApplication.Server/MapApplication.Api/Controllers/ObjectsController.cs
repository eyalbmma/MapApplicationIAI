using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using MapApplication.Application.DTOs.Requests;
using MapApplication.Application.Interfaces.Services;


namespace MapApplication.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ObjectsController : ControllerBase
    {
        private readonly IObjectService _objectService;

        public ObjectsController(IObjectService objectService)
        {
            _objectService = objectService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var items = await _objectService.GetAllAsync();
            return Ok(items);
        }

        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var item = await _objectService.GetByIdAsync(id);
            if (item == null) return NotFound();
            return Ok(item);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] GeoJsonPointFeature feature)
        {
            if (feature == null)
                return BadRequest("Request body is required");

            var name = feature.Properties?.Name;
            if (string.IsNullOrWhiteSpace(name))
                return BadRequest("Name is required");

            var coords = feature.Geometry?.Coordinates;
            if (coords == null || coords.Count != 2)
                return BadRequest("Point must have [lon,lat] coordinates");

            // GeoJSON: [lon, lat]
            var request = new CreateMapObjectRequest
            {
                Name = name.Trim(),
                Symbol = string.IsNullOrWhiteSpace(feature.Properties.Symbol) ? "Marker" : feature.Properties.Symbol.Trim(),
                Lon = coords[0],
                Lat = coords[1],
            };

            var created = await _objectService.CreateAsync(request);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var ok = await _objectService.DeleteAsync(id);
            if (!ok) return NotFound();
            return NoContent();
        }

        [HttpDelete]
        public async Task<IActionResult> DeleteAll()
        {
            await _objectService.DeleteAllAsync();
            return NoContent();
        }
    }
}
