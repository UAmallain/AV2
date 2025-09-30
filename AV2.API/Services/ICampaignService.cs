using AV2.API.Models;

namespace AV2.API.Services
{
    public interface ICampaignService
    {
        Task<CampaignListResponse> GetCampaignListAsync();
        Task<RatesheetDetailResponse> GetRatesheetDetailAsync(string campaignCode);
    }
}