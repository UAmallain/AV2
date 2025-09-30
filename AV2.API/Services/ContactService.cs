using AV2.API.Data;
using AV2.API.Models;

namespace AV2.API.Services
{
    public class ContactService : IContactService
    {
        private readonly IContactRepository _contactRepository;

        public ContactService(IContactRepository contactRepository)
        {
            _contactRepository = contactRepository;
        }

        public async Task<ContactSearchResponse> SearchContactsAsync(string searchQuery)
        {
            try
            {
                var contacts = await _contactRepository.SearchContactsAsync(searchQuery);
                
                return new ContactSearchResponse
                {
                    Results = contacts.ToList(),
                    Status = "success"
                };
            }
            catch (Exception ex)
            {
                return new ContactSearchResponse
                {
                    Status = "error",
                    Message = $"An error occurred while searching contacts: {ex.Message}"
                };
            }
        }

        public async Task<ProjectSearchResponse> SearchProjectAsync(string number, string campaign, string campaignType)
        {
            try
            {
                // Build database name
                var dbName = $"Voicenet_{campaignType}{campaign}";
                
                // Check if database exists
                var dbExists = await _contactRepository.CheckDatabaseExistsAsync(dbName);
                
                if (!dbExists)
                {
                    return new ProjectSearchResponse
                    {
                        Status = "error",
                        Message = $"{campaign.ToUpper()} database does not exist.",
                        Campaign = campaign,
                        Number = number
                    };
                }
                
                // Search for call records
                var callRecords = await _contactRepository.SearchCallRecordsAsync(dbName, number);
                
                return new ProjectSearchResponse
                {
                    Results = callRecords.ToList(),
                    Status = "success",
                    Campaign = campaign,
                    Number = number
                };
            }
            catch (Exception ex)
            {
                return new ProjectSearchResponse
                {
                    Status = "error",
                    Message = $"An error occurred: {ex.Message}",
                    Campaign = campaign,
                    Number = number
                };
            }
        }
    }
}