// Publications Simple with Adobe DC View SDK
// IMPORTANT: You need to set your Adobe Client ID below

const ADOBE_CLIENT_ID = "YOUR_CLIENT_ID_HERE"; // Replace with your actual Client ID

// Initialize Adobe DC View
let adobeDCView;

document.addEventListener('DOMContentLoaded', function() {
    // Load Adobe DC View SDK
    const script = document.createElement('script');
    script.src = 'https://documentservices.adobe.com/view-sdk/viewer.js';
    document.head.appendChild(script);
    
    // Initialize when SDK is ready
    document.addEventListener("adobe_dc_view_sdk.ready", function() {
        adobeDCView = new AdobeDC.View({
            clientId: ADOBE_CLIENT_ID,
            divId: "documentContent"
        });
        
        console.log('Adobe DC View SDK initialized');
        
        // Check if client ID is set
        if (ADOBE_CLIENT_ID === "YOUR_CLIENT_ID_HERE") {
            document.getElementById('documentContent').innerHTML = `
                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: white; border-radius: 8px; padding: 40px;">
                    <h2 style="color: #dc2626; margin-bottom: 20px;">Adobe Client ID Not Set</h2>
                    <p style="max-width: 600px; text-align: center; line-height: 1.6; color: #666;">
                        To use Adobe's PDF viewer, you need to:
                    </p>
                    <ol style="text-align: left; max-width: 600px; line-height: 1.8; color: #666;">
                        <li>Go to <a href="https://developer.adobe.com/console" target="_blank" style="color: #3b82f6;">Adobe Developer Console</a></li>
                        <li>Create a new project</li>
                        <li>Add PDF Embed API</li>
                        <li>Get your Client ID (API Key)</li>
                        <li>Edit publications-simple-adobe.js and replace YOUR_CLIENT_ID_HERE</li>
                        <li>Add your domain to the allowed list in Adobe Console</li>
                    </ol>
                    <p style="margin-top: 20px; padding: 15px; background: #f3f4f6; border-radius: 4px; color: #666;">
                        <strong>Note:</strong> The free tier includes 1000 document transactions per month.
                    </p>
                </div>
            `;
        }
    });
    
    initializePublications();
});

