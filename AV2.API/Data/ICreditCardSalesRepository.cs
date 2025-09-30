using AV2.API.Models;

namespace AV2.API.Data
{
    public interface ICreditCardSalesRepository
    {
        Task<IEnumerable<CreditCardSalesRecord>> GetCreditCardSalesAsync(DateTime startDate, DateTime endDate);
    }
}