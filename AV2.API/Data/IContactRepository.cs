using AV2.API.Models;

namespace AV2.API.Data
{
    public interface IContactRepository
    {
        Task<IEnumerable<Contact>> SearchContactsAsync(string searchQuery);
        Task<bool> CheckDatabaseExistsAsync(string databaseName);
        Task<IEnumerable<CallRecord>> SearchCallRecordsAsync(string databaseName, string phoneNumber);
    }
}