// Publications data structure - organized by province
const publicationsData = {
    'AB': {
        name: 'Alberta',
        campaigns: [
            {
                name: 'ABCL',
                years: [
                    { year: '2024', file: 'docs/ratesheets/ABCL/Ads/ABCL24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/ABCL/Ads/ABCL23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/ABCL/Ads/ABCL22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/ABCL/Ads/ABCL21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/ABCL/Ads/ABCL20.pdf' }
                ]
            }
        ]
    },
    'BC': {
        name: 'British Columbia',
        campaigns: [
            {
                name: 'BCCL',
                years: [
                    { year: '2024', file: 'docs/ratesheets/BCCL/Ads/BCCL24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/BCCL/Ads/BCCL23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/BCCL/Ads/BCCL22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/BCCL/Ads/BCCL21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/BCCL/Ads/BCCL20.pdf' }
                ]
            }
        ]
    },
    'MB': {
        name: 'Manitoba',
        campaigns: [
            {
                name: 'MBCL',
                years: [
                    { year: '2024', file: 'docs/ratesheets/MBCL/Ads/MBCL24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/MBCL/Ads/MBCL23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/MBCL/Ads/MBCL22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/MBCL/Ads/MBCL21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/MBCL/Ads/MBCL20.pdf' }
                ]
            }
        ]
    },
    'NB': {
        name: 'New Brunswick',
        campaigns: [
            {
                name: 'NBPA',
                years: [
                    { year: '2024', file: 'docs/ratesheets/NBPA/ADS/NBPA24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/NBPA/ADS/NBPA23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NBPA/ADS/NBPA22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NBPA/ADS/NBPA21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NBPA/ADS/NBPA20.pdf' }
                ]
            },
            {
                name: 'NBCL',
                years: [
                    { year: '2024', file: 'docs/ratesheets/NBCL/ADS/NBCL24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/NBCL/ADS/NBCL23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NBCL/ADS/NBCL22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NBCL/ADS/NBCL21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NBCL/ADS/NBCL20.pdf' }
                ]
            },
            {
                name: 'NBFC',
                years: [
                    { year: '2024', file: 'docs/ratesheets/NBFC/ADS/NBFC24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/NBFC/ADS/NBFC23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NBFC/ADS/NBFC22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NBFC/ADS/NBFC21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NBFC/ADS/NBFC20.pdf' }
                ]
            },
            {
                name: 'NBCP',
                years: [
                    { year: '2022', file: 'docs/ratesheets/nbcp/ads/nbcp22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/nbcp/ads/nbcp21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/nbcp/ads/nbcp20.pdf' }
                ]
            },
            {
                name: 'NBMH',
                years: [
                    { year: '2023', file: 'docs/ratesheets/nbmh/ads/nbmh23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/nbmh/ads/nbmh22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/nbmh/ads/nbmh21.pdf' }
                ]
            }
        ]
    },
    'NL': {
        name: 'Newfoundland & Labrador',
        campaigns: [
            {
                name: 'RNCA',
                years: [
                    { year: '2024', file: 'docs/ratesheets/RNCA/ADS/RNCA24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/RNCA/ADS/RNCA23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/RNCA/ADS/RNCA22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/RNCA/ADS/RNCA21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/RNCA/ADS/RNCA20.pdf' }
                ]
            },
            {
                name: 'NLCL',
                years: [
                    { year: '2024', file: 'docs/ratesheets/NLCL/ADS/2024.pdf' },
                    { year: '2023', file: 'docs/ratesheets/NLCL/ADS/2023.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NLCL/ADS/2022.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NLCL/ADS/2021.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NLCL/ADS/2020.pdf' }
                ]
            },
            {
                name: 'NLCP',
                years: [
                    { year: '2023', file: 'docs/ratesheets/NLCP/ADS/NLCP23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NLCP/ADS/NLCP22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NLCP/ADS/NLCP21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NLCP/ADS/NLCP20.pdf' }
                ]
            }
        ]
    },
    'NS': {
        name: 'Nova Scotia',
        campaigns: [
            {
                name: 'PANS',
                years: [
                    { year: '2024', file: 'docs/ratesheets/PANS/ADS/PANS24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/PANS/ADS/PANS23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/PANS/ADS/PANS22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/PANS/ADS/PANS21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/PANS/ADS/PANS20.pdf' }
                ]
            },
            {
                name: 'NSCL',
                years: [
                    { year: '2024', file: 'docs/ratesheets/NSCL/Ads/NSCL24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/NSCL/Ads/NSCL23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NSCL/Ads/NSCL22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NSCL/Ads/NSCL21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NSCL/Ads/NSCL20.pdf' }
                ]
            },
            {
                name: 'NSGS',
                years: [
                    { year: '2024', file: 'docs/ratesheets/NSGS/Ads/NSGS24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/NSGS/Ads/NSGS23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NSGS/Ads/NSGS22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NSGS/Ads/NSGS21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NSGS/Ads/NSGS20.pdf' }
                ]
            },
            {
                name: 'NSUC',
                years: [
                    { year: '2023', file: 'docs/ratesheets/NSUC/Ads/NSUC23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NSUC/Ads/NSUC22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NSUC/Ads/NSUC21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NSUC/Ads/NSUC20.pdf' }
                ]
            }
        ]
    },
    'ON': {
        name: 'Ontario',
        campaigns: [
            {
                name: 'ONCL',
                years: [
                    { year: '2023', file: 'docs/ratesheets/oncl/ads/oncl23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/oncl/ads/oncl22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/oncl/ads/oncl21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/oncl/ads/oncl20.pdf' }
                ]
            }
        ]
    },
    'PE': {
        name: 'Prince Edward Island',
        campaigns: [
            {
                name: 'PECL',
                years: [
                    { year: '2024', file: 'docs/ratesheets/pecl/ads/PECL24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/pecl/ads/PECL23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/pecl/ads/PECL22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/pecl/ads/PECL21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/pecl/ads/PECL20.pdf' }
                ]
            },
            {
                name: 'PEPA',
                years: [
                    { year: '2024', file: 'docs/ratesheets/pepa/ads/pepa24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/pepa/ads/pepa23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/pepa/ads/pepa22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/pepa/ads/pepa21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/pepa/ads/pepa20.pdf' }
                ]
            },
            {
                name: 'PEUC',
                years: [
                    { year: '2023', file: 'docs/ratesheets/peUC/ads/PEUC23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/peUC/ads/PEUC22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/peUC/ads/PEUC21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/peUC/ads/PEUC20.pdf' }
                ]
            }
        ]
    },
    'SK': {
        name: 'Saskatchewan',
        campaigns: [
            {
                name: 'SKCL',
                years: [
                    { year: '2023', file: 'docs/ratesheets/skcl/ads/skcl23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/skcl/ads/skcl22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/skcl/ads/skcl21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/skcl/ads/skcl20.pdf' }
                ]
            },
            {
                name: 'SKPA',
                years: [
                    { year: '2024', file: 'docs/ratesheets/SKPA/Ads/SKPA24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/SKPA/Ads/SKPA23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/SKPA/Ads/SKPA22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/SKPA/Ads/SKPA21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/SKPA/Ads/SKPA20.pdf' }
                ]
            }
        ]
    },
    'Other': {
        name: 'Other Publications',
        campaigns: [
            {
                name: 'REGA',
                years: [
                    { year: '2018', file: 'docs/ratesheets/REGA/ADS/REGA18.pdf' },
                    { year: '2017', file: 'docs/ratesheets/REGA/ADS/REGA17.pdf' },
                    { year: '2016', file: 'docs/ratesheets/REGA/ADS/REGA16.pdf' },
                    { year: '2015', file: 'docs/ratesheets/REGA/ADS/REGA15.pdf' },
                    { year: '2014', file: 'docs/ratesheets/REGA/ADS/REGA14.pdf' }
                ]
            }
        ]
    }
};

