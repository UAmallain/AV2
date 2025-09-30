using AV2.API.Models;

namespace AV2.API.Services
{
    public interface ICreditCardSalesService
    {
        Task<CreditCardSalesResponse> GetCreditCardSalesAsync(string period, DateTime? date = null);
    }
}