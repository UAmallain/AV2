using AV2.API.Data;
using AV2.API.Models;

namespace AV2.API.Services
{
    public class TickerStatsService : ITickerStatsService
    {
        private readonly ITickerStatsRepository _repository;

        public TickerStatsService(ITickerStatsRepository repository)
        {
            _repository = repository;
        }

        public async Task<TickerStatsResponse> GetTickerStatsAsync(DateTime? date = null)
        {
            // Use current date if not specified
            var targetDate = date ?? DateTime.Today;

            // Fetch all stats in parallel for better performance
            var highestSalesTask = _repository.GetHighestSalesAsync(targetDate);
            var highestCCTask = _repository.GetHighestCreditCardSalesAsync(targetDate);
            var highestColdTask = _repository.GetHighestColdSalesAsync(targetDate);
            var highestUpsellTask = _repository.GetHighestUpsellsAsync(targetDate);

            await Task.WhenAll(highestSalesTask, highestCCTask, highestColdTask, highestUpsellTask);

            return new TickerStatsResponse
            {
                HighestSales = await highestSalesTask,
                HighestCreditCardSales = await highestCCTask,
                HighestColdSales = await highestColdTask,
                HighestUpsells = await highestUpsellTask,
                StatsDate = targetDate,
                LastUpdated = DateTime.Now
            };
        }

        public async Task<CombinedTickerStatsResponse> GetCombinedTickerStatsAsync(DateTime? date = null)
        {
            // Use current date if not specified
            var targetDate = date ?? DateTime.Today;
            
            // Calculate week start (Monday) and end (Friday) dates
            var dayOfWeek = (int)targetDate.DayOfWeek;
            var weekStart = targetDate.AddDays(-(dayOfWeek == 0 ? 6 : dayOfWeek - 1)); // Monday
            var weekEnd = weekStart.AddDays(4); // Friday

            // Fetch all daily and weekly stats in parallel for better performance
            var dailySalesTask = _repository.GetHighestSalesAsync(targetDate);
            var dailyCCTask = _repository.GetHighestCreditCardSalesAsync(targetDate);
            var dailyColdTask = _repository.GetHighestColdSalesAsync(targetDate);
            var dailyUpsellTask = _repository.GetHighestUpsellsAsync(targetDate);
            
            var weeklySalesTask = _repository.GetWeeklyHighestSalesAsync(weekStart, weekEnd);
            var weeklyCCTask = _repository.GetWeeklyHighestCreditCardSalesAsync(weekStart, weekEnd);
            var weeklyColdTask = _repository.GetWeeklyHighestColdSalesAsync(weekStart, weekEnd);
            var weeklyUpsellTask = _repository.GetWeeklyHighestUpsellsAsync(weekStart, weekEnd);

            await Task.WhenAll(
                dailySalesTask, dailyCCTask, dailyColdTask, dailyUpsellTask,
                weeklySalesTask, weeklyCCTask, weeklyColdTask, weeklyUpsellTask
            );

            return new CombinedTickerStatsResponse
            {
                Daily = new DailyStats
                {
                    HighestSales = await dailySalesTask,
                    HighestCreditCardSales = await dailyCCTask,
                    HighestColdSales = await dailyColdTask,
                    HighestUpsells = await dailyUpsellTask,
                    StatsDate = targetDate
                },
                Weekly = new WeeklyStats
                {
                    HighestSales = await weeklySalesTask,
                    HighestCreditCardSales = await weeklyCCTask,
                    HighestColdSales = await weeklyColdTask,
                    HighestUpsells = await weeklyUpsellTask,
                    WeekStartDate = weekStart,
                    WeekEndDate = weekEnd
                },
                LastUpdated = DateTime.Now
            };
        }
    }
}