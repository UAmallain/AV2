using AV2.API.Models;

namespace AV2.API.Data
{
    public interface ITeamSalesRepository
    {
        Task<IEnumerable<SalesRecord>> GetDailySalesAsync(string zone, DateTime startDate, DateTime endDate);
        Task<IEnumerable<SalesRecord>> GetWeeklySalesAsync(string zone, DateTime startDate, DateTime endDate);
        Task<IEnumerable<SalesRecord>> GetWeeklySalesMinimalAsync(string zone, string startDate, string endDate);
        Task<SalesTotal> GetSalesTotalByCTypeAsync(string zone, string startDate, string endDate, string ctype);
    }
}