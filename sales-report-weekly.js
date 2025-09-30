// Weekly Sales Report JavaScript
let refreshInterval;

document.addEventListener('DOMContentLoaded', function() {
    initializeWeeklySalesReport();
    loadWeeklySalesReport();
    
    // Set up auto-refresh every minute (60000 ms)
    refreshInterval = setInterval(() => {
        console.log('Auto-refreshing weekly sales report...');
        loadWeeklySalesReport();
    }, 60000);
});

// Clean up interval when page unloads
window.addEventListener('beforeunload', function() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
});

// Helper function to format currency consistently with 2 decimal places
function formatCurrency(amount) {
    return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getReportParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const zone = urlParams.get('zone') || 'A';
    return { zone };
}

function initializeWeeklySalesReport() {
    // Load mega menu
    if (typeof loadMegaMenu === 'function') {
        loadMegaMenu();
    }
    
    // Set week range display
    const reportDateElement = document.getElementById('reportDate');
    if (reportDateElement) {
        // Calculate current week (Monday to Sunday)
        const today = new Date();
        const dayOfWeek = today.getDay();
        const monday = new Date(today);
        const sunday = new Date(today);
        
        // Calculate Monday (if Sunday, go back 6 days, otherwise go back current day - 1)
        const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        monday.setDate(today.getDate() - daysToMonday);
        
        // Calculate Sunday (6 days after Monday)
        sunday.setDate(monday.getDate() + 6);
        
        reportDateElement.textContent = `${monday.toLocaleDateString()} - ${sunday.toLocaleDateString()}`;
    }
}

async function loadWeeklySalesReport() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const salesTableBody = document.getElementById('salesTableBody');
    const { zone } = getReportParameters();
    
    // Show loading state
    if (loadingIndicator) loadingIndicator.style.display = 'flex';
    if (salesTableBody) salesTableBody.innerHTML = '';
    
    try {
        // Use the C# API endpoint for weekly sales
        const endpoint = `${API_BASE_URL}/teamsales/sales?zone=${zone}&period=weekly`;
        
        console.log('Fetching weekly sales from:', endpoint);
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        const data = JSON.parse(text);
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        console.log('Weekly sales data received:', data);
        displayWeeklySalesData(data);
        
    } catch (error) {
        console.error('Error loading weekly sales report:', error);
        
        // Show error message
        if (loadingIndicator) {
            loadingIndicator.innerHTML = `
                <p style="color: #ff6b6b;">Unable to load weekly sales data: ${error.message}</p>
                <button class="btn btn-primary" onclick="loadWeeklySalesReport()">Retry</button>
            `;
        }
    }
}

