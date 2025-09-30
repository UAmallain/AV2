using Microsoft.AspNetCore.Mvc;
using AV2.API.Services;
using AV2.API.Models;

namespace AV2.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ContactsController : ControllerBase
    {
        private readonly IContactService _contactService;

        public ContactsController(IContactService contactService)
        {
            _contactService = contactService;
        }

        /// <summary>
        /// Search for contacts by phone number or company name
        /// </summary>
        /// <param name="q">Search query</param>
        /// <returns>List of matching contacts</returns>
        [HttpGet("search")]
        [ProducesResponseType(typeof(ContactSearchResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> SearchContacts([FromQuery] string q)
        {
            if (string.IsNullOrWhiteSpace(q))
            {
                return BadRequest(new { error = "Search query is required" });
            }

            var result = await _contactService.SearchContactsAsync(q);
            return Ok(result);
        }

        /// <summary>
        /// Check if a phone number was called in a specific campaign
        /// </summary>
        /// <param name="number">7-digit phone number</param>
        /// <param name="campaign">Campaign code</param>
        /// <param name="ctype">Campaign type (R or B)</param>
        /// <returns>Call history for the phone number</returns>
        [HttpGet("project-search")]
        [ProducesResponseType(typeof(ProjectSearchResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> ProjectSearch(
            [FromQuery] string number, 
            [FromQuery] string campaign, 
            [FromQuery] string ctype)
        {
            // Validate inputs
            if (string.IsNullOrWhiteSpace(number) || string.IsNullOrWhiteSpace(campaign) || string.IsNullOrWhiteSpace(ctype))
            {
                return BadRequest(new { error = "All parameters (number, campaign, ctype) are required" });
            }

            if (number.Length != 7)
            {
                return BadRequest(new { error = "Number must be exactly 7 digits" });
            }

            ctype = ctype.ToUpper();
            if (ctype != "R" && ctype != "B")
            {
                return BadRequest(new { error = "Campaign type must be either R or B" });
            }

            var result = await _contactService.SearchProjectAsync(number, campaign, ctype);
            return Ok(result);
        }
    }
}