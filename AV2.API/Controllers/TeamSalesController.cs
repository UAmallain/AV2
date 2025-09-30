using Microsoft.AspNetCore.Mvc;
using AV2.API.Services;
using AV2.API.Models;

namespace AV2.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TeamSalesController : ControllerBase
    {
        private readonly ITeamSalesService _teamSalesService;
        private readonly ILogger<TeamSalesController> _logger;

        public TeamSalesController(ITeamSalesService teamSalesService, ILogger<TeamSalesController> logger)
        {
            _teamSalesService = teamSalesService;
            _logger = logger;
        }

        /// <summary>
        /// Gets daily team sales data (Legacy endpoint - use weekly instead)
        /// </summary>
        /// <param name="zone">Zone filter: A (All), M (Atlantic), O (Ontario), W (Western)</param>
        /// <param name="date">Optional date in YYYY-MM-DD format. Defaults to today.</param>
        /// <returns>Daily sales data grouped by tier and team</returns>
        [HttpGet("daily")]
        [ProducesResponseType(typeof(TeamSalesResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetDailySales([FromQuery] string zone = "A", [FromQuery] string? date = null)
        {
            try
            {
                DateTime? parsedDate = null;
                if (!string.IsNullOrEmpty(date))
                {
                    if (!DateTime.TryParse(date, out var tempDate))
                    {
                        return BadRequest(new { error = "Invalid date format. Use YYYY-MM-DD." });
                    }
                    parsedDate = tempDate;
                }

                var result = await _teamSalesService.GetDailySalesAsync(zone.ToUpper(), parsedDate);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting daily sales data");
                return StatusCode(500, new { error = "An error occurred while fetching sales data", details = ex.Message });
            }
        }

        /// <summary>
        /// Gets weekly team sales data (Monday to Friday of current week)
        /// </summary>
        /// <param name="zone">Zone filter: A (All), M (Atlantic), O (Ontario), W (Western)</param>
        /// <param name="debug">Include debug information in response</param>
        /// <returns>Weekly sales data in minimal format</returns>
        [HttpGet("weekly")]
        [ProducesResponseType(typeof(TeamSalesMinimalResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetWeeklySales([FromQuery] string zone = "A", [FromQuery] bool debug = false)
        {
            try
            {
                var result = await _teamSalesService.GetWeeklySalesAsync(zone.ToUpper(), debug);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting weekly sales data");
                return StatusCode(500, new { error = "An error occurred while fetching sales data", details = ex.Message });
            }
        }

        /// <summary>
        /// Gets weekly team sales data - Alternative endpoint matching original ASP path
        /// </summary>
        /// <param name="zone">Zone filter: A (All), M (Atlantic), O (Ontario), W (Western)</param>
        /// <returns>Weekly sales data in minimal format matching teamsales-json-minimal-v6.asp</returns>
        [HttpGet("json-minimal")]
        [ProducesResponseType(typeof(TeamSalesMinimalResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetWeeklySalesMinimal([FromQuery] string zone = "A")
        {
            try
            {
                // This endpoint matches the original teamsales-json-minimal-v6.asp behavior
                var result = await _teamSalesService.GetWeeklySalesAsync(zone.ToUpper(), false);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting weekly sales data");
                return StatusCode(500, new { error = "An error occurred while fetching sales data", details = ex.Message });
            }
        }

        /// <summary>
        /// Gets team sales data with flexible period (daily or weekly)
        /// </summary>
        /// <param name="zone">Zone filter: A (All), M (Atlantic), O (Ontario), W (Western)</param>
        /// <param name="date">Date in YYYY-MM-DD format. For daily: specific date. For weekly: any date in the desired week</param>
        /// <param name="period">Period type: daily or weekly</param>
        /// <returns>Sales data for the specified period</returns>
        [HttpGet("sales")]
        [ProducesResponseType(typeof(TeamSalesMinimalResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetSales([FromQuery] string zone = "A", [FromQuery] string? date = null, [FromQuery] string period = "daily")
        {
            try
            {
                DateTime targetDate;
                if (!string.IsNullOrEmpty(date))
                {
                    if (!DateTime.TryParse(date, out targetDate))
                    {
                        return BadRequest(new { error = "Invalid date format. Use YYYY-MM-DD." });
                    }
                }
                else
                {
                    targetDate = DateTime.Today;
                }

                if (period.ToLower() == "weekly")
                {
                    var result = await _teamSalesService.GetWeeklySalesForDateAsync(zone.ToUpper(), targetDate);
                    return Ok(result);
                }
                else if (period.ToLower() == "daily")
                {
                    var result = await _teamSalesService.GetDailySalesMinimalAsync(zone.ToUpper(), targetDate);
                    return Ok(result);
                }
                else
                {
                    return BadRequest(new { error = "Invalid period. Use 'daily' or 'weekly'." });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting sales data");
                return StatusCode(500, new { error = "An error occurred while fetching sales data", details = ex.Message });
            }
        }
    }
}