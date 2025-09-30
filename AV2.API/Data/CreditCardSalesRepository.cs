using System.Data.SqlClient;
using Dapper;
using AV2.API.Models;

namespace AV2.API.Data
{
    public class CreditCardSalesRepository : ICreditCardSalesRepository
    {
        private readonly IConfiguration _configuration;
        private readonly string _connectionString;

        public CreditCardSalesRepository(IConfiguration configuration)
        {
            _configuration = configuration;
            _connectionString = _configuration.GetConnectionString("DefaultConnection");
        }

        public async Task<IEnumerable<CreditCardSalesRecord>> GetCreditCardSalesAsync(DateTime startDate, DateTime endDate)
        {
            using var connection = new SqlConnection(_connectionString);
            
            var sql = @"
                SELECT sales.ctype AS CType, 
                       salesman_type AS SalesmanType, 
                       tier AS Tier, 
                       sales.sperson AS SPerson, 
                       efname + ' ' + elname AS EmpName, 
                       COUNT(*) AS Cnt, 
                       SUM(amtg) AS Total, 
                       CASE WHEN maxteammembers.teamid IS NULL THEN 0 ELSE maxteammembers.teamid END AS Team, 
                       CASE WHEN description IS NULL THEN 'noteam' ELSE description END AS TeamName,
                       CASE WHEN teamtotal IS NULL THEN 0 ELSE teamtotal END AS TeamTotal, 
                       CASE WHEN teamcnt IS NULL THEN 0 ELSE teamcnt END AS TeamCnt,
                       sc.ttlcnt AS TtlCnt,
                       sc.ttlamt AS TtlAmt
                FROM sales 
                INNER JOIN employees ON pk_empid = sperson 
                LEFT JOIN maxteammembers ON maxteammembers.empid = sperson 
                LEFT JOIN maxteams ON pk_teamid = teamid 
                LEFT JOIN (
                    SELECT sperson, COUNT(*) ttlcnt, SUM(amtg) ttlamt 
                    FROM sales 
                    WHERE stime BETWEEN @StartDate AND @EndDate 
                    GROUP BY sperson
                ) sc ON sales.sperson = sc.sperson 
                LEFT JOIN (
                    SELECT teamid, SUM(amtg) teamtotal, COUNT(*) teamcnt 
                    FROM sales 
                    INNER JOIN maxteammembers ON empid = sperson 
                    INNER JOIN maxteams ON pk_teamid = teamid 
                    WHERE stime BETWEEN @StartDate AND @EndDate 
                      AND dmethod = 'C' 
                    GROUP BY teamid
                ) tt ON tt.teamid = maxteammembers.teamid 
                WHERE dmethod = 'C' 
                  AND stime BETWEEN @StartDate AND @EndDate 
                  AND caid NOT LIKE 'KFCC%' 
                GROUP BY sales.ctype, salesman_type, tier, tt.teamtotal, tt.teamcnt, 
                         maxteammembers.teamid, description, sales.sperson, sc.ttlcnt, sc.ttlamt, efname, elname 
                ORDER BY tier desc, teamname, total DESC, cnt DESC";

            var result = await connection.QueryAsync<CreditCardSalesRecord>(sql, 
                new { StartDate = startDate, EndDate = endDate });
            
            return result;
        }
    }
}