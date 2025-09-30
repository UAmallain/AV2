using Microsoft.AspNetCore.Mvc;
using AV2.API.Services;
using AV2.API.Models;

namespace AV2.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CreditCardSalesController : ControllerBase
    {
        private readonly ICreditCardSalesService _creditCardSalesService;
        private readonly ILogger<CreditCardSalesController> _logger;

        public CreditCardSalesController(ICreditCardSalesService creditCardSalesService, ILogger<CreditCardSalesController> logger)
        {
            _creditCardSalesService = creditCardSalesService;
            _logger = logger;
        }

        /// <summary>
        /// Gets credit card sales data for daily or weekly period
        /// </summary>
        /// <param name="period">Period type: "daily" or "weekly"</param>
        /// <param name="date">Optional date in YYYY-MM-DD format. Defaults to today.</param>
        /// <returns>Credit card sales data with percentages and summaries</returns>
        [HttpGet("{period}")]
        [ProducesResponseType(typeof(CreditCardSalesResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetCreditCardSales(string period, [FromQuery] string date = null)
        {
            try
            {
                // Validate period
                if (period.ToLower() != "daily" && period.ToLower() != "weekly")
                {
                    return BadRequest(new { error = "Period must be either 'daily' or 'weekly'" });
                }

                DateTime? parsedDate = null;
                if (!string.IsNullOrEmpty(date))
                {
                    if (!DateTime.TryParse(date, out var tempDate))
                    {
                        return BadRequest(new { error = "Invalid date format. Use YYYY-MM-DD." });
                    }
                    parsedDate = tempDate;
                }

                var result = await _creditCardSalesService.GetCreditCardSalesAsync(period, parsedDate);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting credit card sales data");
                return StatusCode(500, new { error = "An error occurred while fetching credit card sales data", details = ex.Message });
            }
        }

        /// <summary>
        /// Gets daily credit card sales data
        /// </summary>
        /// <param name="date">Optional date in YYYY-MM-DD format. Defaults to today.</param>
        /// <returns>Daily credit card sales data</returns>
        [HttpGet("daily")]
        [ProducesResponseType(typeof(CreditCardSalesResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetDailyCreditCardSales([FromQuery] string date = null)
        {
            return await GetCreditCardSales("daily", date);
        }

        /// <summary>
        /// Gets weekly credit card sales data
        /// </summary>
        /// <param name="date">Optional date in YYYY-MM-DD format. Defaults to today.</param>
        /// <returns>Weekly credit card sales data</returns>
        [HttpGet("weekly")]
        [ProducesResponseType(typeof(CreditCardSalesResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetWeeklyCreditCardSales([FromQuery] string date = null)
        {
            return await GetCreditCardSales("weekly", date);
        }
    }
}