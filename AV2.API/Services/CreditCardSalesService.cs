using AV2.API.Data;
using AV2.API.Models;

namespace AV2.API.Services
{
    public class CreditCardSalesService : ICreditCardSalesService
    {
        private readonly ICreditCardSalesRepository _repository;
        private readonly ILogger<CreditCardSalesService> _logger;

        public CreditCardSalesService(ICreditCardSalesRepository repository, ILogger<CreditCardSalesService> logger)
        {
            _repository = repository;
            _logger = logger;
        }

        public async Task<CreditCardSalesResponse> GetCreditCardSalesAsync(string period, DateTime? date = null)
        {
            DateTime startDate, endDate;
            var useDate = date ?? DateTime.Today;

            if (period.ToLower() == "daily")
            {
                // Daily: 2AM current day to 1:59:59AM next day
                // Example: If date is 2025-06-16, range is 2025-06-16 02:00:00 to 2025-06-17 01:59:59
                startDate = useDate.Date.AddHours(2);
                endDate = useDate.Date.AddDays(1).AddHours(2).AddSeconds(-1);
            }
            else // weekly
            {
                // Calculate week (Monday to Sunday)
                var dayOfWeek = (int)useDate.DayOfWeek;
                
                // Calculate based on day of week (matching ASP logic)
                switch (dayOfWeek)
                {
                    case 0: // Sunday
                        startDate = useDate.AddDays(-6);
                        endDate = useDate;
                        break;
                    case 1: // Monday
                        startDate = useDate;
                        endDate = useDate.AddDays(6);
                        break;
                    case 2: // Tuesday
                        startDate = useDate.AddDays(-1);
                        endDate = useDate.AddDays(5);
                        break;
                    case 3: // Wednesday
                        startDate = useDate.AddDays(-2);
                        endDate = useDate.AddDays(4);
                        break;
                    case 4: // Thursday
                        startDate = useDate.AddDays(-3);
                        endDate = useDate.AddDays(3);
                        break;
                    case 5: // Friday
                        startDate = useDate.AddDays(-4);
                        endDate = useDate.AddDays(2);
                        break;
                    case 6: // Saturday
                        startDate = useDate.AddDays(-5);
                        endDate = useDate.AddDays(1);
                        break;
                    default:
                        startDate = useDate;
                        endDate = useDate.AddDays(6);
                        break;
                }
            }

            var salesRecords = await _repository.GetCreditCardSalesAsync(startDate, endDate);
            
            var response = new CreditCardSalesResponse
            {
                Period = period.ToLower(),
                StartDate = period.ToLower() == "daily" 
                    ? startDate.ToString("MM/dd/yyyy hh:mm:ss tt") 
                    : startDate.ToString("MM/dd/yyyy"),
                EndDate = period.ToLower() == "daily" 
                    ? endDate.ToString("MM/dd/yyyy hh:mm:ss tt") 
                    : endDate.ToString("MM/dd/yyyy")
            };

            // Group by tier - maintain descending order from SQL query
            var tierGroups = salesRecords.GroupBy(r => r.Tier).OrderByDescending(g => g.Key);
            int globalRank = 0;

            foreach (var tierGroup in tierGroups)
            {
                var tierData = new CreditCardTier
                {
                    Tier = tierGroup.Key,
                    TierTotal = new CreditCardTotal()
                };

                // Group by team within tier
                var teamGroups = tierGroup.GroupBy(r => new { r.Team, r.TeamName })
                    .OrderByDescending(g => g.Key.Team == 0 ? -1 : g.Sum(x => x.Total));

                foreach (var teamGroup in teamGroups)
                {
                    if (teamGroup.Key.Team > 0 && teamGroup.Key.TeamName != "noteam")
                    {
                        // Team members
                        var teamData = new CreditCardTeam
                        {
                            TeamName = teamGroup.Key.TeamName
                        };

                        // Group by employee within team
                        var empGroups = teamGroup.GroupBy(r => new { r.SPerson, r.EmpName, r.TtlCnt, r.TtlAmt })
                            .OrderByDescending(g => g.Sum(x => x.Total));

                        foreach (var empGroup in empGroups)
                        {
                            globalRank++;
                            var employee = CreateEmployeeData(empGroup, globalRank);
                            teamData.Members.Add(employee);
                        }

                        // Calculate team total
                        teamData.TeamTotal = new CreditCardTotal
                        {
                            Count = teamGroup.Sum(r => r.Cnt),
                            Total = teamGroup.Sum(r => r.Total)
                        };

                        tierData.Teams.Add(teamData);
                    }
                    else
                    {
                        // Individual sales people (no team)
                        var empGroups = teamGroup.GroupBy(r => new { r.SPerson, r.EmpName, r.TtlCnt, r.TtlAmt })
                            .OrderByDescending(g => g.Sum(x => x.Total));

                        foreach (var empGroup in empGroups)
                        {
                            globalRank++;
                            var employee = CreateEmployeeData(empGroup, globalRank);
                            tierData.Individuals.Add(employee);
                        }
                    }
                }

                // Calculate tier totals
                tierData.TierTotal.Count = tierGroup.Sum(r => r.Cnt);
                tierData.TierTotal.Total = tierGroup.Sum(r => r.Total);

                response.Tiers.Add(tierData);
            }

            // Calculate grand total
            response.GrandTotal = new CreditCardTotal
            {
                Count = salesRecords.Sum(r => r.Cnt),
                Total = salesRecords.Sum(r => r.Total)
            };

            return response;
        }

