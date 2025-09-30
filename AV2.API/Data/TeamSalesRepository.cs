using System.Data.SqlClient;
using Dapper;
using AV2.API.Models;

namespace AV2.API.Data
{
    public class TeamSalesRepository : ITeamSalesRepository
    {
        private readonly IConfiguration _configuration;
        private readonly string _connectionString;

        public TeamSalesRepository(IConfiguration configuration)
        {
            _configuration = configuration;
            _connectionString = _configuration.GetConnectionString("DefaultConnection");
        }

        public async Task<IEnumerable<SalesRecord>> GetDailySalesAsync(string zone, DateTime startDate, DateTime endDate)
        {
            // Keeping the original daily sales logic for potential future use
            using var connection = new SqlConnection(_connectionString);
            
            var zoneFilter = GetZoneFilter(zone);
            
            var sql = @"
                SELECT s.salesman_type AS SalesmanType, 
                       s.tier AS Tier, 
                       s.sperson AS SPerson,
                       e.efname + ' ' + e.elname AS EmpName,
                       COUNT(*) AS Cnt, 
                       SUM(s.amtg) AS Total,
                       ISNULL(tm.team, 0) AS Team,
                       ISNULL(t.team_desc, 'noteam') AS TeamName
                FROM sales s
                INNER JOIN employees e ON s.sperson = e.empnum
                LEFT JOIN maxteammembers tm ON s.sperson = tm.empnum
                LEFT JOIN maxteams t ON tm.team = t.team_num
                WHERE s.ddate >= @StartDate
                  AND s.ddate < @EndDate
                  " + zoneFilter + @"
                GROUP BY s.salesman_type, s.tier, s.sperson,
                         e.efname, e.elname, tm.team, t.team_desc
                ORDER BY s.tier, tm.team DESC, SUM(s.amtg) DESC";

            var result = await connection.QueryAsync<SalesRecord>(sql, new { StartDate = startDate, EndDate = endDate });
            
            // Calculate team totals
            var teamsToUpdate = result.Where(r => r.Team > 0).GroupBy(r => r.Team).ToList();
            foreach (var teamGroup in teamsToUpdate)
            {
                var teamTotal = teamGroup.Sum(r => r.Total);
                foreach (var record in teamGroup)
                {
                    record.TeamTotal = teamTotal;
                }
            }
            
            return result;
        }

        public async Task<IEnumerable<SalesRecord>> GetWeeklySalesAsync(string zone, DateTime startDate, DateTime endDate)
        {
            // Keeping original method for compatibility
            return await GetWeeklySalesMinimalAsync(zone, startDate.ToString("M/d/yyyy h:mm:ss tt"), endDate.ToString("M/d/yyyy h:mm:ss tt"));
        }

        public async Task<IEnumerable<SalesRecord>> GetWeeklySalesMinimalAsync(string zone, string startDate, string endDate)
        {
            using var connection = new SqlConnection(_connectionString);
            
            // Build the exact query from teamsales-json-minimal-v6.asp
            var sql = @"
                SELECT salesman_type AS SalesmanType, 
                       tier AS Tier, 
                       sperson AS SPerson, 
                       efname + ' ' + elname AS EmpName, 
                       COUNT(*) AS Cnt, 
                       SUM(amtg) AS Total,
                       CASE WHEN maxteammembers.teamid IS NULL THEN 0 ELSE maxteammembers.teamid END AS Team,
                       CASE WHEN maxteams.description IS NULL THEN 'noteam' ELSE maxteams.description END AS TeamName,
                       CASE WHEN teamtotal IS NULL THEN 0 ELSE teamtotal END AS TeamTotal
                FROM sales 
                INNER JOIN employees ON pk_empid = sperson 
                LEFT JOIN maxteammembers ON maxteammembers.empid = sperson 
                LEFT JOIN maxteams ON pk_teamid = teamid
                LEFT JOIN campaigns ON pk_caid = sales.caid
                LEFT JOIN (
                    SELECT teamid, SUM(amtg) teamtotal 
                    FROM sales 
                    INNER JOIN maxteammembers ON empid = sperson 
                    INNER JOIN maxteams ON pk_teamid = teamid 
                    WHERE stime BETWEEN @StartDateSub AND @EndDateSub 
                    GROUP BY teamid
                ) tt ON tt.teamid = maxteammembers.teamid
                WHERE stime BETWEEN @StartDate AND @EndDate";

            // Add zone filter
            switch (zone?.ToUpper())
            {
                case "M":
                    sql += " AND zone = 'M'";
                    break;
                case "O":
                    sql += " AND zone = 'O'";
                    break;
                case "W":
                    sql += " AND zone = 'W'";
                    break;
            }

            sql += @" GROUP BY salesman_type, tier, tt.teamtotal,
                              maxteammembers.teamid, maxteams.description, sperson, efname, elname 
                      ORDER BY salesman_type, tier, tt.teamtotal DESC, total DESC";

            var result = await connection.QueryAsync<SalesRecord>(sql, new 
            { 
                StartDate = startDate, 
                EndDate = endDate,
                StartDateSub = startDate,
                EndDateSub = endDate
            });
            return result;
        }

        public async Task<SalesTotal> GetSalesTotalByCTypeAsync(string zone, string startDate, string endDate, string ctype)
        {
            using var connection = new SqlConnection(_connectionString);
            
            // Build the exact query from teamsales-json-minimal-v6.asp
            var sql = @"
                SELECT COUNT(*) AS Count, 
                       SUM(amtg) AS Total 
                FROM sales
                INNER JOIN campaigns ON pk_caid = sales.caid
                WHERE stime BETWEEN @StartDate AND @EndDate
                  AND sales.ctype = @CType";

            // Add zone filter
            switch (zone?.ToUpper())
            {
                case "M":
                    sql += " AND zone = 'M'";
                    break;
                case "O":
                    sql += " AND zone = 'O'";
                    break;
                case "W":
                    sql += " AND zone = 'W'";
                    break;
            }

            var result = await connection.QueryFirstOrDefaultAsync<SalesTotal>(sql, 
                new { StartDate = startDate, EndDate = endDate, CType = ctype });
            
            // Handle nulls as per ASP logic
            if (result == null)
            {
                return new SalesTotal { Count = 0, Total = 0 };
            }

            return result;
        }

        private string GetZoneFilter(string zone)
        {
            return zone?.ToUpper() switch
            {
                "M" => " AND s.zone IN ('NB','NS','PE','NL')",
                "O" => " AND s.zone = 'ON'",
                "W" => " AND s.zone IN ('MB','BC','AB','SK')",
                _ => ""
            };
        }

        private string GetZoneFilterForWeekly(string zone)
        {
            return zone?.ToUpper() switch
            {
                "M" => " AND zone = 'M'",
                "O" => " AND zone = 'O'",
                "W" => " AND zone = 'W'",
                _ => ""
            };
        }
    }
}