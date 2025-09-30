// Orientations JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeOrientations();
});

// Orientations data structure - organized by province
const orientationsData = {
    'NB': {
        name: 'New Brunswick',
        campaigns: [
            {
                name: 'NBPA',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/nbpa/orientations/bnbpa.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/nbpa/orientations/rnbpa.pdf' }
                ]
            },
            {
                name: 'NBCL',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/nbcl/orientations/bnbcl.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/nbcl/orientations/rnbcl.pdf' }
                ]
            },
            {
                name: 'NBFC',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/nbfc/orientations/bnbfc.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/nbfc/orientations/rnbfc.pdf' }
                ]
            }
        ]
    },
    'NS': {
        name: 'Nova Scotia',
        campaigns: [
            {
                name: 'NSUC',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/nsuc/orientations/bnsuc.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/nsuc/orientations/rnsuc.pdf' }
                ]
            },
            {
                name: 'NSCL',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/nscl/orientations/bnscl.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/nscl/orientations/rnscl.pdf' }
                ]
            },
            {
                name: 'PANS',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/pans/orientations/bpans.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/pans/orientations/rpans.pdf' }
                ]
            },
            {
                name: 'NSGS',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/nsgs/orientations/bnsgs.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/nsgs/orientations/rnsgs.pdf' }
                ]
            }
        ]
    },
    'NL': {
        name: 'Newfoundland & Labrador',
        campaigns: [
            {
                name: 'NLCP',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/nlcp/orientations/bnlcp.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/nlcp/orientations/rnlcp.pdf' }
                ]
            },
            {
                name: 'NLCL',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/nlcl/orientations/bnlcl.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/nlcl/orientations/rnlcl.pdf' }
                ]
            },
            {
                name: 'RNCA',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/rnca/orientations/brnca.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/rnca/orientations/rrnca.pdf' }
                ]
            }
        ]
    },
    'PEI': {
        name: 'Prince Edward Island',
        campaigns: [
            {
                name: 'PEUC',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/peuc/orientations/bpeuc.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/peuc/orientations/rpeuc.pdf' }
                ]
            },
            {
                name: 'PECL',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/pecl/orientations/bpecl.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/pecl/orientations/rpecl.pdf' }
                ]
            },
            {
                name: 'PEPA',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/pepa/orientations/bpepa.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/pepa/orientations/rpepa.pdf' }
                ]
            }
        ]
    },
    'BC': {
        name: 'British Columbia',
        campaigns: [
            {
                name: 'BCCL',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/bccl/orientations/bbccl.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/bccl/orientations/rbccl.pdf' }
                ]
            }
        ]
    },
    'SK': {
        name: 'Saskatchewan',
        campaigns: [
            {
                name: 'SKCL',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/skcl/orientations/bskcl.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/skcl/orientations/rskcl.pdf' }
                ]
            },
            {
                name: 'SKPA',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/skpa/orientations/bskpa.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/skpa/orientations/rskpa.pdf' }
                ]
            }
        ]
    },
    'AB': {
        name: 'Alberta',
        campaigns: [
            {
                name: 'ABCL',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/abcl/orientations/babcl.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/abcl/orientations/rabcl.pdf' }
                ]
            }
        ]
    },
    'MB': {
        name: 'Manitoba',
        campaigns: [
            {
                name: 'MBCL',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/mbcl/orientations/bmbcl.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/mbcl/orientations/rmbcl.pdf' }
                ]
            }
        ]
    },
    'ON': {
        name: 'Ontario',
        campaigns: [
            {
                name: 'ONCL',
                types: [
                    { type: 'BUS', file: 'docs/ratesheets/oncl/orientations/boncl.pdf' },
                    { type: 'RES', file: 'docs/ratesheets/oncl/orientations/roncl.pdf' }
                ]
            }
        ]
    }
};

function initializeOrientations() {
    // Load mega menu
    if (typeof loadMegaMenu === 'function') {
        loadMegaMenu();
    }
    
    // Build province list
    buildProvinceList();
    
    // Set up event listeners
    setupEventListeners();
    
    // Check URL for document parameter
    const urlParams = new URLSearchParams(window.location.search);
    const province = urlParams.get('province');
    const campaign = urlParams.get('campaign');
    const type = urlParams.get('type');
    
    if (province && campaign && type) {
        // Expand province and select document
        expandProvince(province);
        const campaignData = orientationsData[province]?.campaigns.find(c => c.name === campaign);
        if (campaignData) {
            const typeData = campaignData.types.find(t => t.type === type);
            if (typeData) {
                selectDocument(null, province, campaign, type, typeData.file);
            }
        }
    }
}

