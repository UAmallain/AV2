using Microsoft.AspNetCore.Mvc;
using AV2.API.Services;
using AV2.API.Models;

namespace AV2.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TickerStatsController : ControllerBase
    {
        private readonly ITickerStatsService _service;

        public TickerStatsController(ITickerStatsService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<TickerStatsResponse>> GetTickerStats([FromQuery] DateTime? date = null)
        {
            try
            {
                var stats = await _service.GetTickerStatsAsync(date);
                return Ok(stats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpGet("combined")]
        public async Task<ActionResult<CombinedTickerStatsResponse>> GetCombinedTickerStats([FromQuery] DateTime? date = null)
        {
            try
            {
                var stats = await _service.GetCombinedTickerStatsAsync(date);
                return Ok(stats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }
}