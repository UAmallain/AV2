// Rates Modern JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeRates();
});

// Rates data structure - organized by province
const ratesData = {
    'AB': {
        name: 'Alberta',
        campaigns: [
            { name: 'ABCL', file: '/tsr/av2/docs/ratesheets/abcl/ratesheet.pdf' }
        ]
    },
    'BC': {
        name: 'British Columbia',
        campaigns: [
            { name: 'BCCL', file: '/tsr/av2/docs/ratesheets/bccl/letter&rates.pdf' }
        ]
    },
    'MB': {
        name: 'Manitoba',
        campaigns: [
            { name: 'MBCL', file: '/tsr/av2/docs/ratesheets/MBCL/Rates09.pdf' }
        ]
    },
    'NB': {
        name: 'New Brunswick',
        campaigns: [
            { name: 'NBPA', file: '/tsr/av2/docs/ratesheets/nbpa/nbpa_rates.pdf' },
            { name: 'NBCL', file: '/tsr/av2/docs/ratesheets/nbcl/letter%20&%20rate%20sheet%20-en.pdf' },
            { name: 'NBFC', file: '/tsr/av2/docs/ratesheets/nbfc/nbfc_rates.pdf' }
        ]
    },
    'NL': {
        name: 'Newfoundland & Labrador',
        campaigns: [
            { name: 'NLCP', file: '/tsr/av2/docs/ratesheets/nlcp/nlcp_rates.pdf' },
            { name: 'NLCL', file: '/tsr/av2/docs/ratesheets/nlcl/rates.pdf' },
            { name: 'RNCA', file: '/tsr/av2/docs/ratesheets/rnca/rnca_rates.pdf' },
            { name: 'NLFF', file: '/tsr/av2/docs/ratesheets/NLFF/rates.pdf' }
        ]
    },
    'NS': {
        name: 'Nova Scotia',
        campaigns: [
            { name: 'NSCL', file: '/tsr/av2/docs/ratesheets/nscl/rates.pdf' },
            { name: 'PANS', file: '/tsr/av2/docs/ratesheets/pans/rates.pdf' },
            { name: 'NSGS', file: '/tsr/av2/docs/ratesheets/nsgs/Rate%20Sheet.pdf' },
            { name: 'NSUC', file: '/tsr/av2/docs/ratesheets/nsuc/rates.pdf' }
        ]
    },
    'PE': {
        name: 'Prince Edward Island',
        campaigns: [
            { name: 'PECL', file: '/tsr/av2/docs/ratesheets/pecl/letter%20&%20rate%20sheet.pdf' },
            { name: 'PEPA', file: '/tsr/av2/docs/ratesheets/pepa/rates04.pdf' },
            { name: 'PEUC', file: '/tsr/av2/docs/ratesheets/peuc/rates.pdf' }
        ]
    },
    'SK': {
        name: 'Saskatchewan',
        campaigns: [
            { name: 'SKCL', file: '/tsr/av2/docs/ratesheets/skcl/rates.pdf' },
            { name: 'SKPA', file: '/tsr/av2/docs/ratesheets/skpa/rates.pdf' }
        ]
    },
    'ON': {
        name: 'Ontario',
        campaigns: [
            { name: 'ONCL', file: '/tsr/av2/docs/ratesheets/oncl/rates.pdf' }
        ]
    }
};

// Initialize rates
function initializeRates() {
    loadMegaMenu();
    setupPanelToggle();
    renderProvinceList();
}

// Set up panel toggle
function setupPanelToggle() {
    const panelToggle = document.getElementById('panelToggle');
    const provincePanel = document.querySelector('.province-panel');
    
    if (panelToggle) {
        panelToggle.addEventListener('click', function() {
            provincePanel.classList.toggle('collapsed');
        });
    }
}

// Render province list from data
function renderProvinceList() {
    const provinceListElement = document.getElementById('provinceList');
    if (!provinceListElement) return;
    
    provinceListElement.innerHTML = '';
    
    // Create province sections
    Object.entries(ratesData).forEach(([provinceCode, provinceData]) => {
        // Create province section
        const provinceSection = document.createElement('div');
        provinceSection.className = 'province-section';
        provinceSection.setAttribute('data-province', provinceCode);
        
        // Create province header
        const provinceHeader = document.createElement('div');
        provinceHeader.className = 'province-header';
        provinceHeader.onclick = () => toggleProvince(provinceCode);
        provinceHeader.innerHTML = `
            <span>${provinceData.name}</span>
            <svg class="province-arrow" viewBox="0 0 24 24">
                <path fill="currentColor" d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z"/>
            </svg>
        `;
        
        // Create campaign list
        const campaignList = document.createElement('div');
        campaignList.className = 'campaign-list';
        
        // Add campaigns
        provinceData.campaigns.forEach(campaign => {
            const campaignLink = document.createElement('a');
            campaignLink.href = '#';
            campaignLink.className = 'campaign-item';
            campaignLink.textContent = campaign.name;
            campaignLink.onclick = (e) => {
                e.preventDefault();
                selectCampaign(provinceCode, campaign.name, campaign.file);
            };
            campaignList.appendChild(campaignLink);
        });
        
        provinceSection.appendChild(provinceHeader);
        provinceSection.appendChild(campaignList);
        provinceListElement.appendChild(provinceSection);
    });
}

// Current selections
let currentProvince = null;
let currentCampaign = null;

// Toggle province expansion
function toggleProvince(provinceCode) {
    const section = document.querySelector(`[data-province="${provinceCode}"]`);
    const wasExpanded = section.classList.contains('expanded');
    
    // Collapse all provinces
    document.querySelectorAll('.province-section').forEach(s => {
        s.classList.remove('expanded');
        s.querySelector('.province-header').classList.remove('active');
    });
    
    // Expand clicked province if it wasn't already expanded
    if (!wasExpanded) {
        section.classList.add('expanded');
        section.querySelector('.province-header').classList.add('active');
        currentProvince = provinceCode;
    } else {
        currentProvince = null;
    }
}

// Select campaign
function selectCampaign(provinceCode, campaignName, pdfUrl) {
    currentCampaign = campaignName;
    
    // Update active states
    document.querySelectorAll('.campaign-item').forEach(item => {
        item.classList.remove('active');
    });
    if (event && event.target) {
        event.target.classList.add('active');
    }

    // Update header
    const provinceName = ratesData[provinceCode].name;
    document.getElementById('ratesheetTitle').textContent = `${campaignName} - ${provinceName}`;
    document.getElementById('ratesheetDescription').textContent = 'Viewing ratesheet document';

    // Load PDF directly from web path
    document.getElementById('pdfContent').innerHTML = `<iframe src="${pdfUrl}" class="pdf-frame"></iframe>`;
}