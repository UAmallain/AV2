using System.Text.Json.Serialization;

namespace AV2.API.Models
{
    public class TeamSalesResponse
    {
        public string Zone { get; set; }
        public string Date { get; set; }
        public List<TierData> Tiers { get; set; } = new List<TierData>();
        public SalesTotal GrandTotal { get; set; }
    }

    public class TierData
    {
        public int Tier { get; set; }
        public List<TeamData> Teams { get; set; } = new List<TeamData>();
        public List<SalesPerson> Individuals { get; set; } = new List<SalesPerson>();
        public SalesTotal TierTotal { get; set; }
    }

    public class TeamData
    {
        public string TeamName { get; set; }
        public List<SalesPerson> Members { get; set; } = new List<SalesPerson>();
        public SalesTotal TeamTotal { get; set; }
    }

    public class SalesPerson
    {
        public int Rank { get; set; }
        public string EmpId { get; set; }
        public string Name { get; set; }
        public int Count { get; set; }
        public decimal Total { get; set; }
    }

    public class SalesTotal
    {
        public int Count { get; set; }
        public decimal Total { get; set; }
    }

    // Minimal version response
    public class TeamSalesMinimalResponse
    {
        public string Zone { get; set; }
        public string ZoneParam { get; set; }
        public string Date { get; set; }
        public List<SalesPersonMinimal> Data { get; set; } = new List<SalesPersonMinimal>();
        public SalesTotal GrandTotal { get; set; }
        public SalesTotal BusinessTotal { get; set; }
        public SalesTotal ResidentialTotal { get; set; }
        
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public DebugInfo Debug { get; set; }
    }

    public class SalesPersonMinimal
    {
        public int Rank { get; set; }
        public int Tier { get; set; }
        public string EmpId { get; set; }
        public string Name { get; set; }
        public string Team { get; set; }
        public string SalesmanType { get; set; }
        public int Count { get; set; }
        public decimal Total { get; set; }
    }

    public class DebugInfo
    {
        public string BusinessQuery { get; set; }
        public string ResidentialQuery { get; set; }
        public string MainQuery { get; set; }
        public DateRangeInfo DateRange { get; set; }
    }

    public class DateRangeInfo
    {
        public string StartDate { get; set; }
        public string EndDate { get; set; }
    }

    // Database models
    public class SalesRecord
    {
        public string SalesmanType { get; set; }
        public int Tier { get; set; }
        public string SPerson { get; set; }
        public string EmpName { get; set; }
        public int Cnt { get; set; }
        public decimal Total { get; set; }
        public int Team { get; set; }
        public string TeamName { get; set; }
        public decimal TeamTotal { get; set; }
    }
}