namespace AV2.API.Models
{
    public class TickerStat
    {
        public string Tier { get; set; }
        public string EmployeeName { get; set; }
        public decimal Amount { get; set; }
        public string StatType { get; set; }
    }

    public class TickerStatsResponse
    {
        public List<TickerStat> HighestSales { get; set; }
        public List<TickerStat> HighestCreditCardSales { get; set; }
        public List<TickerStat> HighestColdSales { get; set; }
        public List<TickerStat> HighestUpsells { get; set; }
        public DateTime StatsDate { get; set; }
        public DateTime LastUpdated { get; set; }
    }

    public class CombinedTickerStatsResponse
    {
        public DailyStats Daily { get; set; }
        public WeeklyStats Weekly { get; set; }
        public DateTime LastUpdated { get; set; }
    }

    public class DailyStats
    {
        public List<TickerStat> HighestSales { get; set; }
        public List<TickerStat> HighestCreditCardSales { get; set; }
        public List<TickerStat> HighestColdSales { get; set; }
        public List<TickerStat> HighestUpsells { get; set; }
        public DateTime StatsDate { get; set; }
    }

    public class WeeklyStats
    {
        public List<TickerStat> HighestSales { get; set; }
        public List<TickerStat> HighestCreditCardSales { get; set; }
        public List<TickerStat> HighestColdSales { get; set; }
        public List<TickerStat> HighestUpsells { get; set; }
        public DateTime WeekStartDate { get; set; }
        public DateTime WeekEndDate { get; set; }
    }
}