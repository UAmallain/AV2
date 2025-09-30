// Daily Sales Report JavaScript
let refreshInterval;

document.addEventListener('DOMContentLoaded', function() {
    initializeDailySalesReport();
    loadDailySalesReport();
    
    // Set up auto-refresh every minute (60000 ms)
    refreshInterval = setInterval(() => {
        console.log('Auto-refreshing daily sales report...');
        loadDailySalesReport();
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
    const usedate = urlParams.get('usedate') || null;
    return { zone, usedate };
}

function initializeDailySalesReport() {
    // Load mega menu
    if (typeof loadMegaMenu === 'function') {
        loadMegaMenu();
    }
    
    // Set current date
    const reportDateElement = document.getElementById('reportDate');
    if (reportDateElement) {
        const { usedate } = getReportParameters();
        reportDateElement.textContent = usedate || new Date().toLocaleDateString();
    }
}

async function loadDailySalesReport() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const salesTableBody = document.getElementById('salesTableBody');
    const { zone, usedate } = getReportParameters();
    
    // Show loading state
    if (loadingIndicator) loadingIndicator.style.display = 'flex';
    if (salesTableBody) salesTableBody.innerHTML = '';
    
    try {
        // Build endpoint URL - using C# API with buildApiUrl if available
        let endpoint;
        if (window.buildApiUrl) {
            const params = { zone, period: 'daily' };
            if (usedate) {
                params.date = usedate;
            }
            endpoint = window.buildApiUrl('teamsales/sales', params);
        } else {
            // Fallback to old method
            endpoint = `${API_BASE_URL}/teamsales/sales?zone=${zone}&period=daily`;
            if (usedate) {
                endpoint += `&date=${encodeURIComponent(usedate)}`;
            }
        }
        
        console.log('Fetching daily sales from:', endpoint);
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        const data = JSON.parse(text);
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        console.log('Daily sales data received:', data);
        displayDailySalesData(data);
        
    } catch (error) {
        console.error('Error loading daily sales report:', error);
        
        // Show error message
        if (loadingIndicator) {
            loadingIndicator.innerHTML = `
                <p style="color: #ff6b6b;">Unable to load daily sales data: ${error.message}</p>
                <button class="btn btn-primary" onclick="loadDailySalesReport()">Retry</button>
            `;
        }
    }
}

function displayDailySalesData(data) {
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
        reportHeader.textContent = `Daily Sales Report - ${zoneName}`;
    }
    
    // Update date
    if (reportDateElement && data.date) {
        reportDateElement.textContent = data.date;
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
                <td colspan="3" style="text-align: right;"><strong>Grand Total</strong></td>
                <td><strong>${data.grandTotal.count}</strong></td>
                <td style="text-align: right;"><strong>$${grandAverage.toFixed(2)}</strong></td>
                <td style="text-align: right;"><strong>$${formatCurrency(data.grandTotal.total)}</strong></td>
            `;
            salesTableBody.appendChild(grandTotalRow);
        } else {
            const noDataRow = document.createElement('tr');
            noDataRow.innerHTML = '<td colspan="6" class="text-center">No sales data available for the selected date.</td>';
            salesTableBody.appendChild(noDataRow);
        }
    }
    
    // Update summary cards
    updateDailySummaryCards(data);
}

function updateDailySummaryCards(data) {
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
        <td colspan="3" style="text-align: right;"><strong>Tier Total</strong></td>
        <td><strong>${count}</strong></td>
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
        <td colspan="3" style="text-align: right;"><strong>Team Total</strong></td>
        <td><strong>${count}</strong></td>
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