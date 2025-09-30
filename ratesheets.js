// Ratesheets JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeRatesheets();
});

async function initializeRatesheets() {
    // Load mega menu
    if (typeof loadMegaMenu === 'function') {
        loadMegaMenu();
    }
    
    // Load campaigns
    await loadCampaigns();
}

async function loadCampaigns() {
    const selectElement = document.getElementById('campaignSelect');
    const loadButton = document.getElementById('loadButton');
    
    try {
        let endpoint;
        if (window.buildApiUrl) {
            endpoint = window.buildApiUrl('campaigns/ratesheets');
        } else {
            // Fallback to old method
            endpoint = `${API_BASE_URL}/campaigns/ratesheets`;
        }
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.campaigns && data.campaigns.length > 0) {
            // Clear loading option
            selectElement.innerHTML = '<option value="">Select a campaign...</option>';
            
            // Add campaign options
            data.campaigns.forEach(campaign => {
                const option = document.createElement('option');
                option.value = campaign;
                option.textContent = campaign;
                selectElement.appendChild(option);
            });
            
            // Add change event listener to auto-load ratesheet
            selectElement.addEventListener('change', function() {
                if (this.value) {
                    loadRatesheet(this.value);
                } else {
                    // Clear the viewer when no campaign is selected
                    const ratesheetViewer = document.getElementById('ratesheetViewer');
                    ratesheetViewer.innerHTML = `
                        <div class="no-selection">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z">
                                </path>
                            </svg>
                            <h3>No Ratesheet Selected</h3>
                            <p>Please select a campaign code from the dropdown above to view its ratesheet.</p>
                        </div>
                    `;
                }
            });
        } else {
            selectElement.innerHTML = '<option value="">No campaigns available</option>';
        }
        
    } catch (error) {
        console.error('Error loading campaigns:', error);
        selectElement.innerHTML = '<option value="">Error loading campaigns</option>';
        showError('Unable to load campaign codes. Please try refreshing the page.');
    }
}


async function loadRatesheet(campaignCode) {
    const ratesheetViewer = document.getElementById('ratesheetViewer');
    const errorContainer = document.getElementById('errorContainer');
    
    // Clear any previous errors
    errorContainer.innerHTML = '';
    
    // Show loading state
    ratesheetViewer.innerHTML = `
        <div class="loading-state">
            <div class="spinner"></div>
            <p>Loading ratesheet for campaign ${campaignCode}...</p>
        </div>
    `;
    
    try {
        let endpoint;
        if (window.buildApiUrl) {
            endpoint = window.buildApiUrl(`campaigns/ratesheets/${campaignCode}`);
        } else {
            // Fallback to old method
            endpoint = `${API_BASE_URL}/campaigns/ratesheets/${encodeURIComponent(campaignCode)}`;
        }
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        displayRatesheet(data);
        
    } catch (error) {
        console.error('Error loading ratesheet:', error);
        showError(`Unable to load ratesheet for campaign ${campaignCode}: ${error.message}`);
        
        ratesheetViewer.innerHTML = `
            <div class="no-selection">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z">
                    </path>
                </svg>
                <h3>Error Loading Ratesheet</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function displayRatesheet(data) {
    const ratesheetViewer = document.getElementById('ratesheetViewer');
    
    if (!data.items || data.items.length === 0) {
        ratesheetViewer.innerHTML = `
            <div class="no-selection">
                <h3>No Rate Information Available</h3>
                <p>No rates found for campaign ${data.campaignCode}</p>
            </div>
        `;
        return;
    }
    
    // Determine tax column header based on first item's tax label
    // (assuming all items have the same tax rate for a campaign)
    const taxHeader = data.items[0].taxLabel || 'Tax';
    
    // Build the table HTML
    let tableHTML = `
        <div class="ratesheet-content">
            <h3>Ratesheet for Campaign: ${data.campaignCode.toUpperCase()}</h3>
            <div class="table-container">
                <table class="ratesheet-table">
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th class="text-right">Price</th>
                            <th class="text-right">${taxHeader}</th>
                            <th class="text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    data.items.forEach(item => {
        tableHTML += `
            <tr>
                <td>${item.description}</td>
                <td class="text-right">$${item.price.toFixed(2)}</td>
                <td class="text-right">$${item.taxAmount.toFixed(2)}</td>
                <td class="text-right total-price">$${item.total.toFixed(2)}</td>
            </tr>
        `;
    });
    
    tableHTML += `
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    ratesheetViewer.innerHTML = tableHTML;
}

function showError(message) {
    const errorContainer = document.getElementById('errorContainer');
    errorContainer.innerHTML = `
        <div class="error-message">
            ${message}
        </div>
    `;
}