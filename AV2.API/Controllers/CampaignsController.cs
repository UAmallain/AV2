using Microsoft.AspNetCore.Mvc;
using AV2.API.Services;
using AV2.API.Models;

namespace AV2.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CampaignsController : ControllerBase
    {
        private readonly ICampaignService _campaignService;

        public CampaignsController(ICampaignService campaignService)
        {
            _campaignService = campaignService;
        }

        /// <summary>
        /// Gets a list of campaign codes from the current and previous year
        /// </summary>
        /// <returns>List of campaign codes</returns>
        [HttpGet("ratesheets")]
        [ProducesResponseType(typeof(CampaignListResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetRatesheetCampaigns()
        {
            try
            {
                var result = await _campaignService.GetCampaignListAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                // In production, you'd want to log this error
                return StatusCode(500, new { error = "An error occurred while fetching campaigns", details = ex.Message });
            }
        }

        /// <summary>
        /// Gets ratesheet details for a specific campaign
        /// </summary>
        /// <param name="campaignCode">The campaign code</param>
        /// <returns>Ratesheet details including items with prices and taxes</returns>
        [HttpGet("ratesheets/{campaignCode}")]
        [ProducesResponseType(typeof(RatesheetDetailResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetRatesheetDetail(string campaignCode)
        {
            if (string.IsNullOrWhiteSpace(campaignCode))
            {
                return BadRequest(new { error = "No campaign code provided" });
            }

            try
            {
                var result = await _campaignService.GetRatesheetDetailAsync(campaignCode);
                return Ok(result);
            }
            catch (Exception ex)
            {
                // In production, you'd want to log this error
                return StatusCode(500, new { error = "Database error", details = ex.Message });
            }
        }
    }
}