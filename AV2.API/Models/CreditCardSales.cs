namespace AV2.API.Models
{
    public class CreditCardSalesResponse
    {
        public string Period { get; set; } // "daily" or "weekly"
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public List<CreditCardTier> Tiers { get; set; } = new List<CreditCardTier>();
        public CreditCardTotal GrandTotal { get; set; }
    }

    public class CreditCardTier
    {
        public int Tier { get; set; }
        public List<CreditCardTeam> Teams { get; set; } = new List<CreditCardTeam>();
        public List<CreditCardEmployee> Individuals { get; set; } = new List<CreditCardEmployee>();
        public CreditCardTotal TierTotal { get; set; }
    }

    public class CreditCardTeam
    {
        public string TeamName { get; set; }
        public List<CreditCardEmployee> Members { get; set; } = new List<CreditCardEmployee>();
        public CreditCardTotal TeamTotal { get; set; }
    }

    public class CreditCardEmployee
    {
        public int Rank { get; set; }
        public string EmpId { get; set; }
        public string Name { get; set; }
        public List<CreditCardSale> Sales { get; set; } = new List<CreditCardSale>();
        public CreditCardEmployeeSummary Summary { get; set; }
    }

    public class CreditCardSale
    {
        public string Type { get; set; } // "B" or "R"
        public int Count { get; set; }
        public decimal Total { get; set; }
        public decimal Percentage { get; set; } // CC sales as % of total sales (count-based)
        public decimal DollarPercentage { get; set; } // CC sales as % of total sales (dollar-based)
        public decimal Average { get; set; }
    }

    public class CreditCardEmployeeSummary
    {
        public int BusinessCount { get; set; }
        public decimal BusinessTotal { get; set; }
        public int ResidentialCount { get; set; }
        public decimal ResidentialTotal { get; set; }
        public int TotalCount { get; set; }
        public decimal TotalAmount { get; set; }
        public int TotalSalesCount { get; set; } // Total sales (not just CC) for percentage calc
        public decimal TotalSalesAmount { get; set; } // Total sales amount (not just CC) for dollar percentage calc
        public decimal CCPercentage { get; set; } // Count-based percentage
        public decimal CCDollarPercentage { get; set; } // Dollar-based percentage
        public decimal Average { get; set; }
    }

    public class CreditCardTotal
    {
        public int Count { get; set; }
        public decimal Total { get; set; }
    }

    // Database model
    public class CreditCardSalesRecord
    {
        public string CType { get; set; }
        public string SalesmanType { get; set; }
        public int Tier { get; set; }
        public string SPerson { get; set; }
        public string EmpName { get; set; }
        public int Cnt { get; set; }
        public decimal Total { get; set; }
        public int Team { get; set; }
        public string TeamName { get; set; }
        public decimal TeamTotal { get; set; }
        public int TeamCnt { get; set; }
        public int TtlCnt { get; set; } // Total sales count for percentage
        public decimal TtlAmt { get; set; } // Total sales amount for dollar percentage
    }
}