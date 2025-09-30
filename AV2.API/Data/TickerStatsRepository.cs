using System.Data;
using System.Data.SqlClient;
using Dapper;
using AV2.API.Models;
using AV2.API.Helpers;

namespace AV2.API.Data
{
    public class TickerStatsRepository : ITickerStatsRepository
    {
        private readonly string _connectionString;

        public TickerStatsRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }

        public async Task<List<TickerStat>> GetHighestSalesAsync(DateTime date)
        {
            using IDbConnection db = new SqlConnection(_connectionString);
            
            string query = @"
                SELECT DISTINCT amtg as Amount, tier as Tier, empname as EmployeeName
                FROM (
                    SELECT s.amtg, e.tier, e.empname,
                           RANK() OVER (PARTITION BY e.tier ORDER BY s.amtg DESC) as rnk
                    FROM sales s
                    INNER JOIN employees e ON e.pk_empid = s.sperson
                    WHERE s.sdate = @Date
                ) ranked
                WHERE rnk = 1";

            var results = await db.QueryAsync<TickerStat>(query, new { Date = date.ToString("M/d/yy") });
            foreach (var stat in results)
            {
                stat.StatType = "Highest Sale";
            }
            return results.ToList();
        }

        public async Task<List<TickerStat>> GetHighestCreditCardSalesAsync(DateTime date)
        {
            using IDbConnection db = new SqlConnection(_connectionString);
            
            string query = @"
                SELECT DISTINCT amtg as Amount, tier as Tier, empname as EmployeeName
                FROM (
                    SELECT s.amtg, e.tier, e.empname,
                           RANK() OVER (PARTITION BY e.tier ORDER BY s.amtg DESC) as rnk
                    FROM sales s
                    INNER JOIN employees e ON e.pk_empid = s.sperson
                    WHERE s.sdate = @Date AND dmethod='c'
                ) ranked
                WHERE rnk = 1";

            var results = await db.QueryAsync<TickerStat>(query, new { Date = date.ToString("M/d/yy") });
            foreach (var stat in results)
            {
                stat.StatType = "Highest CC Sale";
            }
            return results.ToList();
        }

        public async Task<List<TickerStat>> GetHighestColdSalesAsync(DateTime date)
        {
            using IDbConnection db = new SqlConnection(_connectionString);
            
            string query = @"
                SELECT DISTINCT amtg as Amount, tier as Tier, empname as EmployeeName
                FROM (
                    SELECT s.amtg, e.tier, e.empname,
                           RANK() OVER (PARTITION BY e.tier ORDER BY s.amtg DESC) as rnk
                    FROM sales s
                    INNER JOIN employees e ON e.pk_empid = s.sperson
                    WHERE s.sdate = @Date AND type=4
                ) ranked
                WHERE rnk = 1";

            var results = await db.QueryAsync<TickerStat>(query, new { Date = date.ToString("M/d/yy") });
            foreach (var stat in results)
            {
                stat.StatType = "Highest Cold Sale";
            }
            return results.ToList();
        }

        public async Task<List<TickerStat>> GetHighestUpsellsAsync(DateTime date)
        {
            using IDbConnection db = new SqlConnection(_connectionString);
            
            string query = @"
                SELECT 
                    e.tier as Tier,
                    e.empname as EmployeeName,
                    base_query.amtg_difference as Amount
                FROM (
                    SELECT 
                        current_year.cid,
                        current_year.sperson,
                        e.empname,
                        e.tier,
                        current_year.caid as current_caid,
                        current_year.amtg as current_amtg,
                        previous_year.caid as previous_caid,
                        previous_year.amtg as previous_amtg,
                        (current_year.amtg - previous_year.amtg) as amtg_difference,
                        ROUND(((current_year.amtg - previous_year.amtg) / previous_year.amtg) * 100, 2) as percent_change,
                        RANK() OVER (PARTITION BY e.tier ORDER BY (current_year.amtg - previous_year.amtg) DESC) as rnk
                    FROM 
                        sales current_year
                    INNER JOIN employees e ON current_year.sperson = e.pk_empid
                    LEFT JOIN sales previous_year ON 
                        current_year.cid = previous_year.cid
                        AND LEFT(current_year.caid, 4) = LEFT(previous_year.caid, 4)
                        AND CAST(RIGHT(current_year.caid, 2) AS INT) = CAST(RIGHT(previous_year.caid, 2) AS INT) + 1
                    WHERE 
                        current_year.sdate = @Date
                        AND current_year.type = 1
                        AND current_year.amtg > previous_year.amtg
                ) base_query
                INNER JOIN employees e ON base_query.sperson = e.pk_empid
                WHERE base_query.rnk = 1
                ORDER BY e.tier";

            var results = await db.QueryAsync<TickerStat>(query, new { Date = date.ToString("M/d/yy") });
            foreach (var stat in results)
            {
                stat.StatType = "Highest Upsell";
            }
            return results.ToList();
        }

