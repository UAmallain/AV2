using AV2.API.Data;
using AV2.API.Models;

namespace AV2.API.Services
{
    public class TeamSalesService : ITeamSalesService
    {
        private readonly ITeamSalesRepository _repository;
        private readonly ILogger<TeamSalesService> _logger;

        public TeamSalesService(ITeamSalesRepository repository, ILogger<TeamSalesService> logger)
        {
            _repository = repository;
            _logger = logger;
        }

        public async Task<TeamSalesResponse> GetDailySalesAsync(string zone, DateTime? date)
        {
            var targetDate = date ?? DateTime.Today;
            
            // Calculate date range with 2 AM cutoff (matching ASP logic)
            DateTime startDate, endDate;
            
            if (DateTime.Now.Hour >= 2 || date.HasValue)
            {
                startDate = targetDate.Date.AddHours(2); // Today 2:00 AM
                endDate = targetDate.Date.AddDays(1).AddHours(2); // Tomorrow 2:00 AM
            }
            else
            {
                startDate = targetDate.Date.AddDays(-1).AddHours(2); // Yesterday 2:00 AM
                endDate = targetDate.Date.AddHours(2); // Today 2:00 AM
            }

            // Get sales records
            var salesRecords = await _repository.GetDailySalesAsync(zone, startDate, endDate);
            
            var response = new TeamSalesResponse
            {
                Zone = zone,
                Date = targetDate.ToString("MM/dd/yyyy"),
                Tiers = new List<TierData>(),
                GrandTotal = new SalesTotal { Count = 0, Total = 0 }
            };

            // Group by tier
            var tierGroups = salesRecords.GroupBy(r => r.Tier).OrderBy(g => g.Key);
            
            foreach (var tierGroup in tierGroups)
            {
                var tierData = new TierData
                {
                    Tier = tierGroup.Key,
                    Teams = new List<TeamData>(),
                    Individuals = new List<SalesPerson>(),
                    TierTotal = new SalesTotal { Count = 0, Total = 0 }
                };

                // Group by team within tier
                var teamGroups = tierGroup.Where(r => r.Team > 0).GroupBy(r => new { r.Team, r.TeamName });
                
                foreach (var teamGroup in teamGroups.OrderByDescending(g => g.Sum(r => r.Total)))
                {
                    var teamData = new TeamData
                    {
                        TeamName = teamGroup.Key.TeamName,
                        Members = new List<SalesPerson>(),
                        TeamTotal = new SalesTotal { Count = 0, Total = 0 }
                    };

                    int teamRank = 0;
                    foreach (var member in teamGroup.OrderByDescending(r => r.Total))
                    {
                        teamRank++;
                        var salesPerson = new SalesPerson
                        {
                            Rank = teamRank,
                            EmpId = member.SPerson,
                            Name = member.EmpName,
                            Count = member.Cnt,
                            Total = member.Total
                        };
                        teamData.Members.Add(salesPerson);
                        teamData.TeamTotal.Count += member.Cnt;
                        teamData.TeamTotal.Total += member.Total;
                    }

                    tierData.Teams.Add(teamData);
                    tierData.TierTotal.Count += teamData.TeamTotal.Count;
                    tierData.TierTotal.Total += teamData.TeamTotal.Total;
                }

                // Add individuals (no team)
                var individuals = tierGroup.Where(r => r.Team == 0).OrderByDescending(r => r.Total);
                int individualRank = 0;
                foreach (var individual in individuals)
                {
                    individualRank++;
                    var salesPerson = new SalesPerson
                    {
                        Rank = individualRank,
                        EmpId = individual.SPerson,
                        Name = individual.EmpName,
                        Count = individual.Cnt,
                        Total = individual.Total
                    };
                    tierData.Individuals.Add(salesPerson);
                    tierData.TierTotal.Count += individual.Cnt;
                    tierData.TierTotal.Total += individual.Total;
                }

                response.Tiers.Add(tierData);
                response.GrandTotal.Count += tierData.TierTotal.Count;
                response.GrandTotal.Total += tierData.TierTotal.Total;
            }

            return response;
        }