function buildProvinceList() {
    const provinceList = document.getElementById('provinceList');
    let html = '';
    
    Object.entries(orientationsData).forEach(([provinceCode, provinceData]) => {
        html += `
            <div class="province-section" data-province="${provinceCode}">
                <div class="province-header" onclick="toggleProvince('${provinceCode}')">
                    <span>${provinceData.name}</span>
                    <svg class="province-arrow" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z"/>
                    </svg>
                </div>
                <div class="document-list">
        `;
        
        // Build campaigns with types
        provinceData.campaigns.forEach(campaign => {
            html += `
                <div class="campaign-item has-submenu" onclick="toggleCampaignSubmenu(event, '${provinceCode}', '${campaign.name}');">
                    <svg class="document-icon" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z"/>
                    </svg>
                    ${campaign.name}
                    <svg style="width: 16px; height: 16px; margin-left: auto;" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z"/>
                    </svg>
                </div>
                <div class="campaign-submenu" id="submenu-${provinceCode}-${campaign.name}" style="display: none;">
            `;
            
            campaign.types.forEach(typeDoc => {
                html += `
                    <a href="#" class="submenu-item" onclick="selectDocument(event, '${provinceCode}', '${campaign.name}', '${typeDoc.type}', '${typeDoc.file}'); return false;">
                        <svg class="document-icon" viewBox="0 0 24 24" style="width: 14px; height: 14px;">
                            <path fill="currentColor" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                        </svg>
                        ${typeDoc.type}
                    </a>
                `;
            });
            
            html += `</div>`;
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    provinceList.innerHTML = html;
}

function setupEventListeners() {
    // Panel toggle
    const panelToggle = document.getElementById('panelToggle');
    const provincePanel = document.getElementById('provincePanel');
    
    panelToggle.addEventListener('click', function() {
        provincePanel.classList.toggle('collapsed');
    });
}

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
        expandProvince(provinceCode);
    }
}

function expandProvince(provinceCode) {
    const section = document.querySelector(`[data-province="${provinceCode}"]`);
    if (section) {
        section.classList.add('expanded');
        section.querySelector('.province-header').classList.add('active');
    }
}

function selectDocument(event, provinceCode, campaignName, type, documentPath) {
    // Prevent default link behavior
    if (event) {
        event.preventDefault();
    }
    
    // Update active states
    document.querySelectorAll('.submenu-item').forEach(item => {
        item.classList.remove('active');
    });
    if (event && event.target) {
        const clickedItem = event.target.closest('.submenu-item');
        if (clickedItem) {
            clickedItem.classList.add('active');
        }
    }

    // Update header
    document.getElementById('documentTitle').textContent = `${campaignName} - ${type}`;
    document.getElementById('documentDescription').textContent = '';

    // Update URL without reload
    const newUrl = `${window.location.pathname}?province=${provinceCode}&campaign=${campaignName}&type=${type}`;
    window.history.pushState({ province: provinceCode, campaign: campaignName, type: type }, '', newUrl);

    // Load document using iframe - browser will use configured PDF handler (Adobe extension)
    document.getElementById('documentContent').innerHTML = `
        <iframe src="${documentPath}" class="document-frame"></iframe>
    `;
}

function toggleCampaignSubmenu(event, provinceCode, campaignName) {
    // Prevent event from bubbling to province toggle
    if (event) {
        event.stopPropagation();
    }
    
    const submenu = document.getElementById(`submenu-${provinceCode}-${campaignName}`);
    const campaignItem = event.target.closest('.campaign-item');
    
    if (submenu.style.display === 'none') {
        submenu.style.display = 'block';
        campaignItem.classList.add('expanded');
    } else {
        submenu.style.display = 'none';
        campaignItem.classList.remove('expanded');
    }
}

// Global functions for onclick handlers
window.toggleProvince = toggleProvince;
window.selectDocument = selectDocument;
window.toggleCampaignSubmenu = toggleCampaignSubmenu;