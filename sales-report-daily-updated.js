// Daily Sales Report JavaScript - Updated for C# API
document.addEventListener('DOMContentLoaded', function() {
    // Configuration
    const API_BASE_URL = window.API_CONFIG?.API_BASE_URL || '/api';
    
    // Initialize the page
    initializePage();
    
    async function initializePage() {
        // Load mega menu
        if (typeof loadMegaMenu === 'function') {
            loadMegaMenu();
        }
        
        // Set default date to today
        const dateInput = document.getElementById('reportDate');
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }
        
        // Load initial data
        await loadSalesData();
        
        // Add event listeners
        document.getElementById('zoneFilter')?.addEventListener('change', loadSalesData);
        document.getElementById('reportDate')?.addEventListener('change', loadSalesData);
        document.getElementById('refreshButton')?.addEventListener('click', loadSalesData);
    }
    
    async function loadSalesData() {
        const zone = document.getElementById('zoneFilter')?.value || 'A';
        const date = document.getElementById('reportDate')?.value || '';
        
        // Update zone header
        updateZoneHeader(zone);
        
        // Show loading state
        showLoading();
        
        try {
            // Use the unified endpoint with daily period
            const response = await fetch(`${API_BASE_URL}/teamsales-unified.asp?zone=${zone}&date=${date}&period=daily`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            displaySalesData(data);
            
        } catch (error) {
            console.error('Error loading sales data:', error);
            showError('Unable to load sales data. Please try again.');
        }
    }
    
    function updateZoneHeader(zone) {
        const zoneHeader = document.getElementById('zoneHeader');
        if (zoneHeader) {
            const zoneNames = {
                'A': 'All Zones',
                'M': 'Atlantic',
                'O': 'Ontario',
                'W': 'Western'
            };
            zoneHeader.textContent = zoneNames[zone] || 'All Zones';
        }
    }
    
    function showLoading() {
        const container = document.getElementById('salesDataContainer');
        if (container) {
            container.innerHTML = `
                <div class="loading-state">
                    <div class="spinner"></div>
                    <p>Loading sales data...</p>
                </div>
            `;
        }
    }
    
    function showError(message) {
        const container = document.getElementById('salesDataContainer');
        if (container) {
            container.innerHTML = `
                <div class="error-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <h3>Error Loading Data</h3>
                    <p>${message}</p>
                </div>
            `;
        }
    }
    
    function displaySalesData(data) {
        const container = document.getElementById('salesDataContainer');
        if (!container) return;
        
        let html = '';
        
        // Display each tier
        data.tiers.forEach((tier, tierIndex) => {
            html += `
                <div class="tier-section">
                    <h3 class="tier-header">Tier ${tier.tier}</h3>
                    
                    <!-- Teams -->
                    ${tier.teams.map(team => `
                        <div class="team-section">
                            <h4 class="team-header">${escapeHtml(team.teamName)}</h4>
                            <div class="table-responsive">
                                <table class="sales-table">
                                    <thead>
                                        <tr>
                                            <th>Rank</th>
                                            <th>Employee</th>
                                            <th>Name</th>
                                            <th class="text-right">Count</th>
                                            <th class="text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${team.members.map((member, index) => `
                                            <tr class="${index % 2 === 0 ? 'even' : 'odd'}">
                                                <td>${member.rank}</td>
                                                <td>${member.empId}</td>
                                                <td>${escapeHtml(member.name)}</td>
                                                <td class="text-right">${member.count}</td>
                                                <td class="text-right">$${member.total.toFixed(2)}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                    <tfoot>
                                        <tr class="total-row">
                                            <td colspan="3">Team Total</td>
                                            <td class="text-right">${team.teamTotal.count}</td>
                                            <td class="text-right">$${team.teamTotal.total.toFixed(2)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    `).join('')}
                    
                    <!-- Individuals (No Team) -->
                    ${tier.individuals.length > 0 ? `
                        <div class="team-section">
                            <h4 class="team-header">Individual Sales</h4>
                            <div class="table-responsive">
                                <table class="sales-table">
                                    <thead>
                                        <tr>
                                            <th>Rank</th>
                                            <th>Employee</th>
                                            <th>Name</th>
                                            <th class="text-right">Count</th>
                                            <th class="text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${tier.individuals.map((member, index) => `
                                            <tr class="${index % 2 === 0 ? 'even' : 'odd'}">
                                                <td>${member.rank}</td>
                                                <td>${member.empId}</td>
                                                <td>${escapeHtml(member.name)}</td>
                                                <td class="text-right">${member.count}</td>
                                                <td class="text-right">$${member.total.toFixed(2)}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ` : ''}
                    
                    <!-- Tier Total -->
                    <div class="tier-total">
                        <strong>Tier ${tier.tier} Total:</strong>
                        <span>${tier.tierTotal.count} sales</span>
                        <span>$${tier.tierTotal.total.toFixed(2)}</span>
                    </div>
                </div>
            `;
        });
        
        // Grand Total
        html += `
            <div class="grand-total-section">
                <h3>Grand Total</h3>
                <div class="grand-total-details">
                    <span>Total Sales: ${data.grandTotal.count}</span>
                    <span>Total Amount: $${data.grandTotal.total.toFixed(2)}</span>
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
        // Update last updated time
        const lastUpdated = document.getElementById('lastUpdated');
        if (lastUpdated) {
            lastUpdated.textContent = new Date().toLocaleTimeString();
        }
    }
    
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }
});