function displayWeeklySalesData(data) {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const salesTableBody = document.getElementById('salesTableBody');
    const reportHeader = document.querySelector('.report-header h2');
    const reportDateElement = document.getElementById('reportDate');
    const { zone } = getReportParameters();
    
    // Hide loading indicator
    if (loadingIndicator) loadingIndicator.style.display = 'none';
    
    // Update header with zone
    if (reportHeader) {
        const zoneNames = {
            'A': 'All Zones',
            'M': 'Atlantic',
            'O': 'Ontario',
            'W': 'Western'
        };
        const zoneName = zoneNames[zone] || 'All Zones';
        reportHeader.textContent = `Weekly Sales Report - ${zoneName}`;
    }
    
    // Update date range if provided in data
    if (reportDateElement && data.date) {
        try {
            // Check if data.date is already a range (e.g., "6/30/2025 - 7/6/2025")
            if (data.date.includes(' - ')) {
                // It's already a formatted date range, use it directly
                reportDateElement.textContent = data.date;
            } else {
                // If data.date is just a single date, calculate the week range
                const reportDate = new Date(data.date);
                
                // Check if the date is valid
                if (isNaN(reportDate.getTime())) {
                    console.error('Invalid date from API:', data.date);
                    // Don't update the date display, but continue processing the rest of the data
                } else {
                    const dayOfWeek = reportDate.getDay();
                    const monday = new Date(reportDate);
                    const sunday = new Date(reportDate);
                    
                    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
                    monday.setDate(reportDate.getDate() - daysToMonday);
                    sunday.setDate(monday.getDate() + 6);
                    
                    reportDateElement.textContent = `${monday.toLocaleDateString()} - ${sunday.toLocaleDateString()}`;
                }
            }
        } catch (error) {
            console.error('Error parsing date:', error, 'Date value:', data.date);
            // Keep the existing date display
        }
    }
    
    // Calculate overall averages by salesman type
    const averagesByType = calculateAveragesByType(data);
    
    // Clear table body
    if (salesTableBody) {
        salesTableBody.innerHTML = '';
        
        // Display data with tier grouping
        if (data.data && data.data.length > 0) {
            let currentTier = null;
            let currentTeam = null;
            let tierTotal = 0;
            let tierCount = 0;
            let teamTotal = 0;
            let teamCount = 0;
            let tierRank = 0;
            let teamRank = 0;
            
            data.data.forEach((record, index) => {
                // Check for new tier
                if (currentTier !== record.tier) {
                    // Add tier total for previous tier
                    if (currentTier !== null) {
                        addTierTotalRow(tierCount, tierTotal);
                        // Add visual break after tier total
                        addTierBreakRow();
                    }
                    
                    currentTier = record.tier;
                    currentTeam = null;
                    tierCount = 0;
                    tierTotal = 0;
                    tierRank = 0; // Reset tier rank
                    
                    // Add tier header row
                    const tierRow = document.createElement('tr');
                    tierRow.className = 'tier-header';
                    tierRow.innerHTML = `<td colspan="6">Tier #${currentTier}</td>`;
                    salesTableBody.appendChild(tierRow);
                }
                
                // Check for team
                if (record.team && record.team !== 'noteam') {
                    // Check for new team
                    if (currentTeam !== record.team) {
                        // Add team total for previous team
                        if (currentTeam !== null && currentTeam !== 'individuals') {
                            addTeamTotalRow(teamCount, teamTotal);
                        }
                        
                        currentTeam = record.team;
                        teamCount = 0;
                        teamTotal = 0;
                        teamRank = 0; // Reset team rank
                        
                        // Add team header row
                        const teamRow = document.createElement('tr');
                        teamRow.className = 'team-header';
                        teamRow.innerHTML = `<td colspan="6">Team ${currentTeam}</td>`;
                        salesTableBody.appendChild(teamRow);
                    }
                } else {
                    // Individual sale
                    if (currentTeam !== 'individuals') {
                        // Add team total for previous team
                        if (currentTeam !== null) {
                            addTeamTotalRow(teamCount, teamTotal);
                        }
                        currentTeam = 'individuals';
                        teamCount = 0;
                        teamTotal = 0;
                        teamRank = 0; // Reset rank for individuals section
                    }
                }
                
                // Increment appropriate rank counter
                if (currentTeam && currentTeam !== 'individuals') {
                    teamRank++;
                } else {
                    tierRank++;
                }
                
                // Add data row with appropriate rank
                const displayRank = (currentTeam && currentTeam !== 'individuals') ? teamRank : tierRank;
                const row = document.createElement('tr');
                const agentAverage = record.count > 0 ? record.total / record.count : 0;
                const typeAverage = averagesByType[record.salesmanType] || 0;
                
                // Determine arrow indicator
                let avgIndicator = '';
                if (typeAverage > 0) {
                    if (agentAverage > typeAverage) {
                        avgIndicator = '<span class="avg-arrow up">▲</span>';
                    } else if (agentAverage < typeAverage) {
                        avgIndicator = '<span class="avg-arrow down">▼</span>';
                    } else {
                        avgIndicator = '<span class="avg-arrow equal">◆</span>';
                    }
                } else {
                    // Use invisible diamond for spacing
                    avgIndicator = '<span class="avg-arrow invisible">◆</span>';
                }
                
                row.innerHTML = `
                    <td>#${displayRank}</td>
                    <td>${record.empId}</td>
                    <td>${record.name}</td>
                    <td>${record.count}</td>
                    <td><div class="avg-indicator"><div class="avg-value">$${agentAverage.toFixed(2)}</div><div class="avg-arrow-cell">${avgIndicator}</div></div></td>
                    <td>$${formatCurrency(record.total)}</td>
                `;
                salesTableBody.appendChild(row);
                
                // Update totals
                tierCount += record.count;
                tierTotal += record.total;
                if (currentTeam !== 'individuals') {
                    teamCount += record.count;
                    teamTotal += record.total;
                }
                
                // Check if this is the last record
                if (index === data.data.length - 1) {
                    // Add final team total
                    if (currentTeam !== 'individuals' && teamCount > 0) {
                        addTeamTotalRow(teamCount, teamTotal);
                    }
                    // Add final tier total
                    if (tierCount > 0) {
                        addTierTotalRow(tierCount, tierTotal);
                    }
                }
            });
            
            // Add grand total row
            const grandTotalRow = document.createElement('tr');
            grandTotalRow.className = 'grand-total';
            const grandAverage = data.grandTotal.count > 0 ? data.grandTotal.total / data.grandTotal.count : 0;
            grandTotalRow.innerHTML = `
                <td></td>
                <td></td>
                <td style="text-align: right;"><strong>Grand Total</strong></td>
                <td style="text-align: right;"><strong>${data.grandTotal.count}</strong></td>
                <td style="text-align: right;"><strong>$${grandAverage.toFixed(2)}</strong></td>
                <td style="text-align: right;"><strong>$${formatCurrency(data.grandTotal.total)}</strong></td>
            `;
            salesTableBody.appendChild(grandTotalRow);
        } else {
            const noDataRow = document.createElement('tr');
            noDataRow.innerHTML = '<td colspan="6" class="text-center">No sales data available for the selected week.</td>';
            salesTableBody.appendChild(noDataRow);
        }
    }
    
    // Update summary cards
    updateWeeklySummaryCards(data);
}

