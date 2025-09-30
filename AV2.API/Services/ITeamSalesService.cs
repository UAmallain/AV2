using AV2.API.Models;

namespace AV2.API.Services
{
    public interface ITeamSalesService
    {
        Task<TeamSalesResponse> GetDailySalesAsync(string zone, DateTime? date);
        Task<TeamSalesMinimalResponse> GetWeeklySalesAsync(string zone, bool includeDebug = false);
        Task<TeamSalesMinimalResponse> GetDailySalesMinimalAsync(string zone, DateTime date);
        Task<TeamSalesMinimalResponse> GetWeeklySalesForDateAsync(string zone, DateTime date);
    }
}