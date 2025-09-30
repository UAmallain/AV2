namespace AV2.API.Models
{
    public class RatesheetDetailResponse
    {
        public string CampaignCode { get; set; }
        public List<RatesheetItem> Items { get; set; } = new List<RatesheetItem>();
    }

    public class RatesheetItem
    {
        public string Description { get; set; }
        public decimal Price { get; set; }
        public string TaxLabel { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal Total { get; set; }
    }

    public class CampaignOption
    {
        public string Description { get; set; }
        public decimal Amount { get; set; }
        public decimal TaxRate { get; set; }
        public int OptOrder { get; set; }
    }
}