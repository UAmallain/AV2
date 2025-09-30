// Credit Card Report JavaScript
let refreshInterval;

document.addEventListener('DOMContentLoaded', function() {
    initializeCCReport();
    loadCCReport();
    
    // Set up auto-refresh every 2 minutes (120000 ms)
    refreshInterval = setInterval(() => {
        console.log('Auto-refreshing CC report...');
        loadCCReport();
    }, 120000);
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
    const reportType = urlParams.get('type') || 'daily'; // daily or weekly
    
    // Get date parameter or use today's date in local timezone
    let useDate = urlParams.get('date');
    if (!useDate) {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        useDate = `${year}-${month}-${day}`;
    }
    
    return { reportType, useDate };
}

function initializeCCReport() {
    // Set current date
    const reportDateElement = document.getElementById('reportDate');
    const { reportType, useDate } = getReportParameters();
    
    if (reportDateElement) {
        if (reportType === 'weekly') {
            // Parse date ensuring local timezone interpretation
            const [year, month, day] = useDate.split('-').map(num => parseInt(num));
            const dateToUse = new Date(year, month - 1, day); // month is 0-based in JS
            
            console.log('Weekly report - useDate:', useDate, 'parsed date:', dateToUse, 'day of week:', dateToUse.getDay());
            const { startDate, endDate } = getWeekRange(dateToUse);
            console.log('Week range:', formatDate(startDate), 'to', formatDate(endDate));
            reportDateElement.textContent = `${formatDate(startDate)} - ${formatDate(endDate)}`;
        } else {
            const [year, month, day] = useDate.split('-').map(num => parseInt(num));
            const dateToUse = new Date(year, month - 1, day);
            reportDateElement.textContent = formatDate(dateToUse);
        }
    }
}

function getWeekRange(date) {
    const dayOfWeek = date.getDay();
    const startDate = new Date(date);
    const endDate = new Date(date);
    
    // For weekly reports, we want the current week (Monday to Sunday)
    // If today is Sunday (0), we want last Monday to today
    // If today is Monday (1), we want today to next Sunday
    // If today is any other day, we want this Monday to this Sunday
    
    if (dayOfWeek === 0) {
        // Sunday - go back 6 days to Monday
        startDate.setDate(date.getDate() - 6);
        endDate.setDate(date.getDate());
    } else if (dayOfWeek === 1) {
        // Monday - start today, end in 6 days
        startDate.setDate(date.getDate());
        endDate.setDate(date.getDate() + 6);
    } else {
        // Tuesday through Saturday - go back to Monday, forward to Sunday
        const daysToMonday = dayOfWeek - 1;
        startDate.setDate(date.getDate() - daysToMonday);
        endDate.setDate(startDate.getDate() + 6);
    }
    
    return { startDate, endDate };
}

function formatDate(date) {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

async function loadCCReport() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const salesTableBody = document.getElementById('salesTableBody');
    const { reportType, useDate } = getReportParameters();
    
    // Show loading state
    if (loadingIndicator) loadingIndicator.style.display = 'flex';
    if (salesTableBody) salesTableBody.innerHTML = '';
    
    try {
        // Determine the endpoint based on report type
        let endpoint;
        if (window.buildApiUrl) {
            // Use buildApiUrl for proper handling
            if (reportType === 'weekly') {
                endpoint = window.buildApiUrl('creditcardsales/weekly', { date: useDate });
            } else {
                endpoint = window.buildApiUrl('creditcardsales/daily', { date: useDate });
            }
        } else {
            // Fallback to old method
            if (reportType === 'weekly') {
                endpoint = `${API_BASE_URL}/creditcardsales/weekly?date=${useDate}`;
            } else {
                endpoint = `${API_BASE_URL}/creditcardsales/daily?date=${useDate}`;
            }
        }
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Display the data directly from JSON
        displayCCData(data);
        
    } catch (error) {
        console.error('Error loading CC report:', error);
        
        // Show error message in loading indicator
        if (loadingIndicator) {
            loadingIndicator.innerHTML = `
                <p style="color: #ff6b6b;">Unable to load credit card data: ${error.message}</p>
                <button class="btn btn-primary" onclick="loadSampleCCData()">Load Sample Data</button>
            `;
        }
    }
}

function parseCCHTMLReport(html, reportType) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    // Get date from the title - looking for the first row with colspan=8
    const titleCells = doc.querySelectorAll('TD[colspan="8"]');
    let dateText = '';
    
    for (let cell of titleCells) {
        const text = cell.textContent;
        if (text.includes('Credit Card Sales')) {
            // Handle both formats: "Credit Card Sales For [date]" and "Credit Card Sales between [start] and [end]"
            if (text.includes('between')) {
                // Weekly format: extract date range
                const match = text.match(/between\s+([^and]+)\s+and\s+(.+)/);
                if (match) {
                    dateText = `${match[1].trim()} - ${match[2].trim()}`;
                }
            } else if (text.includes('For')) {
                // Daily format
                dateText = text.replace('Credit Card Sales For ', '').trim();
            }
            break;
        }
    }
    
    const data = {
        reportType: reportType,
        date: dateText,
        data: [],
        grandTotal: { count: 0, total: 0 },
        businessTotal: { count: 0, total: 0 },
        residentialTotal: { count: 0, total: 0 },
        totalSalesCount: 0,  // Total sales for CC percentage calculation
        businessSalesCount: 0,
        residentialSalesCount: 0
    };
    
    // Parse all rows
    const rows = doc.querySelectorAll('TR');
    let currentTier = '1';  // Default to tier 1
    let currentTeam = null;
    
    rows.forEach(row => {
        const cells = row.querySelectorAll('TD');
        
        // Check for tier header - it has colspan=8 and includes "Tier #"
        if (cells.length === 1 && cells[0].getAttribute('colspan') === '8') {
            const text = cells[0].textContent;
            if (text.includes('Tier #')) {
                const tierMatch = text.match(/Tier #(\d+)/);
                if (tierMatch) {
                    currentTier = tierMatch[1];
                    currentTeam = null;
                    console.log('Found tier header:', currentTier);
                }
            }
            // Check for team header
            else if (text.includes('Team ') && !text.includes('Total') && !text.includes('Credit Card Sales')) {
                currentTeam = text.replace('Team ', '').trim();
                console.log('Found team header:', currentTeam);
            }
        }
        
        // Skip employee total rows - they have bgcolor=#E0E0E0
        else if (row.getAttribute('bgcolor') === '#E0E0E0') {
            // Skip these rows as we'll calculate totals ourselves
        }
        
        // Check for data row - has 8 cells and first cell contains "#"
        else if (cells.length === 8 && cells[0].textContent.includes('#')) {
            const rankText = cells[0].textContent.trim();
            const rank = parseInt(rankText.replace('#', ''));
            const empId = cells[1].textContent.trim();
            const name = cells[2].textContent.trim();
            const ctype = cells[3].textContent.trim();
            const count = parseInt(cells[4].textContent.trim());
            const percentText = cells[5].textContent.trim().replace('%', '');
            const ccPercent = parseFloat(percentText);
            const avgText = cells[6].textContent.trim().replace('$', '').replace(/,/g, '');
            const avgSale = parseFloat(avgText);
            const totalText = cells[7].textContent.trim().replace('$', '').replace(/,/g, '');
            const total = parseFloat(totalText);
            
            // Calculate ttlcnt from percentage if available
            let ttlcnt = null;
            if (ccPercent !== null && ccPercent > 0 && count > 0) {
                ttlcnt = Math.round(count * 100 / ccPercent);
            }
            
            if (!isNaN(rank) && empId && name && !isNaN(count) && !isNaN(total)) {
                const record = {
                    rank: rank,
                    tier: currentTier,
                    empId: empId,
                    name: name,
                    team: currentTeam || 'noteam',
                    ctype: ctype,
                    count: count,
                    total: total,
                    ccPercent: ccPercent,
                    ttlcnt: ttlcnt
                };
                
                console.log('Adding record:', record.name, 'tier:', record.tier, 'team:', record.team);
                data.data.push(record);
                
                // Update totals
                data.grandTotal.count += count;
                data.grandTotal.total += total;
                
                // Update bus/res totals if we have ctype
                if (ctype === 'B') {
                    data.businessTotal.count += count;
                    data.businessTotal.total += total;
                    if (ttlcnt) data.businessSalesCount += ttlcnt;
                } else if (ctype === 'R') {
                    data.residentialTotal.count += count;
                    data.residentialTotal.total += total;
                    if (ttlcnt) data.residentialSalesCount += ttlcnt;
                }
                
                // Update total sales count
                if (ttlcnt) data.totalSalesCount += ttlcnt;
            }
        }
        
        // Check for grand total row (look for gray background)
        else if (row.getAttribute('bgcolor') === 'gray' && cells.length >= 2 && 
                 cells[0].textContent.includes('Grand Total')) {
            const countText = cells[cells.length - 2].textContent.trim();
            const totalText = cells[cells.length - 1].textContent.trim().replace('$', '').replace(/,/g, '');
            const count = parseInt(countText);
            const total = parseFloat(totalText);
            
            if (!isNaN(count) && !isNaN(total)) {
                data.grandTotal.count = count;
                data.grandTotal.total = total;
            }
        }
    });
    
    // Don't sort - use the order provided by the API
    // The API already handles the sorting as needed
    
    console.log('Parsed data summary:');
    console.log('Total records:', data.data.length);
    console.log('Tiers found:', [...new Set(data.data.map(d => d.tier))]);
    console.log('Teams found:', [...new Set(data.data.map(d => d.team))]);
    
    return data;
}

function displayCCDataFromJSON(data, salesTableBody) {
    // Check if there's no data
    if (!data.tiers || data.tiers.length === 0 || 
        (data.tiers.every(tier => 
            (!tier.teams || tier.teams.length === 0 || tier.teams.every(team => !team.members || team.members.length === 0)) &&
            (!tier.individuals || tier.individuals.length === 0)
        ))) {
        const noDataRow = document.createElement('tr');
        noDataRow.innerHTML = '<td colspan="8" class="text-center">No credit card sales to report for the selected period.</td>';
        salesTableBody.appendChild(noDataRow);
        
        // Update summary cards with zeros
        updateSummaryCardsWithSplit(data, 0, 0, 0, 0);
        return;
    }
    
    let grandTotalCount = 0;
    let grandTotalAmount = 0;
    let totalCCPercentage = 0;
    let totalAgents = 0;
    
    // Calculate overall and type-specific averages for comparison
    let overallTotalCount = 0;
    let overallTotalAmount = 0;
    let overallAgentCount = 0;
    let overallCCPercentageSum = 0;
    
    // Business averages
    let businessTotalCount = 0;
    let businessTotalAmount = 0;
    let businessAgentCount = 0;
    let businessCCPercentageSum = 0;
    
    // Residential averages
    let residentialTotalCount = 0;
    let residentialTotalAmount = 0;
    let residentialAgentCount = 0;
    let residentialCCPercentageSum = 0;
    
    // First pass to calculate overall and type-specific averages
    data.tiers.forEach(tier => {
        tier.teams.forEach(team => {
            team.members.forEach(member => {
                overallTotalCount += member.summary.totalCount;
                overallTotalAmount += member.summary.totalAmount;
                overallCCPercentageSum += member.summary.ccPercentage;
                overallAgentCount++;
                
                // Calculate type-specific averages
                const businessSale = member.sales.find(s => s.type === 'B');
                const residentialSale = member.sales.find(s => s.type === 'R');
                
                if (businessSale && businessSale.count > 0) {
                    businessTotalCount += businessSale.count;
                    businessTotalAmount += businessSale.total;
                    businessCCPercentageSum += businessSale.percentage;
                    businessAgentCount++;
                }
                
                if (residentialSale && residentialSale.count > 0) {
                    residentialTotalCount += residentialSale.count;
                    residentialTotalAmount += residentialSale.total;
                    residentialCCPercentageSum += residentialSale.percentage;
                    residentialAgentCount++;
                }
            });
        });
        if (tier.individuals) {
            tier.individuals.forEach(member => {
                overallTotalCount += member.summary.totalCount;
                overallTotalAmount += member.summary.totalAmount;
                overallCCPercentageSum += member.summary.ccPercentage;
                overallAgentCount++;
                
                // Calculate type-specific averages
                const businessSale = member.sales.find(s => s.type === 'B');
                const residentialSale = member.sales.find(s => s.type === 'R');
                
                if (businessSale && businessSale.count > 0) {
                    businessTotalCount += businessSale.count;
                    businessTotalAmount += businessSale.total;
                    businessCCPercentageSum += businessSale.percentage;
                    businessAgentCount++;
                }
                
                if (residentialSale && residentialSale.count > 0) {
                    residentialTotalCount += residentialSale.count;
                    residentialTotalAmount += residentialSale.total;
                    residentialCCPercentageSum += residentialSale.percentage;
                    residentialAgentCount++;
                }
            });
        }
    });
    
    const overallAverage = overallTotalCount > 0 ? overallTotalAmount / overallTotalCount : 0;
    const overallCCPercentage = overallAgentCount > 0 ? overallCCPercentageSum / overallAgentCount : 0;
    
    const businessAverage = businessTotalCount > 0 ? businessTotalAmount / businessTotalCount : 0;
    const businessCCPercentage = businessAgentCount > 0 ? businessCCPercentageSum / businessAgentCount : 0;
    
    const residentialAverage = residentialTotalCount > 0 ? residentialTotalAmount / residentialTotalCount : 0;
    const residentialCCPercentage = residentialAgentCount > 0 ? residentialCCPercentageSum / residentialAgentCount : 0;
    
    // Process each tier in the order provided by the API
    data.tiers.forEach((tier, tierIndex) => {
        // Add tier header - matching sales report style
        const tierRow = document.createElement('tr');
        tierRow.className = 'tier-header';
        tierRow.innerHTML = `<td colspan="8">Tier #${tier.tier}</td>`;
        salesTableBody.appendChild(tierRow);
        
        let tierCount = 0;
        let tierTotal = 0;
        let tierCCPercentageSum = 0;
        let tierAgentCount = 0;
        
        // Process teams within tier
        tier.teams.forEach((team) => {
            // Add team header - matching sales report style
            const teamRow = document.createElement('tr');
            teamRow.className = 'team-header';
            teamRow.innerHTML = `<td colspan="8">Team ${team.teamName}</td>`;
            salesTableBody.appendChild(teamRow);
            
            let teamCount = 0;
            let teamTotal = 0;
            let teamCCPercentageSum = 0;
            let teamAgentCount = 0;
            let teamRank = 0; // Local rank counter for team members
            
            // Add team members
            team.members.forEach((member) => {
                teamRank++; // Increment team rank
                const row = document.createElement('tr');
                row.className = 'team-member';
                
                // Calculate CC totals (combining business and residential)
                const totalCCCount = member.summary.totalCount;
                const totalCCAmount = member.summary.totalAmount;
                const ccAverage = member.summary.average;
                const ccPercentage = member.summary.ccPercentage;
                const ccDollarPercentage = member.summary.ccDollarPercentage || 0;
                
                // Determine which average to compare against based on member's type
                const businessSale = member.sales.find(s => s.type === 'B');
                const residentialSale = member.sales.find(s => s.type === 'R');
                
                let compareAverage = overallAverage;
                let compareCCPercentage = overallCCPercentage;
                
                // If member only sells business, compare to business average
                if (businessSale && !residentialSale) {
                    compareAverage = businessAverage;
                    compareCCPercentage = businessCCPercentage;
                }
                // If member only sells residential, compare to residential average
                else if (residentialSale && !businessSale) {
                    compareAverage = residentialAverage;
                    compareCCPercentage = residentialCCPercentage;
                }
                // If member sells both, use overall average
                
                // Add arrow indicators for comparison
                let percentIndicator = '';
                if (ccPercentage !== compareCCPercentage) {
                    if (ccPercentage > compareCCPercentage) {
                        percentIndicator = '<span class="avg-arrow up">▲</span>';
                    } else {
                        percentIndicator = '<span class="avg-arrow down">▼</span>';
                    }
                }
                
                let avgIndicator = '';
                if (ccAverage !== compareAverage) {
                    if (ccAverage > compareAverage) {
                        avgIndicator = '<span class="avg-arrow up">▲</span>';
                    } else {
                        avgIndicator = '<span class="avg-arrow down">▼</span>';
                    }
                }
                
                row.innerHTML = `
                    <td>#${teamRank}</td>
                    <td>${member.empId}</td>
                    <td>${member.name}</td>
                    <td>${totalCCCount}</td>
                    <td style="text-align: right;">${ccPercentage.toFixed(1)}% ${percentIndicator}</td>
                    <td style="text-align: right;${ccDollarPercentage >= 20 ? ' color: #16a34a;' : ''}">${ccDollarPercentage.toFixed(1)}%</td>
                    <td style="text-align: right;">$${ccAverage.toFixed(2)} ${avgIndicator}</td>
                    <td style="text-align: right;">$${formatCurrency(totalCCAmount)}</td>
                `;
                salesTableBody.appendChild(row);
                
                teamCount += totalCCCount;
                teamTotal += totalCCAmount;
                teamCCPercentageSum += ccPercentage;
                teamAgentCount++;
            });
            
            // Add team total - properly aligned
            const teamTotalRow = document.createElement('tr');
            teamTotalRow.className = 'team-total';
            const teamAverage = teamCount > 0 ? teamTotal / teamCount : 0;
            const teamCCPercentage = teamAgentCount > 0 ? teamCCPercentageSum / teamAgentCount : 0;
            teamTotalRow.innerHTML = `
                <td colspan="3" style="text-align: right;"><strong>Team Total</strong></td>
                <td><strong>${teamCount}</strong></td>
                <td style="text-align: right;"><strong>${teamCCPercentage.toFixed(1)}%</strong></td>
                <td style="text-align: right;"><strong>-</strong></td>
                <td style="text-align: right;"><strong>$${teamAverage.toFixed(2)}</strong></td>
                <td style="text-align: right;"><strong>$${formatCurrency(teamTotal)}</strong></td>
            `;
            salesTableBody.appendChild(teamTotalRow);
            
            tierCount += teamCount;
            tierTotal += teamTotal;
            tierCCPercentageSum += teamCCPercentageSum;
            tierAgentCount += teamAgentCount;
        });
        
        // Process individuals (no team)
        if (tier.individuals && tier.individuals.length > 0) {
            // Check if we need to add "Individual Sales" header
            if (tier.teams.length > 0) {
                const indivHeaderRow = document.createElement('tr');
                indivHeaderRow.className = 'team-header';
                indivHeaderRow.innerHTML = `<td colspan="8">Individual Sales</td>`;
                salesTableBody.appendChild(indivHeaderRow);
            }
            
            let individualRank = 0; // Local rank counter for individuals
            
            tier.individuals.forEach((member) => {
                individualRank++; // Increment individual rank
                const row = document.createElement('tr');
                
                // Calculate CC totals (combining business and residential)
                const totalCCCount = member.summary.totalCount;
                const totalCCAmount = member.summary.totalAmount;
                const ccAverage = member.summary.average;
                const ccPercentage = member.summary.ccPercentage;
                const ccDollarPercentage = member.summary.ccDollarPercentage || 0;
                
                // Determine which average to compare against based on member's type
                const businessSale = member.sales.find(s => s.type === 'B');
                const residentialSale = member.sales.find(s => s.type === 'R');
                
                let compareAverage = overallAverage;
                let compareCCPercentage = overallCCPercentage;
                
                // If member only sells business, compare to business average
                if (businessSale && !residentialSale) {
                    compareAverage = businessAverage;
                    compareCCPercentage = businessCCPercentage;
                }
                // If member only sells residential, compare to residential average
                else if (residentialSale && !businessSale) {
                    compareAverage = residentialAverage;
                    compareCCPercentage = residentialCCPercentage;
                }
                // If member sells both, use overall average
                
                // Add arrow indicators for comparison
                let percentIndicator = '';
                if (ccPercentage !== compareCCPercentage) {
                    if (ccPercentage > compareCCPercentage) {
                        percentIndicator = '<span class="avg-arrow up">▲</span>';
                    } else {
                        percentIndicator = '<span class="avg-arrow down">▼</span>';
                    }
                }
                
                let avgIndicator = '';
                if (ccAverage !== compareAverage) {
                    if (ccAverage > compareAverage) {
                        avgIndicator = '<span class="avg-arrow up">▲</span>';
                    } else {
                        avgIndicator = '<span class="avg-arrow down">▼</span>';
                    }
                }
                
                row.innerHTML = `
                    <td>#${individualRank}</td>
                    <td>${member.empId}</td>
                    <td>${member.name}</td>
                    <td>${totalCCCount}</td>
                    <td style="text-align: right;">${ccPercentage.toFixed(1)}% ${percentIndicator}</td>
                    <td style="text-align: right;${ccDollarPercentage >= 20 ? ' color: #16a34a;' : ''}">${ccDollarPercentage.toFixed(1)}%</td>
                    <td style="text-align: right;">$${ccAverage.toFixed(2)} ${avgIndicator}</td>
                    <td style="text-align: right;">$${formatCurrency(totalCCAmount)}</td>
                `;
                salesTableBody.appendChild(row);
                
                tierCount += totalCCCount;
                tierTotal += totalCCAmount;
                tierCCPercentageSum += ccPercentage;
                tierAgentCount++;
            });
        }
        
        // Add tier total - properly aligned
        const tierTotalRow = document.createElement('tr');
        tierTotalRow.className = 'tier-total';
        const tierAverage = tierCount > 0 ? tierTotal / tierCount : 0;
        const tierCCPercentage = tierAgentCount > 0 ? tierCCPercentageSum / tierAgentCount : 0;
        tierTotalRow.innerHTML = `
            <td colspan="3" style="text-align: right;"><strong>Tier #${tier.tier} Total</strong></td>
            <td><strong>${tierCount}</strong></td>
            <td style="text-align: right;"><strong>${tierCCPercentage.toFixed(1)}%</strong></td>
            <td style="text-align: right;"><strong>-</strong></td>
            <td style="text-align: right;"><strong>$${tierAverage.toFixed(2)}</strong></td>
            <td style="text-align: right;"><strong>$${formatCurrency(tierTotal)}</strong></td>
        `;
        salesTableBody.appendChild(tierTotalRow);
        
        // Add tier break - matching sales report style
        if (tierIndex < data.tiers.length - 1) {
            const breakRow = document.createElement('tr');
            breakRow.className = 'tier-break';
            breakRow.innerHTML = '<td colspan="8" style="height: 20px; background-color: #f5f5f5;"></td>';
            salesTableBody.appendChild(breakRow);
        }
        
        grandTotalCount += tierCount;
        grandTotalAmount += tierTotal;
        totalCCPercentage += tierCCPercentageSum;
        totalAgents += tierAgentCount;
    });
    
    // Add final break before grand total
    const finalBreakRow = document.createElement('tr');
    finalBreakRow.className = 'tier-break';
    finalBreakRow.innerHTML = '<td colspan="8" style="height: 20px; background-color: #f5f5f5;"></td>';
    salesTableBody.appendChild(finalBreakRow);
    
    // Add grand total - properly aligned
    const grandTotalRow = document.createElement('tr');
    grandTotalRow.className = 'grand-total';
    const grandAverage = grandTotalCount > 0 ? grandTotalAmount / grandTotalCount : 0;
    const grandCCPercentage = totalAgents > 0 ? totalCCPercentage / totalAgents : 0;
    grandTotalRow.innerHTML = `
        <td colspan="3" style="text-align: right;"><strong>Grand Total</strong></td>
        <td><strong>${grandTotalCount}</strong></td>
        <td style="text-align: right;"><strong>${grandCCPercentage.toFixed(1)}%</strong></td>
        <td style="text-align: right;"><strong>-</strong></td>
        <td style="text-align: right;"><strong>$${grandAverage.toFixed(2)}</strong></td>
        <td style="text-align: right;"><strong>$${formatCurrency(grandTotalAmount)}</strong></td>
    `;
    salesTableBody.appendChild(grandTotalRow);
    
    // Update summary cards with business/residential split
    updateSummaryCardsWithSplit(data, grandTotalCount, grandTotalAmount, totalAgents, grandCCPercentage);
}

function updateSummaryCardsWithSplit(data, totalCount, totalAmount, totalAgents, avgCCPercentage) {
    console.log('updateSummaryCardsWithSplit called with:', { data, totalCount, totalAmount, totalAgents, avgCCPercentage });
    
    // Calculate business and residential CC totals
    let businessCCCount = 0;
    let businessCCAmount = 0;
    let residentialCCCount = 0;
    let residentialCCAmount = 0;
    let businessAgents = 0;
    let residentialAgents = 0;
    let businessCCPercentageSum = 0;
    let residentialCCPercentageSum = 0;
    
    // Track unique agents by type
    const businessAgentIds = new Set();
    const residentialAgentIds = new Set();
    
    // Get total sales counts from parsed data
    let businessTotalSales = 0;
    let residentialTotalSales = 0;
    let businessTotalAmount = 0;
    let residentialTotalAmount = 0;
    
    // Check if we have the parsed data with total sales info
    if (data.businessSalesCount) {
        businessTotalSales = data.businessSalesCount;
    }
    if (data.residentialSalesCount) {
        residentialTotalSales = data.residentialSalesCount;
    }
    if (data.businessTotal) {
        businessCCCount = data.businessTotal.count;
        businessCCAmount = data.businessTotal.total;
    }
    if (data.residentialTotal) {
        residentialCCCount = data.residentialTotal.count;
        residentialCCAmount = data.residentialTotal.total;
    }
    
    // Also calculate from tiers data for agent counts and percentages
    data.tiers.forEach(tier => {
        tier.teams.forEach(team => {
            team.members.forEach(member => {
                const businessSale = member.sales.find(s => s.type === 'B');
                const residentialSale = member.sales.find(s => s.type === 'R');
                
                if (businessSale) {
                    // If we don't have totals from parsed data, accumulate them
                    if (!data.businessTotal) {
                        businessCCCount += businessSale.count;
                        businessCCAmount += businessSale.total;
                    }
                    businessAgentIds.add(member.empId);
                    if (businessSale.percentage > 0) {
                        businessCCPercentageSum += businessSale.percentage;
                        businessAgents++;
                    }
                    // Calculate total sales from CC data if not available
                    if (!data.businessSalesCount && businessSale.percentage > 0 && businessSale.count > 0) {
                        businessTotalSales += Math.round(businessSale.count * 100 / businessSale.percentage);
                    }
                    // Calculate total amount from average
                    if (businessSale.average > 0 && businessSale.percentage > 0 && businessSale.count > 0) {
                        const estimatedTotalSales = Math.round(businessSale.count * 100 / businessSale.percentage);
                        businessTotalAmount += businessSale.average * estimatedTotalSales;
                    }
                }
                if (residentialSale) {
                    // If we don't have totals from parsed data, accumulate them
                    if (!data.residentialTotal) {
                        residentialCCCount += residentialSale.count;
                        residentialCCAmount += residentialSale.total;
                    }
                    residentialAgentIds.add(member.empId);
                    if (residentialSale.percentage > 0) {
                        residentialCCPercentageSum += residentialSale.percentage;
                        residentialAgents++;
                    }
                    // Calculate total sales from CC data if not available
                    if (!data.residentialSalesCount && residentialSale.percentage > 0 && residentialSale.count > 0) {
                        residentialTotalSales += Math.round(residentialSale.count * 100 / residentialSale.percentage);
                    }
                    // Calculate total amount from average
                    if (residentialSale.average > 0 && residentialSale.percentage > 0 && residentialSale.count > 0) {
                        const estimatedTotalSales = Math.round(residentialSale.count * 100 / residentialSale.percentage);
                        residentialTotalAmount += residentialSale.average * estimatedTotalSales;
                    }
                }
            });
        });
        
        if (tier.individuals) {
            tier.individuals.forEach(member => {
                const businessSale = member.sales.find(s => s.type === 'B');
                const residentialSale = member.sales.find(s => s.type === 'R');
                
                if (businessSale) {
                    // If we don't have totals from parsed data, accumulate them
                    if (!data.businessTotal) {
                        businessCCCount += businessSale.count;
                        businessCCAmount += businessSale.total;
                    }
                    businessAgentIds.add(member.empId);
                    if (businessSale.percentage > 0) {
                        businessCCPercentageSum += businessSale.percentage;
                        businessAgents++;
                    }
                    // Calculate total sales from CC data if not available
                    if (!data.businessSalesCount && businessSale.percentage > 0 && businessSale.count > 0) {
                        businessTotalSales += Math.round(businessSale.count * 100 / businessSale.percentage);
                    }
                    // Calculate total amount from average
                    if (businessSale.average > 0 && businessSale.percentage > 0 && businessSale.count > 0) {
                        const estimatedTotalSales = Math.round(businessSale.count * 100 / businessSale.percentage);
                        businessTotalAmount += businessSale.average * estimatedTotalSales;
                    }
                }
                if (residentialSale) {
                    // If we don't have totals from parsed data, accumulate them
                    if (!data.residentialTotal) {
                        residentialCCCount += residentialSale.count;
                        residentialCCAmount += residentialSale.total;
                    }
                    residentialAgentIds.add(member.empId);
                    if (residentialSale.percentage > 0) {
                        residentialCCPercentageSum += residentialSale.percentage;
                        residentialAgents++;
                    }
                    // Calculate total sales from CC data if not available
                    if (!data.residentialSalesCount && residentialSale.percentage > 0 && residentialSale.count > 0) {
                        residentialTotalSales += Math.round(residentialSale.count * 100 / residentialSale.percentage);
                    }
                    // Calculate total amount from average
                    if (residentialSale.average > 0 && residentialSale.percentage > 0 && residentialSale.count > 0) {
                        const estimatedTotalSales = Math.round(residentialSale.count * 100 / residentialSale.percentage);
                        residentialTotalAmount += residentialSale.average * estimatedTotalSales;
                    }
                }
            });
        }
    });
    
    // Calculate averages
    const avgBusiness = businessCCCount > 0 ? businessCCAmount / businessCCCount : 0;
    const avgResidential = residentialCCCount > 0 ? residentialCCAmount / residentialCCCount : 0;
    const avgBusinessCC = businessAgents > 0 ? businessCCPercentageSum / businessAgents : 0;
    const avgResidentialCC = residentialAgents > 0 ? residentialCCPercentageSum / residentialAgents : 0;
    
    // Calculate display totals
    const displayTotalSales = businessTotalSales + residentialTotalSales;
    const displayTotalAmount = businessTotalAmount + residentialTotalAmount;
    
    // For total sales and count, show CC values since we're showing CC report
    // The card labels already indicate these are CC-specific values
    const displayCCTotal = businessCCAmount + residentialCCAmount;
    const displayCCCount = businessCCCount + residentialCCCount;
    
    console.log('Business CC:', { count: businessCCCount, amount: businessCCAmount });
    console.log('Residential CC:', { count: residentialCCCount, amount: residentialCCAmount });
    console.log('Display totals:', { count: displayCCCount, total: displayCCTotal });
    
    // Update total sales (split by bus/res) - showing CC sales
    const totalSalesElement = document.getElementById('totalSales');
    if (totalSalesElement) {
        const htmlContent = `$${formatCurrency(displayCCTotal)}<br>
            <small>
                B: $${formatCurrency(businessCCAmount)} | R: $${formatCurrency(residentialCCAmount)}
            </small>`;
        console.log('Setting totalSales HTML:', htmlContent);
        totalSalesElement.innerHTML = htmlContent;
    }
    
    // Update total count (split by bus/res) - showing CC count
    const totalCountElement = document.getElementById('totalCount');
    if (totalCountElement) {
        const htmlContent = `${displayCCCount}<br>
            <small>
                B: ${businessCCCount} | R: ${residentialCCCount}
            </small>`;
        console.log('Setting totalCount HTML:', htmlContent);
        totalCountElement.innerHTML = htmlContent;
    }
    
    // Update active agents with split
    const activeAgentsElement = document.getElementById('activeAgents');
    if (activeAgentsElement) {
        activeAgentsElement.innerHTML = `${totalAgents}<br>
            <small>
                B: ${businessAgentIds.size} | R: ${residentialAgentIds.size}
            </small>`;
    }
    
    // Update average CC% (using the dedicated element)
    const avgCCPercentElement = document.getElementById('avgCCPercent');
    if (avgCCPercentElement) {
        avgCCPercentElement.innerHTML = `${avgCCPercentage.toFixed(1)}%<br>
            <small>
                B: ${avgBusinessCC.toFixed(1)}% | R: ${avgResidentialCC.toFixed(1)}%
            </small>`;
    }
    
    // Update average sale (split by bus/res)
    const avgSaleElement = document.getElementById('avgSale');
    if (avgSaleElement) {
        const displayAvgTotal = displayCCCount > 0 ? displayCCTotal / displayCCCount : 0;
        avgSaleElement.innerHTML = `$${displayAvgTotal.toFixed(2)}<br>
            <small>
                B: $${avgBusiness.toFixed(2)} | R: $${avgResidential.toFixed(2)}
            </small>`;
    }
}

// Keep the old function for compatibility
function updateSummaryCards(data, totalCount, totalAmount) {
    // Check if data has the new structure with tiers
    if (data && data.tiers) {
        // New structure - just return, updateSummaryCardsWithSplit was already called
        return;
    }
    // Old structure - call the split version
    updateSummaryCardsWithSplit(data, totalCount, totalAmount, 0, 0);
}

function displayCCData(data) {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const salesTableBody = document.getElementById('salesTableBody');
    const reportHeader = document.querySelector('.report-header h2');
    const { reportType } = getReportParameters();
    
    // Hide loading indicator
    if (loadingIndicator) loadingIndicator.style.display = 'none';
    
    // Update header
    if (reportHeader) {
        const reportTypeCapitalized = reportType.charAt(0).toUpperCase() + reportType.slice(1);
        reportHeader.textContent = `${reportTypeCapitalized} Credit Card Report`;
    }
    
    // Clear table body
    if (salesTableBody) {
        salesTableBody.innerHTML = '';
        
        // Check if we have the new JSON format from C# API
        if (data.tiers && Array.isArray(data.tiers)) {
            displayCCDataFromJSON(data, salesTableBody);
            // Don't call updateSummaryCards - it's already handled in displayCCDataFromJSON
            return;
        }
        // Legacy format support
        else if (data.data && data.data.length > 0) {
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
                    teamRank = 0; // Reset team rank for new tier
                    
                    // Add tier header row
                    const tierRow = document.createElement('tr');
                    tierRow.className = 'tier-header';
                    tierRow.innerHTML = `<td colspan="8">Tier #${currentTier}</td>`;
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
                        teamRow.innerHTML = `<td colspan="8">Team ${currentTeam}</td>`;
                        salesTableBody.appendChild(teamRow);
                    }
                } else {
                    // Individual sale
                    if (currentTeam !== 'individuals' && currentTeam !== null) {
                        // Add team total for previous team
                        if (currentTeam !== null) {
                            addTeamTotalRow(teamCount, teamTotal);
                        }
                        currentTeam = 'individuals';
                        teamCount = 0;
                        teamTotal = 0;
                        // Don't reset tierRank for individuals
                    }
                }
                
                // Increment appropriate rank counter and determine display rank
                let displayRank;
                if (currentTeam && currentTeam !== 'individuals' && currentTeam !== null) {
                    teamRank++;
                    displayRank = teamRank;
                } else {
                    tierRank++;
                    displayRank = tierRank;
                }
                
                // Calculate agent's average
                const agentAverage = record.count > 0 ? record.total / record.count : 0;
                
                // Calculate appropriate comparison average based on ctype
                let compareAverage = 0;
                if (record.ctype === 'B' && data.businessTotal && data.businessTotal.count > 0) {
                    compareAverage = data.businessTotal.total / data.businessTotal.count;
                } else if (record.ctype === 'R' && data.residentialTotal && data.residentialTotal.count > 0) {
                    compareAverage = data.residentialTotal.total / data.residentialTotal.count;
                } else if (data.grandTotal.count > 0) {
                    // Fallback to overall average if no ctype
                    compareAverage = data.grandTotal.total / data.grandTotal.count;
                }
                
                // Determine if above or below average for sale amount
                const avgIndicator = agentAverage > compareAverage ? 
                    '<span class="avg-arrow up">▲</span>' : 
                    '<span class="avg-arrow down">▼</span>';
                
                // Calculate CC percentage
                let ccPercent = record.ccPercent;
                if (ccPercent === null || ccPercent === undefined) {
                    // Calculate it if not provided
                    ccPercent = record.ttlcnt > 0 ? (record.count * 100 / record.ttlcnt) : 0;
                }
                
                // Calculate average CC percentage for comparison
                let avgCCPercent = 0;
                if (record.ctype === 'B') {
                    // Compare to business average
                    const busRecords = data.data.filter(r => r.ctype === 'B' && r.ttlcnt > 0);
                    if (busRecords.length > 0) {
                        const totalBusCC = busRecords.reduce((sum, r) => sum + r.count, 0);
                        const totalBusSales = busRecords.reduce((sum, r) => sum + r.ttlcnt, 0);
                        avgCCPercent = totalBusSales > 0 ? (totalBusCC * 100 / totalBusSales) : 0;
                    }
                } else if (record.ctype === 'R') {
                    // Compare to residential average
                    const resRecords = data.data.filter(r => r.ctype === 'R' && r.ttlcnt > 0);
                    if (resRecords.length > 0) {
                        const totalResCC = resRecords.reduce((sum, r) => sum + r.count, 0);
                        const totalResSales = resRecords.reduce((sum, r) => sum + r.ttlcnt, 0);
                        avgCCPercent = totalResSales > 0 ? (totalResCC * 100 / totalResSales) : 0;
                    }
                } else {
                    // Fallback to overall average
                    const validRecords = data.data.filter(r => r.ttlcnt > 0);
                    if (validRecords.length > 0) {
                        const totalCC = validRecords.reduce((sum, r) => sum + r.count, 0);
                        const totalSales = validRecords.reduce((sum, r) => sum + r.ttlcnt, 0);
                        avgCCPercent = totalSales > 0 ? (totalCC * 100 / totalSales) : 0;
                    }
                }
                
                // Determine if above or below average for CC percentage
                const ccPercentIndicator = ccPercent > avgCCPercent ? 
                    '<span class="avg-arrow up">▲</span>' : 
                    '<span class="avg-arrow down">▼</span>';
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>#${displayRank}</td>
                    <td>${record.empId}</td>
                    <td>${record.name}</td>
                    <td>${record.count}</td>
                    <td>
                        ${ccPercentIndicator}
                        ${ccPercent.toFixed(1)}%
                    </td>
                    <td>
                        ${avgIndicator}
                        $${agentAverage.toFixed(2)}
                    </td>
                    <td>$${record.total.toLocaleString()}</td>
                `;
                salesTableBody.appendChild(row);
                
                // Update totals
                tierCount += record.count;
                tierTotal += record.total;
                if (currentTeam && currentTeam !== 'individuals' && currentTeam !== null) {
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
            
            // Add a break before grand total
            addTierBreakRow();
            
            // Add grand total row
            const grandTotalRow = document.createElement('tr');
            grandTotalRow.className = 'grand-total';
            const grandAverage = data.grandTotal.count > 0 ? 
                data.grandTotal.total / data.grandTotal.count : 0;
            grandTotalRow.innerHTML = `
                <td colspan="3" class="text-right"><strong>Grand Total</strong></td>
                <td align="right"><strong>${data.grandTotal.count}</strong></td>
                <td align="right"><strong>-</strong></td>
                <td align="right"><strong>$${grandAverage.toFixed(2)}</strong></td>
                <td align="right"><strong>$${data.grandTotal.total.toLocaleString()}</strong></td>
            `;
            salesTableBody.appendChild(grandTotalRow);
        } else {
            const noDataRow = document.createElement('tr');
            noDataRow.innerHTML = '<td colspan="8" class="text-center">No credit card sales to report for the selected period.</td>';
            salesTableBody.appendChild(noDataRow);
        }
    }
    
    // Update summary cards - only call if using old data format
    if (!data.tiers) {
        updateSummaryCards(data);
    }
}

function addTierTotalRow(count, total) {
    const salesTableBody = document.getElementById('salesTableBody');
    const tierTotalRow = document.createElement('tr');
    tierTotalRow.className = 'tier-total';
    const average = count > 0 ? total / count : 0;
    tierTotalRow.innerHTML = `
        <td colspan="3" class="text-right"><strong>Tier Total</strong></td>
        <td align="right"><strong>${count}</strong></td>
        <td align="right"><strong>-</strong></td>
        <td align="right"><strong>$${average.toFixed(2)}</strong></td>
        <td align="right"><strong>$${total.toLocaleString()}</strong></td>
    `;
    salesTableBody.appendChild(tierTotalRow);
}

function addTierBreakRow() {
    const salesTableBody = document.getElementById('salesTableBody');
    const breakRow = document.createElement('tr');
    breakRow.className = 'tier-break';
    breakRow.innerHTML = '<td colspan="8" style="height: 20px; background-color: #f5f5f5;"></td>';
    salesTableBody.appendChild(breakRow);
}

function addTeamTotalRow(count, total) {
    const salesTableBody = document.getElementById('salesTableBody');
    const teamTotalRow = document.createElement('tr');
    teamTotalRow.className = 'team-total';
    const average = count > 0 ? total / count : 0;
    teamTotalRow.innerHTML = `
        <td colspan="3" class="text-right"><strong>Team Total</strong></td>
        <td align="right"><strong>${count}</strong></td>
        <td align="right"><strong>-</strong></td>
        <td align="right"><strong>$${average.toFixed(2)}</strong></td>
        <td align="right"><strong>$${total.toLocaleString()}</strong></td>
    `;
    salesTableBody.appendChild(teamTotalRow);
}

function updateSummaryCards(data) {
    const totalSalesElement = document.getElementById('totalSales');
    const totalCountElement = document.getElementById('totalCount');
    const activeAgentsElement = document.getElementById('activeAgents');
    const avgCCPercentElement = document.getElementById('avgCCPercent');
    const avgSaleElement = document.getElementById('avgSale');
    
    // Check if we have bus/res data
    const hasBusResData = data.businessTotal && data.residentialTotal &&
        (data.businessTotal.count > 0 || data.residentialTotal.count > 0);
    
    if (hasBusResData) {
        // Display with bus/res split
        if (totalSalesElement) {
            const totalSales = data.businessTotal.total + data.residentialTotal.total;
            totalSalesElement.innerHTML = `$${totalSales.toLocaleString()}<br>
                <small style="font-size: 0.7em; color: #666;">
                    B: $${data.businessTotal.total.toLocaleString()} | R: $${data.residentialTotal.total.toLocaleString()}
                </small>`;
        }
        
        if (totalCountElement) {
            const totalCount = data.businessTotal.count + data.residentialTotal.count;
            totalCountElement.innerHTML = `${totalCount}<br>
                <small style="font-size: 0.7em; color: #666;">
                    B: ${data.businessTotal.count} | R: ${data.residentialTotal.count}
                </small>`;
        }
        
        if (activeAgentsElement && data.data) {
            const uniqueAgents = new Set(data.data.map(d => d.empId)).size;
            const businessAgents = new Set(data.data.filter(d => d.ctype === 'B').map(d => d.empId)).size;
            const residentialAgents = new Set(data.data.filter(d => d.ctype === 'R').map(d => d.empId)).size;
            activeAgentsElement.innerHTML = `${uniqueAgents}<br>
                <small style="font-size: 0.7em; color: #666;">
                    B: ${businessAgents} | R: ${residentialAgents}
                </small>`;
        }
        
        if (avgCCPercentElement) {
            // Calculate average CC percentage
            let overallCCPercent = 0;
            let busCCPercent = 0;
            let resCCPercent = 0;
            
            // If we have total sales count data, use it
            if (data.totalSalesCount > 0) {
                overallCCPercent = (data.grandTotal.count * 100 / data.totalSalesCount);
            } else {
                // Otherwise calculate from individual records
                const validRecords = data.data.filter(r => r.ttlcnt > 0);
                if (validRecords.length > 0) {
                    const totalCC = validRecords.reduce((sum, r) => sum + r.count, 0);
                    const totalSales = validRecords.reduce((sum, r) => sum + r.ttlcnt, 0);
                    overallCCPercent = totalSales > 0 ? (totalCC * 100 / totalSales) : 0;
                }
            }
            
            if (data.businessSalesCount > 0) {
                busCCPercent = (data.businessTotal.count * 100 / data.businessSalesCount);
            }
            
            if (data.residentialSalesCount > 0) {
                resCCPercent = (data.residentialTotal.count * 100 / data.residentialSalesCount);
            }
            
            avgCCPercentElement.innerHTML = `${overallCCPercent.toFixed(1)}%<br>
                <small style="font-size: 0.7em; color: #666;">
                    B: ${busCCPercent.toFixed(1)}% | R: ${resCCPercent.toFixed(1)}%
                </small>`;
        }
        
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
        // Fallback to simple display without bus/res
        if (totalSalesElement && data.grandTotal) {
            totalSalesElement.textContent = `$${data.grandTotal.total.toLocaleString()}`;
        }
        if (totalCountElement && data.grandTotal) {
            totalCountElement.textContent = data.grandTotal.count.toLocaleString();
        }
        if (activeAgentsElement && data.data) {
            activeAgentsElement.textContent = data.data.length;
        }
        if (avgCCPercentElement && data.data) {
            // Calculate from individual records
            const validRecords = data.data.filter(r => r.ttlcnt > 0);
            if (validRecords.length > 0) {
                const totalCC = validRecords.reduce((sum, r) => sum + r.count, 0);
                const totalSales = validRecords.reduce((sum, r) => sum + r.ttlcnt, 0);
                const ccPercent = totalSales > 0 ? (totalCC * 100 / totalSales) : 0;
                avgCCPercentElement.textContent = `${ccPercent.toFixed(1)}%`;
            } else {
                avgCCPercentElement.textContent = '0%';
            }
        }
        if (avgSaleElement && data.grandTotal && data.grandTotal.count > 0) {
            const avgSale = data.grandTotal.total / data.grandTotal.count;
            avgSaleElement.textContent = `$${avgSale.toFixed(2)}`;
        }
    }
}

function loadSampleCCData() {
    const { reportType } = getReportParameters();
    const sampleData = {
        reportType: reportType,
        date: new Date().toLocaleDateString(),
        data: [
            { rank: 1, tier: "1", empId: "562", name: "Jean Richard", team: "Alpha", ctype: "B", count: 8, total: 2250, ttlcnt: 40, ccPercent: 20.0 },
            { rank: 2, tier: "1", empId: "562", name: "Jean Richard", team: "Alpha", ctype: "R", count: 7, total: 1000, ttlcnt: 40, ccPercent: 17.5 },
            { rank: 3, tier: "1", empId: "103", name: "Bob Johnson", team: "Alpha", ctype: "B", count: 5, total: 1400, ttlcnt: 35, ccPercent: 14.3 },
            { rank: 4, tier: "1", empId: "103", name: "Bob Johnson", team: "Alpha", ctype: "R", count: 7, total: 800, ttlcnt: 35, ccPercent: 20.0 },
            { rank: 5, tier: "1", empId: "105", name: "Jane Smith", team: "noteam", ctype: "B", count: 6, total: 1100, ttlcnt: 30, ccPercent: 20.0 },
            { rank: 6, tier: "1", empId: "105", name: "Jane Smith", team: "noteam", ctype: "R", count: 4, total: 400, ttlcnt: 30, ccPercent: 13.3 },
            { rank: 7, tier: "2", empId: "201", name: "Alice Brown", team: "Beta", ctype: "B", count: 3, total: 1200, ttlcnt: 25, ccPercent: 12.0 },
            { rank: 8, tier: "2", empId: "201", name: "Alice Brown", team: "Beta", ctype: "R", count: 5, total: 600, ttlcnt: 25, ccPercent: 20.0 },
            { rank: 9, tier: "2", empId: "202", name: "Charlie Davis", team: "Beta", ctype: "B", count: 4, total: 800, ttlcnt: 20, ccPercent: 20.0 },
            { rank: 10, tier: "2", empId: "202", name: "Charlie Davis", team: "Beta", ctype: "R", count: 2, total: 300, ttlcnt: 20, ccPercent: 10.0 },
            { rank: 11, tier: "2", empId: "203", name: "David Wilson", team: "noteam", ctype: "B", count: 2, total: 500, ttlcnt: 15, ccPercent: 13.3 },
            { rank: 12, tier: "2", empId: "203", name: "David Wilson", team: "noteam", ctype: "R", count: 3, total: 250, ttlcnt: 15, ccPercent: 20.0 }
        ],
        grandTotal: { count: 56, total: 10600 },
        businessTotal: { count: 28, total: 7350 },
        residentialTotal: { count: 28, total: 3250 },
        totalSalesCount: 300,
        businessSalesCount: 150,
        residentialSalesCount: 150
    };
    
    displayCCData(sampleData);
}

// Make refreshReport available globally
window.refreshReport = loadCCReport;