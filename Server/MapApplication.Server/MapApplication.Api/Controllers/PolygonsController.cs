using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using MapApplication.Application.DTOs.Requests;
using MapApplication.Application.Interfaces.Services;

namespace MapApplication.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PolygonsController : ControllerBase
    {
        private readonly IPolygonService _polygonService;

        public PolygonsController(IPolygonService polygonService)
        {
            _polygonService = polygonService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var items = await _polygonService.GetAllAsync();
            return Ok(items);
        }

        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var item = await _polygonService.GetByIdAsync(id);
            if (item == null) return NotFound();
            return Ok(item);
        }


        [HttpPost]
        public async Task<IActionResult> Create([FromBody] GeoJsonPolygonFeature feature)
        {
            if (feature == null)
                return BadRequest("Request body is required");

            var name = feature.Properties?.Name;
            if (string.IsNullOrWhiteSpace(name))
                return BadRequest("Name is required");

            var ring = feature.Geometry?.Coordinates?.FirstOrDefault();
            if (ring == null || ring.Count < 4)
                return BadRequest("Polygon must have at least 3 points");

            var created = await _polygonService.CreateAsync(feature);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }



        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var ok = await _polygonService.DeleteAsync(id);
            if (!ok) return NotFound();
            return NoContent();
        }

        [HttpDelete]
        public async Task<IActionResult> DeleteAll()
        {
            await _polygonService.DeleteAllAsync();
            return NoContent();
        }
    }
}