function initializePublications() {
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
    const doc = urlParams.get('doc');
    
    if (province && doc) {
        // Expand province and select document
        expandProvince(province);
        const provinceData = publicationsData[province];
        if (provinceData) {
            provinceData.campaigns.forEach(campaign => {
                campaign.years.forEach(yearDoc => {
                    const docName = `${campaign.name} ${yearDoc.year}`;
                    if (docName === doc) {
                        selectDocument(null, province, docName, yearDoc.file);
                    }
                });
            });
        }
    }
}

function buildProvinceList() {
    const provinceList = document.getElementById('provinceList');
    let html = '';
    
    Object.entries(publicationsData).forEach(([provinceCode, provinceData]) => {
        html += `
            <div class="province-section" data-province="${provinceCode}">
                <div class="province-header" onclick="toggleProvince('${provinceCode}')">
                    <span>${provinceData.name}</span>
                    <svg class="province-arrow" viewBox="0 0 24 24">
                        <path d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z"/>
                    </svg>
                </div>
                <div class="document-list">
        `;
        
        // Build campaigns with years
        provinceData.campaigns.forEach(campaign => {
            if (campaign.years && campaign.years.length > 0) {
                // Campaign with submenu
                html += `
                    <div class="campaign-item has-submenu" onclick="toggleCampaignSubmenu(event, '${provinceCode}', '${campaign.name}');">
                        <svg class="document-icon" viewBox="0 0 24 24">
                            <path d="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z"/>
                        </svg>
                        ${campaign.name}
                        <svg style="width: 16px; height: 16px; margin-left: auto;" viewBox="0 0 24 24">
                            <path d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z"/>
                        </svg>
                    </div>
                    <div class="campaign-submenu" id="submenu-${provinceCode}-${campaign.name}" style="display: none;">
                `;
                
                campaign.years.forEach(yearDoc => {
                    html += `
                        <a href="#" class="submenu-item" onclick="selectDocument(event, '${provinceCode}', '${campaign.name} ${yearDoc.year}', '${yearDoc.file}'); return false;">
                            <svg class="document-icon" viewBox="0 0 24 24" style="width: 14px; height: 14px;">
                                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                            </svg>
                            ${yearDoc.year}
                        </a>
                    `;
                });
                
                html += `</div>`;
            }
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

function selectDocument(event, provinceCode, documentName, documentPath) {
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
    document.getElementById('documentTitle').textContent = documentName;
    document.getElementById('documentDescription').textContent = '';

    // Update URL without reload
    const newUrl = `${window.location.pathname}?province=${provinceCode}&doc=${encodeURIComponent(documentName)}`;
    window.history.pushState({ province: provinceCode, doc: documentName }, '', newUrl);

    // Load document using Adobe DC View SDK
    if (adobeDCView && ADOBE_CLIENT_ID !== "YOUR_CLIENT_ID_HERE") {
        // Clear the container
        document.getElementById('documentContent').innerHTML = '';
        
        // Convert relative URL to absolute URL
        const absoluteUrl = new URL(documentPath, window.location.href).href;
        
        try {
            adobeDCView.previewFile({
                content: {
                    location: {
                        url: absoluteUrl
                    }
                },
                metaData: {
                    fileName: documentName + ".pdf"
                }
            }, {
                embedMode: "SIZED_CONTAINER",
                showDownloadPDF: true,
                showPrintPDF: true,
                showLeftHandPanel: true,
                showAnnotationTools: false,
                showFullScreen: true
            });
            
            console.log('Loading PDF with Adobe DC View:', absoluteUrl);
        } catch (error) {
            console.error('Error loading PDF:', error);
            document.getElementById('documentContent').innerHTML = `
                <div class="empty-state">
                    <h3>Error Loading PDF</h3>
                    <p>${error.message}</p>
                    <p style="margin-top: 20px;">
                        <a href="${documentPath}" target="_blank" style="color: #3b82f6;">
                            Open PDF in new tab
                        </a>
                    </p>
                </div>
            `;
        }
    } else {
        // Fallback to embed tag if Adobe DC View is not available
        document.getElementById('documentContent').innerHTML = `
            <embed src="${documentPath}" type="application/pdf" class="document-frame" />
        `;
    }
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