function updateWeeklySummaryCards(data) {
    const totalSalesElement = document.getElementById('totalSales');
    const totalCountElement = document.getElementById('totalCount');
    const activeAgentsElement = document.getElementById('activeAgents');
    const avgSaleElement = document.getElementById('avgSale');
    
    // Calculate totals and display with business/residential breakdown
    if (data.businessTotal && data.residentialTotal) {
        // Total Sales - show both business and residential
        if (totalSalesElement) {
            const totalRevenue = data.businessTotal.total + data.residentialTotal.total;
            totalSalesElement.innerHTML = `$${formatCurrency(totalRevenue)}<br>
                <small>
                    B: $${formatCurrency(data.businessTotal.total)} | R: $${formatCurrency(data.residentialTotal.total)}
                </small>`;
        }
        
        // Total Count - show both business and residential
        if (totalCountElement) {
            const totalCount = data.businessTotal.count + data.residentialTotal.count;
            totalCountElement.innerHTML = `${totalCount}<br>
                <small>
                    B: ${data.businessTotal.count} | R: ${data.residentialTotal.count}
                </small>`;
        }
        
        // Active Agents - count unique agents by type
        if (activeAgentsElement && data.data) {
            const uniqueAgents = new Set(data.data.map(d => d.empId)).size;
            const businessAgents = data.data.filter(d => d.salesmanType === 'B').length;
            const residentialAgents = data.data.filter(d => d.salesmanType === 'R').length;
            activeAgentsElement.innerHTML = `${uniqueAgents}<br>
                <small>
                    B: ${businessAgents} | R: ${residentialAgents}
                </small>`;
        }
        
        // Average Sale - calculate for both
        if (avgSaleElement) {
            const avgBusiness = data.businessTotal.count > 0 ? 
                data.businessTotal.total / data.businessTotal.count : 0;
            const avgResidential = data.residentialTotal.count > 0 ? 
                data.residentialTotal.total / data.residentialTotal.count : 0;
            const avgTotal = (data.businessTotal.count + data.residentialTotal.count) > 0 ?
                (data.businessTotal.total + data.residentialTotal.total) / 
                (data.businessTotal.count + data.residentialTotal.count) : 0;
            
            avgSaleElement.innerHTML = `$${avgTotal.toFixed(2)}<br>
                <small>
                    B: $${avgBusiness.toFixed(2)} | R: $${avgResidential.toFixed(2)}
                </small>`;
        }
    }
}

function addTierTotalRow(count, total) {
    const salesTableBody = document.getElementById('salesTableBody');
    const tierTotalRow = document.createElement('tr');
    tierTotalRow.className = 'tier-total';
    const average = count > 0 ? total / count : 0;
    tierTotalRow.innerHTML = `
        <td></td>
        <td></td>
        <td style="text-align: right;"><strong>Tier Total</strong></td>
        <td style="text-align: right;"><strong>${count}</strong></td>
        <td style="text-align: right;"><strong>$${average.toFixed(2)}</strong></td>
        <td style="text-align: right;"><strong>$${formatCurrency(total)}</strong></td>
    `;
    salesTableBody.appendChild(tierTotalRow);
}

function addTeamTotalRow(count, total) {
    const salesTableBody = document.getElementById('salesTableBody');
    const teamTotalRow = document.createElement('tr');
    teamTotalRow.className = 'team-total';
    const average = count > 0 ? total / count : 0;
    teamTotalRow.innerHTML = `
        <td></td>
        <td></td>
        <td style="text-align: right;"><strong>Team Total</strong></td>
        <td style="text-align: right;"><strong>${count}</strong></td>
        <td style="text-align: right;"><strong>$${average.toFixed(2)}</strong></td>
        <td style="text-align: right;"><strong>$${formatCurrency(total)}</strong></td>
    `;
    salesTableBody.appendChild(teamTotalRow);
}

function addTierBreakRow() {
    const salesTableBody = document.getElementById('salesTableBody');
    const breakRow = document.createElement('tr');
    breakRow.className = 'tier-break';
    breakRow.innerHTML = '<td colspan="6" style="height: 20px; background-color: #f5f5f5;"></td>';
    salesTableBody.appendChild(breakRow);
}

function refreshReport() {
    location.reload();
}

function calculateAveragesByType(data) {
    const averages = {};
    
    // Group sales by salesman type
    const salesByType = {};
    
    if (data.data && data.data.length > 0) {
        data.data.forEach(record => {
            const type = record.salesmanType || 'Unknown';
            if (!salesByType[type]) {
                salesByType[type] = { total: 0, count: 0 };
            }
            salesByType[type].total += record.total;
            salesByType[type].count += record.count;
        });
        
        // Calculate averages for each type
        Object.keys(salesByType).forEach(type => {
            if (salesByType[type].count > 0) {
                averages[type] = salesByType[type].total / salesByType[type].count;
            } else {
                averages[type] = 0;
            }
        });
    }
    
    return averages;
}