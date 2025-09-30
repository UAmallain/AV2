using AV2.API.Models;

namespace AV2.API.Services
{
    public interface IContactService
    {
        Task<ContactSearchResponse> SearchContactsAsync(string searchQuery);
        Task<ProjectSearchResponse> SearchProjectAsync(string number, string campaign, string campaignType);
    }
}