        public async Task<List<TickerStat>> GetWeeklyHighestSalesAsync(DateTime weekStartDate, DateTime weekEndDate)
        {
            using IDbConnection db = new SqlConnection(_connectionString);
            
            string query = @"
                WITH WeeklySales AS (
                    SELECT 
                        e.tier,
                        e.empname,
                        SUM(s.amtg) as total_sales
                    FROM sales s
                    INNER JOIN employees e ON e.pk_empid = s.sperson
                    WHERE s.sdate >= @StartDate AND s.sdate <= @EndDate
                    GROUP BY e.tier, e.empname
                )
                SELECT 
                    tier as Tier,
                    empname as EmployeeName,
                    total_sales as Amount
                FROM (
                    SELECT tier, empname, total_sales,
                           RANK() OVER (PARTITION BY tier ORDER BY total_sales DESC) as rnk
                    FROM WeeklySales
                ) ranked
                WHERE rnk = 1
                ORDER BY tier";

            var results = await db.QueryAsync<TickerStat>(query, new { 
                StartDate = weekStartDate.ToString("M/d/yy"),
                EndDate = weekEndDate.ToString("M/d/yy")
            });
            foreach (var stat in results)
            {
                stat.StatType = "Weekly Highest Sale";
            }
            return results.ToList();
        }

        public async Task<List<TickerStat>> GetWeeklyHighestCreditCardSalesAsync(DateTime weekStartDate, DateTime weekEndDate)
        {
            using IDbConnection db = new SqlConnection(_connectionString);
            
            string query = @"
                WITH WeeklyCCSales AS (
                    SELECT 
                        e.tier,
                        e.empname,
                        SUM(s.amtg) as total_cc_sales
                    FROM sales s
                    INNER JOIN employees e ON e.pk_empid = s.sperson
                    WHERE s.sdate >= @StartDate AND s.sdate <= @EndDate AND dmethod='c'
                    GROUP BY e.tier, e.empname
                )
                SELECT 
                    tier as Tier,
                    empname as EmployeeName,
                    total_cc_sales as Amount
                FROM (
                    SELECT tier, empname, total_cc_sales,
                           RANK() OVER (PARTITION BY tier ORDER BY total_cc_sales DESC) as rnk
                    FROM WeeklyCCSales
                ) ranked
                WHERE rnk = 1
                ORDER BY tier";

            var results = await db.QueryAsync<TickerStat>(query, new { 
                StartDate = weekStartDate.ToString("M/d/yy"),
                EndDate = weekEndDate.ToString("M/d/yy")
            });
            foreach (var stat in results)
            {
                stat.StatType = "Weekly Highest CC Sale";
            }
            return results.ToList();
        }

        public async Task<List<TickerStat>> GetWeeklyHighestColdSalesAsync(DateTime weekStartDate, DateTime weekEndDate)
        {
            using IDbConnection db = new SqlConnection(_connectionString);
            
            string query = @"
                WITH WeeklyColdSales AS (
                    SELECT 
                        e.tier,
                        e.empname,
                        SUM(s.amtg) as total_cold_sales
                    FROM sales s
                    INNER JOIN employees e ON e.pk_empid = s.sperson
                    WHERE s.sdate >= @StartDate AND s.sdate <= @EndDate AND type=4
                    GROUP BY e.tier, e.empname
                )
                SELECT 
                    tier as Tier,
                    empname as EmployeeName,
                    total_cold_sales as Amount
                FROM (
                    SELECT tier, empname, total_cold_sales,
                           RANK() OVER (PARTITION BY tier ORDER BY total_cold_sales DESC) as rnk
                    FROM WeeklyColdSales
                ) ranked
                WHERE rnk = 1
                ORDER BY tier";

            var results = await db.QueryAsync<TickerStat>(query, new { 
                StartDate = weekStartDate.ToString("M/d/yy"),
                EndDate = weekEndDate.ToString("M/d/yy")
            });
            foreach (var stat in results)
            {
                stat.StatType = "Weekly Highest Cold Sale";
            }
            return results.ToList();
        }

        public async Task<List<TickerStat>> GetWeeklyHighestUpsellsAsync(DateTime weekStartDate, DateTime weekEndDate)
        {
            using IDbConnection db = new SqlConnection(_connectionString);
            
            string query = @"
                WITH WeeklyUpsells AS (
                    SELECT 
                        e.tier,
                        e.empname,
                        SUM(current_year.amtg - previous_year.amtg) as total_upsell
                    FROM 
                        sales current_year
                    INNER JOIN employees e ON current_year.sperson = e.pk_empid
                    LEFT JOIN sales previous_year ON 
                        current_year.cid = previous_year.cid
                        AND LEFT(current_year.caid, 4) = LEFT(previous_year.caid, 4)
                        AND CAST(RIGHT(current_year.caid, 2) AS INT) = CAST(RIGHT(previous_year.caid, 2) AS INT) + 1
                    WHERE 
                        current_year.sdate >= @StartDate 
                        AND current_year.sdate <= @EndDate
                        AND current_year.type = 1
                        AND current_year.amtg > previous_year.amtg
                    GROUP BY e.tier, e.empname
                )
                SELECT 
                    tier as Tier,
                    empname as EmployeeName,
                    total_upsell as Amount
                FROM (
                    SELECT tier, empname, total_upsell,
                           RANK() OVER (PARTITION BY tier ORDER BY total_upsell DESC) as rnk
                    FROM WeeklyUpsells
                ) ranked
                WHERE rnk = 1
                ORDER BY tier";

            var results = await db.QueryAsync<TickerStat>(query, new { 
                StartDate = weekStartDate.ToString("M/d/yy"),
                EndDate = weekEndDate.ToString("M/d/yy")
            });
            foreach (var stat in results)
            {
                stat.StatType = "Weekly Highest Upsell";
            }
            return results.ToList();
        }
    }
}