using AV2.API.Models;

namespace AV2.API.Data
{
    public interface ICampaignRepository
    {
        Task<IEnumerable<string>> GetCampaignCodesAsync();
        Task<IEnumerable<CampaignOption>> GetCampaignOptionsAsync(string campaignCode);
    }
}