        public async Task<TeamSalesMinimalResponse> GetWeeklySalesAsync(string zone, bool includeDebug = false)
        {
            // Calculate current week (Monday to Friday) - matching the ASP logic exactly
            var currentDate = DateTime.Today;
            var dayOfWeek = (int)currentDate.DayOfWeek;
            if (dayOfWeek == 0) dayOfWeek = 7; // Convert Sunday from 0 to 7
            
            // Calculate Monday of current week
            var monday = currentDate.AddDays(-(dayOfWeek - 1));
            
            // Calculate Friday of current week
            var friday = monday.AddDays(4);
            
            // Set times (2 AM to 2 AM to match original logic)
            var startDate = monday.AddHours(2);
            var endDate = friday.AddDays(1).AddHours(2);

            // Format dates for SQL queries (matching ASP format)
            var startDateStr = startDate.ToString("M/d/yyyy h:mm:ss tt");
            var endDateStr = endDate.ToString("M/d/yyyy h:mm:ss tt");

            // Get sales records and totals
            var salesRecords = await _repository.GetWeeklySalesMinimalAsync(zone, startDateStr, endDateStr);
            var businessTotal = await _repository.GetSalesTotalByCTypeAsync(zone, startDateStr, endDateStr, "B");
            var residentialTotal = await _repository.GetSalesTotalByCTypeAsync(zone, startDateStr, endDateStr, "R");

            var response = new TeamSalesMinimalResponse
            {
                Zone = GetZoneName(zone),
                ZoneParam = zone,
                Date = friday.ToString("M/d/yyyy"), // Match ASP date format
                BusinessTotal = businessTotal ?? new SalesTotal { Count = 0, Total = 0 },
                ResidentialTotal = residentialTotal ?? new SalesTotal { Count = 0, Total = 0 }
            };

            if (includeDebug)
            {
                response.Debug = new DebugInfo
                {
                    DateRange = new DateRangeInfo
                    {
                        StartDate = startDateStr,
                        EndDate = endDateStr
                    }
                };
            }

            // Process records and assign ranks
            int rank = 0;
            decimal grandTotalCount = 0;
            decimal grandTotalAmount = 0;

            foreach (var record in salesRecords.OrderBy(r => r.SalesmanType)
                                              .ThenBy(r => r.Tier)
                                              .ThenByDescending(r => r.TeamTotal)
                                              .ThenByDescending(r => r.Total))
            {
                rank++;
                response.Data.Add(new SalesPersonMinimal
                {
                    Rank = rank,
                    Tier = record.Tier,
                    EmpId = record.SPerson,
                    Name = record.EmpName,
                    Team = string.IsNullOrEmpty(record.TeamName) || record.TeamName == "noteam" ? "noteam" : record.TeamName,
                    SalesmanType = record.SalesmanType,
                    Count = record.Cnt,
                    Total = Math.Round(record.Total, 2)
                });

                // Calculate totals
                grandTotalCount += record.Cnt;
                grandTotalAmount += record.Total;
            }

            // Set grand total
            response.GrandTotal = new SalesTotal
            {
                Count = (int)grandTotalCount,
                Total = Math.Round(grandTotalAmount, 2)
            };

            return response;
        }

        public async Task<TeamSalesMinimalResponse> GetDailySalesMinimalAsync(string zone, DateTime date)
        {
            // Calculate date range with 2 AM cutoff (matching ASP logic)
            DateTime startDate, endDate;
            
            if (DateTime.Now.Hour >= 2)
            {
                startDate = date.Date.AddHours(2); // Today 2:00 AM
                endDate = date.Date.AddDays(1).AddHours(2); // Tomorrow 2:00 AM
            }
            else
            {
                startDate = date.Date.AddDays(-1).AddHours(2); // Yesterday 2:00 AM
                endDate = date.Date.AddHours(2); // Today 2:00 AM
            }

            // Format dates for SQL queries
            var startDateStr = startDate.ToString("M/d/yyyy h:mm:ss tt");
            var endDateStr = endDate.ToString("M/d/yyyy h:mm:ss tt");

            // Get sales records and totals
            var salesRecords = await _repository.GetWeeklySalesMinimalAsync(zone, startDateStr, endDateStr);
            var businessTotal = await _repository.GetSalesTotalByCTypeAsync(zone, startDateStr, endDateStr, "B");
            var residentialTotal = await _repository.GetSalesTotalByCTypeAsync(zone, startDateStr, endDateStr, "R");

            var response = new TeamSalesMinimalResponse
            {
                Zone = GetZoneName(zone),
                ZoneParam = zone,
                Date = date.ToString("M/d/yyyy"),
                BusinessTotal = businessTotal ?? new SalesTotal { Count = 0, Total = 0 },
                ResidentialTotal = residentialTotal ?? new SalesTotal { Count = 0, Total = 0 }
            };

            // Process records and assign ranks
            int rank = 0;
            decimal grandTotalCount = 0;
            decimal grandTotalAmount = 0;

            foreach (var record in salesRecords.OrderBy(r => r.SalesmanType)
                                              .ThenBy(r => r.Tier)
                                              .ThenByDescending(r => r.TeamTotal)
                                              .ThenByDescending(r => r.Total))
            {
                rank++;
                response.Data.Add(new SalesPersonMinimal
                {
                    Rank = rank,
                    Tier = record.Tier,
                    EmpId = record.SPerson,
                    Name = record.EmpName,
                    Team = string.IsNullOrEmpty(record.TeamName) || record.TeamName == "noteam" ? "noteam" : record.TeamName,
                    SalesmanType = record.SalesmanType,
                    Count = record.Cnt,
                    Total = Math.Round(record.Total, 2)
                });

                grandTotalCount += record.Cnt;
                grandTotalAmount += record.Total;
            }

            response.GrandTotal = new SalesTotal
            {
                Count = (int)grandTotalCount,
                Total = Math.Round(grandTotalAmount, 2)
            };

            return response;
        }