        private CreditCardEmployee CreateEmployeeData(IGrouping<dynamic, CreditCardSalesRecord> empGroup, int rank)
        {
            var employee = new CreditCardEmployee
            {
                Rank = rank,
                EmpId = empGroup.Key.SPerson,
                Name = empGroup.Key.EmpName,
                Sales = new List<CreditCardSale>()
            };

            var busRecords = empGroup.Where(r => r.CType == "B").ToList();
            var resRecords = empGroup.Where(r => r.CType == "R").ToList();

            // Add business sales if any
            if (busRecords.Any())
            {
                var busCount = busRecords.Sum(r => r.Cnt);
                var busTotal = busRecords.Sum(r => r.Total);
                employee.Sales.Add(new CreditCardSale
                {
                    Type = "B",
                    Count = busCount,
                    Total = busTotal,
                    Average = busCount > 0 ? busTotal / busCount : 0,
                    Percentage = empGroup.Key.TtlCnt > 0 ? (busCount * 100.0m / empGroup.Key.TtlCnt) : 0,
                    DollarPercentage = empGroup.Key.TtlAmt > 0 ? (busTotal * 100.0m / empGroup.Key.TtlAmt) : 0
                });
            }

            // Add residential sales if any
            if (resRecords.Any())
            {
                var resCount = resRecords.Sum(r => r.Cnt);
                var resTotal = resRecords.Sum(r => r.Total);
                employee.Sales.Add(new CreditCardSale
                {
                    Type = "R",
                    Count = resCount,
                    Total = resTotal,
                    Average = resCount > 0 ? resTotal / resCount : 0,
                    Percentage = empGroup.Key.TtlCnt > 0 ? (resCount * 100.0m / empGroup.Key.TtlCnt) : 0,
                    DollarPercentage = empGroup.Key.TtlAmt > 0 ? (resTotal * 100.0m / empGroup.Key.TtlAmt) : 0
                });
            }

            // Create summary
            var totalCCCount = empGroup.Sum(r => r.Cnt);
            var totalCCAmount = empGroup.Sum(r => r.Total);

            employee.Summary = new CreditCardEmployeeSummary
            {
                BusinessCount = busRecords.Sum(r => r.Cnt),
                BusinessTotal = busRecords.Sum(r => r.Total),
                ResidentialCount = resRecords.Sum(r => r.Cnt),
                ResidentialTotal = resRecords.Sum(r => r.Total),
                TotalCount = totalCCCount,
                TotalAmount = totalCCAmount,
                TotalSalesCount = empGroup.Key.TtlCnt,
                TotalSalesAmount = empGroup.Key.TtlAmt,
                CCPercentage = empGroup.Key.TtlCnt > 0 ? (totalCCCount * 100.0m / empGroup.Key.TtlCnt) : 0,
                CCDollarPercentage = empGroup.Key.TtlAmt > 0 ? (totalCCAmount * 100.0m / empGroup.Key.TtlAmt) : 0,
                Average = totalCCCount > 0 ? totalCCAmount / totalCCCount : 0
            };

            return employee;
        }
    }
}