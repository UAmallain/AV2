using AV2.API.Models;

namespace AV2.API.Data
{
    public interface ITickerStatsRepository
    {
        Task<List<TickerStat>> GetHighestSalesAsync(DateTime date);
        Task<List<TickerStat>> GetHighestCreditCardSalesAsync(DateTime date);
        Task<List<TickerStat>> GetHighestColdSalesAsync(DateTime date);
        Task<List<TickerStat>> GetHighestUpsellsAsync(DateTime date);
        
        Task<List<TickerStat>> GetWeeklyHighestSalesAsync(DateTime weekStartDate, DateTime weekEndDate);
        Task<List<TickerStat>> GetWeeklyHighestCreditCardSalesAsync(DateTime weekStartDate, DateTime weekEndDate);
        Task<List<TickerStat>> GetWeeklyHighestColdSalesAsync(DateTime weekStartDate, DateTime weekEndDate);
        Task<List<TickerStat>> GetWeeklyHighestUpsellsAsync(DateTime weekStartDate, DateTime weekEndDate);
    }
}