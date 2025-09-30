// Weekly Sales Report JavaScript - Updated for C# API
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
        
        // Set week dates
        updateWeekDates();
        
        // Load initial data
        await loadSalesData();
        
        // Add event listeners
        document.getElementById('zoneFilter')?.addEventListener('change', loadSalesData);
        document.getElementById('refreshButton')?.addEventListener('click', loadSalesData);
    }
    
    function updateWeekDates() {
        const weekDatesElement = document.getElementById('weekDates');
        if (weekDatesElement) {
            const today = new Date();
            const dayOfWeek = today.getDay();
            const monday = new Date(today);
            monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
            
            const friday = new Date(monday);
            friday.setDate(monday.getDate() + 4);
            
            const formatDate = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            weekDatesElement.textContent = `${formatDate(monday)} - ${formatDate(friday)}`;
        }
    }
    
    async function loadSalesData() {
        const zone = document.getElementById('zoneFilter')?.value || 'A';
        
        // Update zone header
        updateZoneHeader(zone);
        
        // Show loading state
        showLoading();
        
        try {
            // Use the unified endpoint with weekly period
            const response = await fetch(`${API_BASE_URL}/teamsales-unified.asp?zone=${zone}&period=weekly`);
            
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
                    <p>Loading weekly sales data...</p>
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
        
        // Build the table
        let html = `
            <div class="table-responsive">
                <table class="sales-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Tier</th>
                            <th>Employee</th>
                            <th>Name</th>
                            <th>Team</th>
                            <th class="text-right">Count</th>
                            <th class="text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        // Add data rows
        data.data.forEach((row, index) => {
            html += `
                <tr class="${index % 2 === 0 ? 'even' : 'odd'}">
                    <td>${row.rank}</td>
                    <td>${row.tier}</td>
                    <td>${row.empId}</td>
                    <td>${escapeHtml(row.name)}</td>
                    <td>${escapeHtml(row.team === 'noteam' ? '-' : row.team)}</td>
                    <td class="text-right">${row.count}</td>
                    <td class="text-right">$${row.total.toFixed(2)}</td>
                </tr>
            `;
        });
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        // Summary section
        html += `
            <div class="summary-section">
                <div class="summary-grid">
                    <div class="summary-card">
                        <h4>Grand Total</h4>
                        <div class="summary-value">$${data.grandTotal.total.toFixed(2)}</div>
                        <div class="summary-count">${data.grandTotal.count} sales</div>
                    </div>
                    
                    <div class="summary-card">
                        <h4>Business Sales</h4>
                        <div class="summary-value">$${data.businessTotal.total.toFixed(2)}</div>
                        <div class="summary-count">${data.businessTotal.count} sales</div>
                    </div>
                    
                    <div class="summary-card">
                        <h4>Residential Sales</h4>
                        <div class="summary-value">$${data.residentialTotal.total.toFixed(2)}</div>
                        <div class="summary-count">${data.residentialTotal.count} sales</div>
                    </div>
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