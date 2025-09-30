using AV2.API.Data;
using AV2.API.Models;

namespace AV2.API.Services
{
    public class CampaignService : ICampaignService
    {
        private readonly ICampaignRepository _campaignRepository;

        public CampaignService(ICampaignRepository campaignRepository)
        {
            _campaignRepository = campaignRepository;
        }

        public async Task<CampaignListResponse> GetCampaignListAsync()
        {
            var campaigns = await _campaignRepository.GetCampaignCodesAsync();
            
            return new CampaignListResponse
            {
                Campaigns = campaigns.ToList()
            };
        }

        public async Task<RatesheetDetailResponse> GetRatesheetDetailAsync(string campaignCode)
        {
            var campaignOptions = await _campaignRepository.GetCampaignOptionsAsync(campaignCode);
            
            var items = campaignOptions.Select(option =>
            {
                // Remove content in brackets from description
                var description = option.Description;
                var bracketIndex = description.IndexOf('(');
                if (bracketIndex > 0)
                {
                    description = description.Substring(0, bracketIndex).Trim();
                }

                // Calculate prices
                var prePrice = option.Amount / (1 + (option.TaxRate / 100));
                var taxAmount = option.Amount - prePrice;

                // Determine tax label
                var taxLabel = option.TaxRate < 8 ? "GST" : "HST";

                return new RatesheetItem
                {
                    Description = description,
                    Price = Math.Round(prePrice, 2),
                    TaxLabel = taxLabel,
                    TaxAmount = Math.Round(taxAmount, 2),
                    Total = Math.Round(option.Amount, 2)
                };
            }).ToList();

            return new RatesheetDetailResponse
            {
                CampaignCode = campaignCode,
                Items = items
            };
        }
    }
}