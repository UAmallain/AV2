// Universal Sales Report JavaScript - Handles all report types and zones
document.addEventListener('DOMContentLoaded', function() {
    initializeSalesReport();
    loadSalesReport();
});

function getReportParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const reportType = urlParams.get('type') || 'daily'; // daily or weekly
    const zone = urlParams.get('zone') || 'A';
    return { reportType, zone };
}

function initializeSalesReport() {
    // Set current date
    const reportDateElement = document.getElementById('reportDate');
    if (reportDateElement) {
        reportDateElement.textContent = new Date().toLocaleDateString();
    }
}

async function loadSalesReport() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const salesTableBody = document.getElementById('salesTableBody');
    const { reportType, zone } = getReportParameters();
    
    // Show loading state
    if (loadingIndicator) loadingIndicator.style.display = 'flex';
    if (salesTableBody) salesTableBody.innerHTML = '';
    
    try {
        // Determine the correct endpoint based on report type
        let endpoint;
        if (window.buildApiUrl) {
            // Use buildApiUrl for proper handling
            const params = { zone, period: reportType };
            endpoint = window.buildApiUrl('teamsales/sales', params);
        } else {
            // Fallback to old method
            if (reportType === 'weekly') {
                endpoint = `${API_BASE_URL}/teamsales/sales?zone=${zone}&period=weekly`;
            } else {
                endpoint = `${API_BASE_URL}/teamsales/sales?zone=${zone}&period=daily`;
            }
        }
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        console.log('Raw response:', text);
        
        let data;
        
        // Check if response is JSON or HTML
        if (text.trim().startsWith('{') || text.trim().startsWith('[')) {
            // It's JSON
            try {
                data = JSON.parse(text);
            } catch (parseError) {
                console.error('JSON parse error:', parseError);
                console.error('Response text:', text);
                throw new Error('Invalid JSON response');
            }
        } else if (text.includes('<HTML>') || text.includes('<html>')) {
            // It's HTML - parse it
            data = parseWeeklyHTMLReport(text);
        } else {
            throw new Error('Unknown response format');
        }
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        console.log('Parsed data:', data);
        displaySalesData(data);
        
    } catch (error) {
        console.error('Error loading sales report:', error);
        
        // Show error message in loading indicator
        if (loadingIndicator) {
            loadingIndicator.innerHTML = `
                <p style="color: #ff6b6b;">Unable to load live data: ${error.message}</p>
                <button class="btn btn-primary" onclick="loadSampleData()">Load Sample Data</button>
            `;
        }
    }
}

