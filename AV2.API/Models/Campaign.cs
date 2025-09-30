namespace AV2.API.Models
{
    public class Campaign
    {
        public string Code { get; set; } = string.Empty;
    }

    public class CampaignListResponse
    {
        public List<string> Campaigns { get; set; } = new List<string>();
    }
}