// Contact Search JavaScript Implementation
document.addEventListener('DOMContentLoaded', function() {
    // Form elements
    const contactSearchForm = document.getElementById('contactSearchForm');
    const projectSearchForm = document.getElementById('projectSearchForm');
    
    // Contact search elements
    const contactResultsSection = document.getElementById('contactResultsSection');
    const contactResultsContent = document.getElementById('contactResultsContent');
    const contactLoading = document.getElementById('contactLoading');
    const contactErrorMessage = document.getElementById('contactErrorMessage');
    
    // Project search elements
    const projectResultsSection = document.getElementById('projectResultsSection');
    const projectResultsContent = document.getElementById('projectResultsContent');
    const projectLoading = document.getElementById('projectLoading');
    const projectErrorMessage = document.getElementById('projectErrorMessage');

    // Contact search form handler
    contactSearchForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const searchQuery = document.getElementById('txtSearch').value.trim();
        
        if (!searchQuery) {
            showContactError('Please enter a search query');
            return;
        }

        showContactLoading(true);
        hideContactError();

        try {
            // Call the actual API with buildApiUrl if available
            let endpoint;
            if (window.buildApiUrl) {
                endpoint = window.buildApiUrl('contacts/search', { q: searchQuery });
            } else {
                // Fallback to old method
                endpoint = `${API_BASE_URL}/contacts/search?q=${encodeURIComponent(searchQuery)}`;
            }
            
            const response = await fetch(endpoint);
            
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const data = await response.json();
            
            if (data.status === 'success') {
                displayContactResults(data.results);
            } else {
                showContactError(data.message || 'An error occurred while searching.');
            }
        } catch (error) {
            console.error('Search error:', error);
            showContactError('An error occurred while searching. Please try again.');
        } finally {
            showContactLoading(false);
        }
    });

    // Project search form handler
    projectSearchForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const number = document.getElementById('txtNumber').value.trim();
        const campaign = document.getElementById('txtCaid').value.trim();
        const campaignType = document.getElementById('txtCtype').value.trim().toUpperCase();

        if (!number || !campaign || !campaignType) {
            showProjectError('Please fill in all fields');
            return;
        }

        if (number.length !== 7) {
            showProjectError('Number must be exactly 7 digits');
            return;
        }

        if (campaignType !== 'R' && campaignType !== 'B') {
            showProjectError('Campaign type must be either R or B');
            return;
        }

        showProjectLoading(true);
        hideProjectError();

        try {
            // Call the API to check if number was called
            let endpoint;
            if (window.buildApiUrl) {
                endpoint = window.buildApiUrl('contacts/project-search', {
                    number: number,
                    campaign: campaign,
                    ctype: campaignType
                });
            } else {
                // Fallback to old method
                endpoint = `${API_BASE_URL}/contacts/project-search?number=${encodeURIComponent(number)}&campaign=${encodeURIComponent(campaign)}&ctype=${encodeURIComponent(campaignType)}`;
            }
            
            const response = await fetch(endpoint);
            
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const data = await response.json();
            
            if (data.status === 'success') {
                displayProjectResults(data);
            } else {
                showProjectError(data.message || 'An error occurred while checking.');
            }
        } catch (error) {
            console.error('Project search error:', error);
            showProjectError('An error occurred while checking. Please try again.');
        } finally {
            showProjectLoading(false);
        }
    });

    // Display contact search results
    function displayContactResults(results) {
        contactResultsSection.classList.add('active');
        
        if (results.length === 0) {
            contactResultsContent.innerHTML = '<div class="no-results">No results found</div>';
            return;
        }

        const tableHTML = `
            <table class="results-table">
                <thead>
                    <tr>
                        <th>Phone Number</th>
                        <th>Company</th>
                        <th>First Name</th>
                        <th>Last Name</th>
                        <th>Details</th>
                    </tr>
                </thead>
                <tbody>
                    ${results.map((contact, index) => `
                        <tr class="${index % 2 === 0 ? 'row-even' : 'row-odd'}">
                            <td>${contact.mainPhone || ''}</td>
                            <td>${contact.company || ''}</td>
                            <td>${contact.firstName || ''}</td>
                            <td>${contact.lastName || ''}</td>
                            <td style="text-align: center;">
                                <a href="cdetail.asp?cid=${contact.pkCid}" class="details-link" title="View details">
                                    <svg class="details-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <line x1="12" y1="16" x2="12" y2="12"></line>
                                        <line x1="12" y1="8" x2="12.01" y2="8"></line>
                                    </svg>
                                </a>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        contactResultsContent.innerHTML = tableHTML;
    }

    // Display project search results
    function displayProjectResults(data) {
        projectResultsSection.classList.add('active');
        
        // Debug logging
        console.log('Project Search Results:', data);
        console.log('Number of results:', data.results.length);
        
        // Ensure we have the required data
        const campaign = data.campaign || '';
        const number = data.number || '';
        
        if (data.results.length === 0) {
            const notFoundHTML = `
                <div style="padding: 2rem; text-align: center;">
                    <h3 style="color: var(--warning-color); margin-bottom: 1rem;">
                        No records found for #${number} in ${campaign.toUpperCase()} database.
                    </h3>
                </div>
            `;
            projectResultsContent.innerHTML = notFoundHTML;
            return;
        }
        
        // Build responsive cards for call history
        console.log('Building cards for', data.results.length, 'records');
        
        // Map each record to a card
        const cards = data.results.map((record, index) => {
            console.log(`Creating card ${index + 1}:`, record);
            return `
                <div class="call-record-card ${index % 2 === 0 ? 'card-even' : 'card-odd'}" id="call-card-${index}" style="display: block; margin-bottom: 1rem;">
                    <div class="card-header">
                        <span class="card-title">Call Record #${index + 1}</span>
                        <span class="disposition-badge disposition-${record.disposition.toLowerCase()}">${record.disposition}</span>
                    </div>
                    <div class="card-body">
                        <div class="info-grid-compact">
                            <div class="info-item-compact">
                                <span class="info-label-compact">List ID</span>
                                <span class="info-value-compact">${record.listId || 'N/A'}</span>
                            </div>
                            <div class="info-item-compact">
                                <span class="info-label-compact">Call Date</span>
                                <span class="info-value-compact">${record.date || 'N/A'}</span>
                            </div>
                            <div class="info-item-compact">
                                <span class="info-label-compact">Total Dials</span>
                                <span class="info-value-compact">${record.totDials || '0'}</span>
                            </div>
                            <div class="info-item-compact">
                                <span class="info-label-compact">Lock Status</span>
                                <span class="info-value-compact">${record.lockStatus || 'N/A'}</span>
                            </div>
                            <div class="info-item-compact">
                                <span class="info-label-compact">Callback Date</span>
                                <span class="info-value-compact">${record.cbDate || 'N/A'}</span>
                            </div>
                            <div class="info-item-compact">
                                <span class="info-label-compact">TSR Agent</span>
                                <span class="info-value-compact">${record.tsr || 'N/A'}</span>
                            </div>
                            <div class="info-item-compact">
                                <span class="info-label-compact">TVAL</span>
                                <span class="info-value-compact">${record.tval || '0'}</span>
                            </div>
                            <div class="info-item-compact">
                                <span class="info-label-compact">HTVAL</span>
                                <span class="info-value-compact">${record.htval || '0'}</span>
                            </div>
                            <div class="info-item-compact">
                                <span class="info-label-compact">HVAL</span>
                                <span class="info-value-compact">${record.hval || '0'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        console.log('Generated', cards.length, 'card elements');
        
        const cardsHTML = `
            <div style="padding: 1rem;">
                <h3 style="color: var(--success-color); margin-bottom: 1.5rem; text-align: center;">
                    Search Results for #${number} in ${campaign.toUpperCase()} database (${data.results.length} record${data.results.length !== 1 ? 's' : ''} found)
                </h3>
                <div class="call-history-cards">
                    ${cards.join('')}
                </div>
            </div>
        `;
        
        console.log('Setting innerHTML...');
        projectResultsContent.innerHTML = cardsHTML;
        console.log('Cards should now be visible');
        
        // Debug: Check how many cards are actually in the DOM
        setTimeout(() => {
            const renderedCards = document.querySelectorAll('.call-record-card');
            console.log('Number of cards in DOM:', renderedCards.length);
            renderedCards.forEach((card, i) => {
                console.log(`Card ${i + 1} visibility:`, {
                    id: card.id,
                    display: window.getComputedStyle(card).display,
                    visibility: window.getComputedStyle(card).visibility,
                    height: card.offsetHeight
                });
            });
        }, 100);
    }

    // Contact search loading indicator
    function showContactLoading(show) {
        if (show) {
            contactResultsSection.classList.add('active');
            contactLoading.classList.add('active');
            contactResultsContent.innerHTML = '';
        } else {
            contactLoading.classList.remove('active');
        }
    }

    // Project search loading indicator
    function showProjectLoading(show) {
        if (show) {
            projectResultsSection.classList.add('active');
            projectLoading.classList.add('active');
            projectResultsContent.innerHTML = '';
        } else {
            projectLoading.classList.remove('active');
        }
    }

    // Show contact error message
    function showContactError(message) {
        contactErrorMessage.textContent = message;
        contactErrorMessage.classList.add('active');
        contactResultsSection.classList.remove('active');
    }

    // Show project error message
    function showProjectError(message) {
        projectErrorMessage.textContent = message;
        projectErrorMessage.classList.add('active');
        projectResultsSection.classList.remove('active');
    }

    // Hide contact error message
    function hideContactError() {
        contactErrorMessage.classList.remove('active');
    }

    // Hide project error message
    function hideProjectError() {
        projectErrorMessage.classList.remove('active');
    }

    // Format phone number input
    document.getElementById('txtNumber').addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });

    // Convert campaign type to uppercase
    document.getElementById('txtCtype').addEventListener('input', function(e) {
        e.target.value = e.target.value.toUpperCase();
    });
});

// Helper function to handle errors
function handleApiError(error) {
    console.error('API Error:', error);
    if (error.message.includes('Failed to fetch')) {
        return 'Unable to connect to the server. Please check your connection and try again.';
    }
    return 'An unexpected error occurred. Please try again later.';
}