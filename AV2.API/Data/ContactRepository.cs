using System.Data.SqlClient;
using Dapper;
using AV2.API.Models;

namespace AV2.API.Data
{
    public class ContactRepository : IContactRepository
    {
        private readonly IConfiguration _configuration;
        private readonly string _connectionString;
        private readonly string _portalConnectionString;

        public ContactRepository(IConfiguration configuration)
        {
            _configuration = configuration;
            _connectionString = _configuration.GetConnectionString("DefaultConnection");
            _portalConnectionString = _configuration.GetConnectionString("PortalUserConnection");
        }

        public async Task<IEnumerable<Contact>> SearchContactsAsync(string searchQuery)
        {
            // Use portal connection for contact search
            using var connection = new SqlConnection(_portalConnectionString);
            
            var sql = @"
                SELECT pk_cid AS PkCid, 
                       main_phone AS MainPhone, 
                       company AS Company, 
                       fname AS FirstName, 
                       lname AS LastName 
                FROM CONTACTS 
                WHERE (MAIN_PHONE LIKE @SearchTerm OR COMPANY LIKE @SearchTerm) 
                  AND CONTACT_TYPE = 'B'";
            
            var searchTerm = $"%{searchQuery}%";
            var result = await connection.QueryAsync<Contact>(sql, new { SearchTerm = searchTerm });
            return result;
        }

        public async Task<bool> CheckDatabaseExistsAsync(string databaseName)
        {
            // Use portal connection and master database to check if database exists
            var masterConnectionString = _portalConnectionString.Replace("FenetyTW", "master");
            using var connection = new SqlConnection(masterConnectionString);
            
            var sql = "SELECT COUNT(*) FROM sys.databases WHERE name = @DatabaseName";
            var count = await connection.ExecuteScalarAsync<int>(sql, new { DatabaseName = databaseName });
            
            return count > 0;
        }

        public async Task<IEnumerable<CallRecord>> SearchCallRecordsAsync(string databaseName, string phoneNumber)
        {
            // Create connection string for the specific campaign database using portal connection
            var campaignConnectionString = _portalConnectionString.Replace("FenetyTW", databaseName);
            using var connection = new SqlConnection(campaignConnectionString);
            
            var sql = @"
                SELECT ls.listid AS ListId, 
                       dp.disposition AS Disposition, 
                       dp.callstart AS Date, 
                       ls.totalattempts AS TotDials,
                       ls.lockstatus AS LockStatus, 
                       ls.callback AS CbDate, 
                       ls.enterpriseagentid AS Tsr, 
                       ls.tval AS Tval, 
                       ls.htval AS Htval, 
                       ls.hval AS Hval
                FROM disposition dp
                INNER JOIN list ls ON ls.enterpriselistid = dp.enterpriselistid
                WHERE RIGHT(dp.destinationroute, 7) = @PhoneNumber
                ORDER BY dp.callstart DESC";
            
            var result = await connection.QueryAsync<CallRecord>(sql, new { PhoneNumber = phoneNumber });
            return result;
        }
    }
}