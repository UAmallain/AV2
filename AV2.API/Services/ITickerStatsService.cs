using AV2.API.Models;

namespace AV2.API.Services
{
    public interface ITickerStatsService
    {
        Task<TickerStatsResponse> GetTickerStatsAsync(DateTime? date = null);
        Task<CombinedTickerStatsResponse> GetCombinedTickerStatsAsync(DateTime? date = null);
    }
}