function displaySalesData(data) {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const salesTableBody = document.getElementById('salesTableBody');
    const reportHeader = document.querySelector('.report-header h2');
    const reportDateElement = document.getElementById('reportDate');
    const { reportType, zone } = getReportParameters();
    
    // Hide loading indicator
    if (loadingIndicator) loadingIndicator.style.display = 'none';
    
    // Update header and date
    if (reportHeader) {
        const zoneNames = {
            'A': 'All Zones',
            'M': 'Atlantic',
            'O': 'Ontario',
            'W': 'Western'
        };
        const zoneName = zoneNames[zone] || zone;
        const reportTypeCapitalized = reportType.charAt(0).toUpperCase() + reportType.slice(1);
        reportHeader.textContent = `${reportTypeCapitalized} Sales Report - ${zoneName}`;
    }
    if (reportDateElement) {
        reportDateElement.textContent = data.date || new Date().toLocaleDateString();
    }
    
    // Clear table body
    if (salesTableBody) {
        salesTableBody.innerHTML = '';
        
        // Display data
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
                    tierRow.innerHTML = `<td colspan="5">Tier #${currentTier}</td>`;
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
                        teamRow.innerHTML = `<td colspan="5">Team ${currentTeam}</td>`;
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
                row.innerHTML = `
                    <td>#${displayRank}</td>
                    <td>${record.empId}</td>
                    <td>${record.name}</td>
                    <td>${record.count}</td>
                    <td>$${record.total.toLocaleString()}</td>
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
            grandTotalRow.innerHTML = `
                <td></td>
                <td></td>
                <td class="text-right"><strong>Grand Total</strong></td>
                <td class="text-right"><strong>${data.grandTotal.count}</strong></td>
                <td class="text-right"><strong>$${data.grandTotal.total.toLocaleString()}</strong></td>
            `;
            salesTableBody.appendChild(grandTotalRow);
        } else {
            const noDataRow = document.createElement('tr');
            noDataRow.innerHTML = '<td colspan="5" class="text-center">No sales data available for the selected period.</td>';
            salesTableBody.appendChild(noDataRow);
        }
    }
    
    // Update summary cards
    updateSummaryCards(data);
}

function addTierTotalRow(count, total) {
    const salesTableBody = document.getElementById('salesTableBody');
    const tierTotalRow = document.createElement('tr');
    tierTotalRow.className = 'tier-total';
    tierTotalRow.innerHTML = `
        <td></td>
        <td></td>
        <td class="text-right"><strong>Tier Total</strong></td>
        <td class="text-right"><strong>${count}</strong></td>
        <td class="text-right"><strong>$${total.toLocaleString()}</strong></td>
    `;
    salesTableBody.appendChild(tierTotalRow);
}

function addTierBreakRow() {
    const salesTableBody = document.getElementById('salesTableBody');
    const breakRow = document.createElement('tr');
    breakRow.className = 'tier-break';
    breakRow.innerHTML = '<td colspan="5"></td>';
    salesTableBody.appendChild(breakRow);
}

function addTeamTotalRow(count, total) {
    const salesTableBody = document.getElementById('salesTableBody');
    const teamTotalRow = document.createElement('tr');
    teamTotalRow.className = 'team-total';
    teamTotalRow.innerHTML = `
        <td></td>
        <td></td>
        <td class="text-right"><strong>Team Total</strong></td>
        <td class="text-right"><strong>${count}</strong></td>
        <td class="text-right"><strong>$${total.toLocaleString()}</strong></td>
    `;
    salesTableBody.appendChild(teamTotalRow);
}

function updateSummaryCards(data) {
    // Keep the original labels but update values to show business/residential split
    const totalSalesElement = document.getElementById('totalSales');
    const totalCountElement = document.getElementById('totalCount');
    const activeAgentsElement = document.getElementById('activeAgents');
    const avgSaleElement = document.getElementById('avgSale');
    
    // Calculate totals and display with business/residential breakdown
    if (data.businessTotal && data.residentialTotal) {
        // Total Sales - show both business and residential
        if (totalSalesElement) {
            const totalRevenue = data.businessTotal.total + data.residentialTotal.total;
            totalSalesElement.innerHTML = `$${totalRevenue.toLocaleString()}<br>
                <small style="font-size: 0.7em; color: #666;">
                    B: $${data.businessTotal.total.toLocaleString()} | R: $${data.residentialTotal.total.toLocaleString()}
                </small>`;
        }
        
        // Total Count - show both business and residential
        if (totalCountElement) {
            const totalCount = data.businessTotal.count + data.residentialTotal.count;
            totalCountElement.innerHTML = `${totalCount}<br>
                <small style="font-size: 0.7em; color: #666;">
                    B: ${data.businessTotal.count} | R: ${data.residentialTotal.count}
                </small>`;
        }
        
        // Active Agents - count unique agents
        if (activeAgentsElement && data.data) {
            const uniqueAgents = new Set(data.data.map(d => d.empId)).size;
            const businessAgents = data.data.filter(d => d.salesmanType === 'B').length;
            const residentialAgents = data.data.filter(d => d.salesmanType === 'R').length;
            activeAgentsElement.innerHTML = `${uniqueAgents}<br>
                <small style="font-size: 0.7em; color: #666;">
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
                <small style="font-size: 0.7em; color: #666;">
                    B: $${avgBusiness.toFixed(2)} | R: $${avgResidential.toFixed(2)}
                </small>`;
        }
    } else {
        // Fallback to original display if no business/residential data
        if (totalSalesElement && data.grandTotal) {
            totalSalesElement.textContent = `$${data.grandTotal.total.toLocaleString()}`;
        }
        if (totalCountElement && data.grandTotal) {
            totalCountElement.textContent = data.grandTotal.count.toLocaleString();
        }
        if (activeAgentsElement && data.data) {
            activeAgentsElement.textContent = data.data.length;
        }
        if (avgSaleElement && data.grandTotal && data.grandTotal.count > 0) {
            const avgSale = data.grandTotal.total / data.grandTotal.count;
            avgSaleElement.textContent = `$${avgSale.toFixed(2)}`;
        }
    }
}

function loadSampleData() {
    const { reportType, zone } = getReportParameters();
    const sampleData = {
        zone: zone,
        date: new Date().toLocaleDateString(),
        businessTotal: { count: 25, total: 12500 },
        residentialTotal: { count: 31, total: 7100 },
        data: [
            { rank: 1, tier: 1, empId: "562", name: "Jean Richard", team: "Alpha", salesmanType: "B", count: 15, total: 5250 },
            { rank: 2, tier: 1, empId: "103", name: "Bob Johnson", team: "Alpha", salesmanType: "R", count: 12, total: 4200 },
            { rank: 3, tier: 1, empId: "105", name: "Jane Smith", team: "noteam", salesmanType: "B", count: 10, total: 3500 },
            { rank: 4, tier: 2, empId: "201", name: "Alice Brown", team: "Beta", salesmanType: "R", count: 8, total: 2800 },
            { rank: 5, tier: 2, empId: "202", name: "Charlie Davis", team: "Beta", salesmanType: "B", count: 6, total: 2100 },
            { rank: 6, tier: 2, empId: "203", name: "David Wilson", team: "noteam", salesmanType: "R", count: 5, total: 1750 }
        ],
        grandTotal: { count: 56, total: 19600 }
    };
    
    displaySalesData(sampleData);
}

// Parse HTML weekly report into JSON format
function parseWeeklyHTMLReport(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    // Get zone from the title
    const titleCell = doc.querySelector('TD[colspan="6"] FONT[color="yellow"]');
    const zone = titleCell ? titleCell.textContent.trim() : 'Unknown';
    
    // Get date range
    const dateCell = doc.querySelectorAll('TD[colspan="6"] FONT[color="yellow"]')[1];
    const dateText = dateCell ? dateCell.textContent : '';
    const dateMatch = dateText.match(/between ([\d\/]+) and ([\d\/]+)/);
    const endDate = dateMatch ? dateMatch[2] : new Date().toLocaleDateString();
    
    const data = {
        zone: zone,
        date: endDate,
        data: [],
        grandTotal: { count: 0, total: 0 },
        businessTotal: { count: 0, total: 0 },
        residentialTotal: { count: 0, total: 0 }
    };
    
    // Parse all rows
    const rows = doc.querySelectorAll('TR');
    let currentTier = null;
    let currentTeam = null;
    
    rows.forEach(row => {
        const cells = row.querySelectorAll('TD');
        
        // Check for tier header
        if (cells.length === 1 && cells[0].getAttribute('colspan') === '6' && 
            cells[0].textContent.includes('Tier #')) {
            const tierMatch = cells[0].textContent.match(/Tier #(\d+)/);
            if (tierMatch) {
                currentTier = tierMatch[1];
                currentTeam = null;
            }
        }
        
        // Check for team header
        else if (cells.length === 1 && cells[0].getAttribute('colspan') === '6' && 
                 cells[0].textContent.includes('Team ')) {
            currentTeam = cells[0].textContent.replace('Team ', '').trim();
        }
        
        // Check for data row (has 5 cells and starts with #)
        else if (cells.length === 5 && cells[0].textContent.includes('#')) {
            const rankText = cells[0].textContent.trim();
            const rank = parseInt(rankText.replace('#', ''));
            const empId = cells[1].textContent.trim();
            const name = cells[2].textContent.trim();
            const count = parseInt(cells[3].textContent.trim());
            const totalText = cells[4].textContent.trim().replace('$', '').replace(',', '');
            const total = parseFloat(totalText);
            
            if (!isNaN(rank) && empId && name && !isNaN(count) && !isNaN(total)) {
                // Determine salesman type based on patterns (this is a guess)
                let salesmanType = 'R'; // Default to residential
                if (name.toLowerCase().includes('business') || empId.length > 3) {
                    salesmanType = 'B';
                }
                
                const record = {
                    rank: rank,
                    tier: currentTier || '1',
                    empId: empId,
                    name: name,
                    team: currentTeam || 'noteam',
                    salesmanType: salesmanType,
                    count: count,
                    total: total
                };
                
                data.data.push(record);
                
                // Update totals
                data.grandTotal.count += count;
                data.grandTotal.total += total;
                
                if (salesmanType === 'B') {
                    data.businessTotal.count += count;
                    data.businessTotal.total += total;
                } else {
                    data.residentialTotal.count += count;
                    data.residentialTotal.total += total;
                }
            }
        }
        
        // Check for grand total row
        else if (cells.length >= 5 && cells[0].textContent.includes('Grand Total')) {
            const countText = cells[cells.length - 2].textContent.trim();
            const totalText = cells[cells.length - 1].textContent.trim().replace('$', '').replace(',', '');
            const count = parseInt(countText);
            const total = parseFloat(totalText);
            
            if (!isNaN(count) && !isNaN(total)) {
                data.grandTotal.count = count;
                data.grandTotal.total = total;
            }
        }
    });
    
    return data;
}

// Make refreshReport available globally
window.refreshReport = loadSalesReport;