        public async Task<TeamSalesMinimalResponse> GetWeeklySalesForDateAsync(string zone, DateTime date)
        {
            // Calculate Monday-Sunday week based on provided date
            var dayOfWeek = (int)date.DayOfWeek;
            if (dayOfWeek == 0) dayOfWeek = 7; // Convert Sunday from 0 to 7
            
            // Calculate Monday of the week containing the given date
            var monday = date.AddDays(-(dayOfWeek - 1));
            
            // Calculate Sunday of the week
            var sunday = monday.AddDays(6);
            
            // Set times (2 AM to 2 AM)
            var startDate = monday.AddHours(2);
            var endDate = sunday.AddDays(1).AddHours(2);

            // Format dates for SQL queries
            var startDateStr = startDate.ToString("M/d/yyyy h:mm:ss tt");
            var endDateStr = endDate.ToString("M/d/yyyy h:mm:ss tt");

            // Get sales records and totals
            var salesRecords = await _repository.GetWeeklySalesMinimalAsync(zone, startDateStr, endDateStr);
            var businessTotal = await _repository.GetSalesTotalByCTypeAsync(zone, startDateStr, endDateStr, "B");
            var residentialTotal = await _repository.GetSalesTotalByCTypeAsync(zone, startDateStr, endDateStr, "R");

            var response = new TeamSalesMinimalResponse
            {
                Zone = GetZoneName(zone),
                ZoneParam = zone,
                Date = $"{monday:M/d/yyyy} - {sunday:M/d/yyyy}",
                BusinessTotal = businessTotal ?? new SalesTotal { Count = 0, Total = 0 },
                ResidentialTotal = residentialTotal ?? new SalesTotal { Count = 0, Total = 0 }
            };

            // Process records and assign ranks
            int rank = 0;
            decimal grandTotalCount = 0;
            decimal grandTotalAmount = 0;

            foreach (var record in salesRecords.OrderBy(r => r.SalesmanType)
                                              .ThenBy(r => r.Tier)
                                              .ThenByDescending(r => r.TeamTotal)
                                              .ThenByDescending(r => r.Total))
            {
                rank++;
                response.Data.Add(new SalesPersonMinimal
                {
                    Rank = rank,
                    Tier = record.Tier,
                    EmpId = record.SPerson,
                    Name = record.EmpName,
                    Team = string.IsNullOrEmpty(record.TeamName) || record.TeamName == "noteam" ? "noteam" : record.TeamName,
                    SalesmanType = record.SalesmanType,
                    Count = record.Cnt,
                    Total = Math.Round(record.Total, 2)
                });

                grandTotalCount += record.Cnt;
                grandTotalAmount += record.Total;
            }

            response.GrandTotal = new SalesTotal
            {
                Count = (int)grandTotalCount,
                Total = Math.Round(grandTotalAmount, 2)
            };

            return response;
        }

        private string GetZoneName(string zone)
        {
            return zone?.ToUpper() switch
            {
                "M" => "ATLANTIC",
                "O" => "ONTARIO",
                "W" => "WESTERN",
                "A" => "ALL",
                _ => "ALL"
            };
        }
    }
}