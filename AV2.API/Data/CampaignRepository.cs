using System.Data.SqlClient;
using Dapper;
using AV2.API.Models;

namespace AV2.API.Data
{
    public class CampaignRepository : ICampaignRepository
    {
        private readonly IConfiguration _configuration;
        private readonly string _connectionString;

        public CampaignRepository(IConfiguration configuration)
        {
            _configuration = configuration;
            _connectionString = _configuration.GetConnectionString("DefaultConnection");
        }

        public async Task<IEnumerable<string>> GetCampaignCodesAsync()
        {
            using var connection = new SqlConnection(_connectionString);
            
            var sql = @"
                SELECT DISTINCT LEFT(pk_caid, 4) AS Code 
                FROM campaigns ca 
                INNER JOIN campaign_options co ON co.caid = ca.code 
                WHERE cyear >= YEAR(GETDATE()) - 1 
                ORDER BY Code";

            var result = await connection.QueryAsync<string>(sql);
            return result;
        }

        public async Task<IEnumerable<CampaignOption>> GetCampaignOptionsAsync(string campaignCode)
        {
            using var connection = new SqlConnection(_connectionString);
            
            var sql = @"
                SELECT co.description AS Description, 
                       co.amount AS Amount, 
                       tr.tax_rate AS TaxRate,
                       co.opt_order AS OptOrder
                FROM campaign_options co
                INNER JOIN (
                    SELECT code, tax_rate 
                    FROM (
                        SELECT code, tax_rate, bstartdate,
                               ROW_NUMBER() OVER (PARTITION BY code, tax_rate ORDER BY bstartdate DESC) as rn
                        FROM campaigns 
                        WHERE status = 'a'
                    ) ranked 
                    WHERE rn = 1
                ) tr ON co.caid = tr.code
                WHERE co.caid = @CampaignCode
                  AND co.ctype = 'b' 
                  AND co.amount > 0
                ORDER BY co.opt_order";

            var result = await connection.QueryAsync<CampaignOption>(sql, new { CampaignCode = campaignCode });
            return result;
        }
    }
}