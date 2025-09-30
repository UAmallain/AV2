// Publications JavaScript with Enhanced PDF Viewer and Continuous Scroll
document.addEventListener('DOMContentLoaded', function() {
    // Set PDF.js worker
    if (typeof pdfjsLib !== 'undefined') {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
    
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
            },
            {
                name: 'MBWW',
                years: []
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
                    { year: '2024', file: 'docs/ratesheets/NLCP/ads/NLCP24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/NLCP/ads/NLCP23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NLCP/ads/NLCP22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NLCP/ads/NLCP21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NLCP/ads/NLCP20.pdf' }
                ]
            },
            {
                name: 'NLFF',
                years: [
                    { year: '2019', file: 'docs/ratesheets/NLFF/ads/NLFF19.pdf' },
                    { year: '2018', file: 'docs/ratesheets/NLFF/ads/NLFF18.pdf' },
                    { year: '2017', file: 'docs/ratesheets/NLFF/ads/NLFF17.pdf' }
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
                    { year: '2020', file: 'docs/ratesheets/oncl/ads/oncl20.pdf' },
                    { year: '2019', file: 'docs/ratesheets/oncl/ads/oncl19.pdf' }
                ]
            },
            {
                name: 'ONWW',
                years: []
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
                    { year: '2024', file: 'docs/ratesheets/peUC/ads/PEUC24.pdf' },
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
                    { year: '2020', file: 'docs/ratesheets/skcl/ads/skcl20.pdf' },
                    { year: '2019', file: 'docs/ratesheets/skcl/ads/skcl19.pdf' }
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

// PDF viewer state
let pdfDoc = null;
let currentPdfUrl = null;
let scale = 1;
let pageCanvases = [];
let currentPage = 1;
let isRenderingPages = false;
let isZooming = false;

// Snapshot tool state
let isSnapshotMode = false;
let isSelecting = false;
let startX, startY, endX, endY;
let selectedCanvas = null;

// Create a container for all pages
let pagesContainer = null;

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
                        <path style="fill: #3b82f6 !important;" d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z"/>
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
                            <path style="fill: #3b82f6 !important;" d="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z"/>
                        </svg>
                        ${campaign.name}
                        <svg style="width: 16px; height: 16px; margin-left: auto;" viewBox="0 0 24 24">
                            <path style="fill: #3b82f6 !important;" d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z"/>
                        </svg>
                    </div>
                    <div class="campaign-submenu" id="submenu-${provinceCode}-${campaign.name}" style="display: none;">
                `;
                
                campaign.years.forEach(yearDoc => {
                    html += `
                        <a href="#" class="submenu-item" onclick="selectDocument(event, '${provinceCode}', '${campaign.name} ${yearDoc.year}', '${yearDoc.file}'); return false;">
                            <svg class="document-icon" viewBox="0 0 24 24" style="width: 14px; height: 14px;">
                                <path style="fill: #3b82f6 !important;" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                            </svg>
                            ${yearDoc.year}
                        </a>
                    `;
                });
                
                html += `</div>`;
            } else {
                // Campaign without years
                html += `
                    <div class="document-item disabled">
                        <svg class="document-icon" viewBox="0 0 24 24">
                            <path style="fill: #3b82f6 !important;" d="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z"/>
                        </svg>
                        ${campaign.name}
                    </div>
                `;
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

    // Check if PDF.js is available
    if (typeof pdfjsLib !== 'undefined') {
        // Load document with enhanced PDF viewer
        loadPDFWithEnhancedViewer(documentPath);
    } else {
        // Fallback to iframe
        document.getElementById('documentContent').innerHTML = `
            <iframe src="${documentPath}" class="document-frame"></iframe>
        `;
    }
}

function loadPDFWithEnhancedViewer(documentPath) {
    // Create enhanced PDF viewer structure
    const documentContent = document.getElementById('documentContent');
    
    // Remove the empty-state class that interferes with SVG styling
    documentContent.classList.remove('empty-state');
    
    // Ensure the documentContent has proper height and overflow
    documentContent.style.height = '100%';
    documentContent.style.overflow = 'hidden';
    
    documentContent.innerHTML = `
        <div style="height: 100%; display: flex; flex-direction: column;">
            <!-- PDF toolbar -->
            <div class="pdf-toolbar" style="background: #f9fafb; border-bottom: 1px solid #e5e7eb; padding: 0.75rem 1rem; display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;">
                <div class="toolbar-group page-navigation" style="display: flex; align-items: center; gap: 0.5rem;">
                    <button class="toolbar-button" id="homePageBtn" title="First Page (Home)" style="background: transparent; border: 1px solid #d1d5db; color: #3b82f6; padding: 0; cursor: pointer; border-radius: 50%; width: 32px; display: flex; align-items: center; justify-content: center; gap: 0.375rem; font-size: 0.875rem; height: 32px; line-height: 1; box-sizing: border-box;">
                        <svg style="width: 20px; height: 20px; display: block; flex-shrink: 0; margin: 0;" viewBox="0 0 24 24" fill="#3b82f6">
                            <path d="M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z"/>
                        </svg>
                    </button>
                    <button class="toolbar-button" id="prevPageBtn" title="Previous Page" style="background: transparent; border: 1px solid #d1d5db; color: #3b82f6; padding: 0; cursor: pointer; border-radius: 50%; width: 32px; display: flex; align-items: center; justify-content: center; gap: 0.375rem; font-size: 0.875rem; height: 32px; line-height: 1; box-sizing: border-box;">
                        <svg style="width: 20px; height: 20px; display: block; flex-shrink: 0; margin: 0;" viewBox="0 0 24 24" fill="#3b82f6">
                            <path d="M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z"/>
                        </svg>
                    </button>
                    <input type="number" class="page-input" id="pageNum" value="1" min="1" style="width: 70px; padding: 0.25rem 0.5rem; border: 1px solid #d1d5db; background: white; text-align: center; border-radius: 4px; font-size: 0.875rem; height: 32px; box-sizing: border-box;">
                    <span style="font-size: 0.875rem; color: #3b82f6;">of <span id="pageCount">0</span></span>
                    <button class="toolbar-button" id="nextPageBtn" title="Next Page" style="background: transparent; border: 1px solid #d1d5db; color: #3b82f6; padding: 0; cursor: pointer; border-radius: 50%; width: 32px; display: flex; align-items: center; justify-content: center; gap: 0.375rem; font-size: 0.875rem; height: 32px; line-height: 1; box-sizing: border-box;">
                        <svg style="width: 20px; height: 20px; display: block; flex-shrink: 0; margin: 0;" viewBox="0 0 24 24" fill="#3b82f6">
                            <path d="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z"/>
                        </svg>
                    </button>
                </div>
                
                <div class="toolbar-separator" style="width: 1px; height: 20px; background: #e5e7eb; align-self: center;"></div>
                
                <div class="toolbar-group" style="display: flex; align-items: center; gap: 0.5rem;">
                    <button class="toolbar-button" id="zoomOutBtn" title="Zoom Out" style="background: transparent; border: 1px solid #d1d5db; color: #3b82f6; padding: 0; cursor: pointer; border-radius: 50%; width: 32px; display: flex; align-items: center; justify-content: center; gap: 0.375rem; font-size: 0.875rem; height: 32px; line-height: 1; box-sizing: border-box;">
                        <svg style="width: 20px; height: 20px; display: block; flex-shrink: 0; margin: 0;" viewBox="0 0 24 24" fill="#3b82f6">
                            <path d="M19,13H5V11H19V13Z"/>
                        </svg>
                    </button>
                    <select class="zoom-select" id="zoomSelect" style="padding: 0.25rem 0.5rem; border: 1px solid #d1d5db; background: white; border-radius: 4px; cursor: pointer; font-size: 0.875rem; height: 32px; box-sizing: border-box;">
                        <option value="0.75">75%</option>
                        <option value="1" selected>100%</option>
                        <option value="1.25">125%</option>
                        <option value="1.5">150%</option>
                        <option value="1.75">175%</option>
                        <option value="2">200%</option>
                    </select>
                    <button class="toolbar-button" id="zoomInBtn" title="Zoom In" style="background: transparent; border: 1px solid #d1d5db; color: #3b82f6; padding: 0; cursor: pointer; border-radius: 50%; width: 32px; display: flex; align-items: center; justify-content: center; gap: 0.375rem; font-size: 0.875rem; height: 32px; line-height: 1; box-sizing: border-box;">
                        <svg style="width: 20px; height: 20px; display: block; flex-shrink: 0; margin: 0;" viewBox="0 0 24 24" fill="#3b82f6">
                            <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"/>
                        </svg>
                    </button>
                </div>
                
                <div class="toolbar-separator" style="width: 1px; height: 20px; background: #e5e7eb; align-self: center;"></div>
                
                <div class="toolbar-group" style="display: flex; align-items: center; gap: 0.5rem;">
                    <button class="toolbar-button" id="snapshotBtn" title="Snapshot Tool (Ctrl+S)" style="background: transparent; border: 1px solid #d1d5db; color: #3b82f6; padding: 0; cursor: pointer; border-radius: 50%; width: 32px; display: flex; align-items: center; justify-content: center; gap: 0.375rem; font-size: 0.875rem; height: 32px; line-height: 1; box-sizing: border-box;">
                        <svg style="width: 20px; height: 20px; display: block; flex-shrink: 0; margin: 0;" viewBox="0 0 24 24" fill="#3b82f6">
                            <path d="M4,4H7L9,2H15L17,4H20A2,2 0 0,1 22,6V18A2,2 0 0,1 20,20H4A2,2 0 0,1 2,18V6A2,2 0 0,1 4,4M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9Z"/>
                        </svg>
                    </button>
                    <button class="toolbar-button" id="printBtn" title="Print" style="background: transparent; border: 1px solid #d1d5db; color: #3b82f6; padding: 0; cursor: pointer; border-radius: 50%; width: 32px; display: flex; align-items: center; justify-content: center; gap: 0.375rem; font-size: 0.875rem; height: 32px; line-height: 1; box-sizing: border-box;">
                        <svg style="width: 20px; height: 20px; display: block; flex-shrink: 0; margin: 0;" viewBox="0 0 24 24" fill="#3b82f6">
                            <path d="M18,3H6V7H18M19,12A1,1 0 0,1 18,11A1,1 0 0,1 19,10A1,1 0 0,1 20,11A1,1 0 0,1 19,12M16,19H8V14H16M19,8H5A3,3 0 0,0 2,11V17H6V21H18V17H22V11A3,3 0 0,0 19,8Z"/>
                        </svg>
                    </button>
                    <button class="toolbar-button" id="downloadBtn" title="Download" style="background: transparent; border: 1px solid #d1d5db; color: #3b82f6; padding: 0; cursor: pointer; border-radius: 50%; width: 32px; display: flex; align-items: center; justify-content: center; gap: 0.375rem; font-size: 0.875rem; height: 32px; line-height: 1; box-sizing: border-box;">
                        <svg style="width: 20px; height: 20px; display: block; flex-shrink: 0; margin: 0;" viewBox="0 0 24 24" fill="#3b82f6">
                            <path d="M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z"/>
                        </svg>
                    </button>
                </div>
            </div>
            
            <!-- PDF container -->
            <div class="pdf-container" id="pdfContainer" style="flex: 1; overflow: auto; position: relative; background: #525659;">
                <div class="pdf-loading" id="loadingIndicator" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; z-index: 10;">
                    <div class="spinner" style="width: 40px; height: 40px; border: 3px solid #e5e7eb; border-top-color: #3b82f6; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 1rem;"></div>
                    <p style="color: white;">Loading PDF...</p>
                </div>
                <div id="pagesContainer" style="width: 100%; display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 20px; position: relative; z-index: 1;"></div>
                <div class="snapshot-overlay" id="snapshotOverlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 9999; cursor: crosshair; display: none; pointer-events: none;">
                    <div class="snapshot-selection" id="snapshotSelection" style="position: fixed; border: 2px dashed #3b82f6; background: rgba(59, 130, 246, 0.2); pointer-events: none; display: none;"></div>
                </div>
            </div>
        </div>
        
        <!-- Toast notification -->
        <div class="toast" id="toast" style="position: fixed; bottom: 20px; right: 20px; background: #1f2937; color: white; padding: 0.75rem 1.5rem; border-radius: 8px; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); transform: translateY(100px); opacity: 0; transition: all 0.3s; z-index: 2000;"></div>
        
        <style>
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
            
            .toolbar-button:hover {
                background: #f3f4f6 !important;
                border-color: #3b82f6 !important;
            }
            
            .toolbar-button:hover svg {
                fill: #3b82f6 !important;
            }
            
            .toolbar-button.active {
                background: #3b82f6 !important;
                color: white !important;
                border-color: #3b82f6 !important;
            }
            
            .toolbar-button.snapshot-active {
                background: #3b82f6 !important;
                color: white !important;
                animation: pulse 1.5s infinite;
            }
            
            @keyframes pulse {
                0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
                70% { box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
                100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
            }
            
            .snapshot-overlay.active {
                display: block !important;
                pointer-events: auto !important;
            }
            
            .toast.show {
                transform: translateY(0);
                opacity: 1;
            }
        </style>
    `;
    
    // Initialize the enhanced PDF viewer
    pagesContainer = document.getElementById('pagesContainer');
    setupPDFEventListeners();
    loadPDF(documentPath);
}

function setupPDFEventListeners() {
    // PDF control buttons
    const homeBtn = document.getElementById('homePageBtn');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const zoomInBtn = document.getElementById('zoomInBtn');
    const zoomOutBtn = document.getElementById('zoomOutBtn');
    const zoomSelect = document.getElementById('zoomSelect');
    const snapshotBtn = document.getElementById('snapshotBtn');
    const printBtn = document.getElementById('printBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const pageNumInput = document.getElementById('pageNum');
    const pdfContainer = document.getElementById('pdfContainer');
    const snapshotOverlay = document.getElementById('snapshotOverlay');
    
    if (homeBtn) homeBtn.addEventListener('click', () => {
        const pdfContainer = document.getElementById('pdfContainer');
        if (pdfContainer) {
            pdfContainer.scrollTop = 0;
        }
        scrollToPage(1);
    });
    if (prevBtn) prevBtn.addEventListener('click', onPrevPage);
    if (nextBtn) nextBtn.addEventListener('click', onNextPage);
    
    if (zoomInBtn) {
        zoomInBtn.addEventListener('click', () => {
            const currentIndex = zoomSelect.selectedIndex;
            if (currentIndex < zoomSelect.options.length - 1) {
                zoomSelect.selectedIndex = currentIndex + 1;
                handleZoom();
            }
        });
    }
    
    if (zoomOutBtn) {
        zoomOutBtn.addEventListener('click', () => {
            const currentIndex = zoomSelect.selectedIndex;
            if (currentIndex > 0) {
                zoomSelect.selectedIndex = currentIndex - 1;
                handleZoom();
            }
        });
    }
    
    if (zoomSelect) zoomSelect.addEventListener('change', handleZoom);
    if (snapshotBtn) snapshotBtn.addEventListener('click', toggleSnapshotMode);

    // Snapshot events
    if (snapshotOverlay) {
        snapshotOverlay.addEventListener('mousedown', function(e) {
            if (!isSnapshotMode) return;
            
            // Check if clicked on a canvas
            let clickedOnCanvas = false;
            const point = { x: e.clientX, y: e.clientY };
            
            for (const pc of pageCanvases) {
                const rect = pc.canvas.getBoundingClientRect();
                if (point.x >= rect.left && point.x <= rect.right &&
                    point.y >= rect.top && point.y <= rect.bottom) {
                    clickedOnCanvas = true;
                    break;
                }
            }
            
            if (clickedOnCanvas) {
                startSnapshot(e);
            } else {
                // Clicked outside any canvas - exit snapshot mode
                toggleSnapshotMode();
            }
        });
        
        snapshotOverlay.addEventListener('mousemove', updateSnapshot);
        snapshotOverlay.addEventListener('mouseup', endSnapshot);
        snapshotOverlay.addEventListener('mouseleave', function() {
            if (isSelecting) {
                isSelecting = false;
                const snapshotSelection = document.getElementById('snapshotSelection');
                if (snapshotSelection) snapshotSelection.style.display = 'none';
            }
        });
    }

    // Page number input
    if (pageNumInput) {
        pageNumInput.addEventListener('change', function() {
            const num = parseInt(this.value);
            if (num >= 1 && num <= pdfDoc.numPages) {
                scrollToPage(num);
            }
        });
    }

    // Print
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            if (currentPdfUrl) {
                window.open(currentPdfUrl + '#toolbar=0', '_blank');
            }
        });
    }

    // Download
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (currentPdfUrl) {
                const a = document.createElement('a');
                a.href = currentPdfUrl;
                a.download = currentPdfUrl.split('/').pop() || 'document.pdf';
                a.click();
            }
        });
    }

    // Add scroll listener for current page tracking
    if (pdfContainer) {
        pdfContainer.addEventListener('scroll', updateCurrentPage);
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Escape key to exit snapshot mode
        if (e.key === 'Escape' && isSnapshotMode) {
            e.preventDefault();
            toggleSnapshotMode();
            return;
        }
        
        if (!pdfDoc) return;
        
        if (e.key === 'PageUp' && !e.target.matches('input')) {
            e.preventDefault();
            onPrevPage();
        }
        if (e.key === 'PageDown' && !e.target.matches('input')) {
            e.preventDefault();
            onNextPage();
        }
        if ((e.key === '+' || e.key === '=') && !e.target.matches('input')) {
            e.preventDefault();
            if (zoomInBtn) zoomInBtn.click();
        }
        if (e.key === '-' && !e.target.matches('input')) {
            e.preventDefault();
            if (zoomOutBtn) zoomOutBtn.click();
        }
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            toggleSnapshotMode();
        }
    });
}

// Enhanced PDF.js Functions for continuous scroll
async function loadPDF(url) {
    const loadingIndicator = document.getElementById('loadingIndicator');
    if (loadingIndicator) loadingIndicator.style.display = 'block';
    
    currentPdfUrl = url;
    currentPage = 1;
    pageCanvases = [];
    
    // Clear previous pages
    if (pagesContainer) pagesContainer.innerHTML = '';
    
    try {
        const loadingTask = pdfjsLib.getDocument(url);
        pdfDoc = await loadingTask.promise;
        
        const pageCountSpan = document.getElementById('pageCount');
        const pageNumInput = document.getElementById('pageNum');
        
        if (pageCountSpan) pageCountSpan.textContent = pdfDoc.numPages;
        if (pageNumInput) pageNumInput.max = pdfDoc.numPages;
        
        // Render all pages
        await renderAllPages();
        
        if (loadingIndicator) loadingIndicator.style.display = 'none';
    } catch (error) {
        console.error('Error loading PDF:', error);
        showToast('Error loading PDF: ' + error.message);
        if (loadingIndicator) loadingIndicator.style.display = 'none';
    }
}

async function renderAllPages() {
    if (isRenderingPages || !pagesContainer) return;
    isRenderingPages = true;
    
    // Calculate scale to fit width
    const containerWidth = pagesContainer.parentElement.clientWidth - 40; // Subtract padding
    
    // Higher resolution multiplier for better quality
    const devicePixelRatio = window.devicePixelRatio || 1;
    const renderScale = 2; // Render at 2x resolution for crisp display
    
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        
        // Get initial viewport to calculate aspect ratio
        const initialViewport = page.getViewport({ scale: 1 });
        const fitWidthScale = containerWidth / initialViewport.width;
        
        // Apply zoom scale and render scale for high quality
        const finalScale = fitWidthScale * scale * renderScale;
        
        const viewport = page.getViewport({ scale: finalScale });
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set actual canvas size (high resolution)
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        // Set display size (CSS pixels)
        const displayWidth = viewport.width / renderScale;
        const displayHeight = viewport.height / renderScale;
        
        canvas.style.cssText = `background: white; box-shadow: 0 4px 8px rgba(0,0,0,0.1); margin-bottom: 20px; width: ${displayWidth}px; height: ${displayHeight}px; max-width: 100%;`;
        canvas.dataset.pageNum = pageNum;
        
        // Add page number label
        const pageLabel = document.createElement('div');
        pageLabel.style.cssText = 'text-align: center; color: #666; font-size: 0.875rem; margin-bottom: 8px;';
        pageLabel.textContent = `Page ${pageNum}`;
        
        const pageWrapper = document.createElement('div');
        pageWrapper.style.cssText = 'width: 100%; max-width: 100%; display: flex; flex-direction: column; align-items: center;';
        pageWrapper.appendChild(pageLabel);
        pageWrapper.appendChild(canvas);
        pagesContainer.appendChild(pageWrapper);
        
        pageCanvases.push({ canvas, page: pageNum });
        
        // Render the page at high resolution
        const renderContext = {
            canvasContext: ctx,
            viewport: viewport,
            enableWebGL: true,
            renderInteractiveForms: true
        };
        
        await page.render(renderContext).promise;
    }
    
    isRenderingPages = false;
    
    // Hide loading indicator after all pages are rendered
    const loadingIndicator = document.getElementById('loadingIndicator');
    if (loadingIndicator) {
        loadingIndicator.style.display = 'none';
    }
}

async function handleZoom() {
    const zoomSelect = document.getElementById('zoomSelect');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const pdfContainer = document.getElementById('pdfContainer');
    
    if (zoomSelect) {
        scale = parseFloat(zoomSelect.value);
        if (pdfDoc && pagesContainer) {
            isZooming = true;
            
            // Remember current page before re-rendering
            const rememberedPage = currentPage || 1;
            
            // Show loading indicator
            if (loadingIndicator) {
                loadingIndicator.style.display = 'block';
            }
            
            // Clear existing pages
            pagesContainer.innerHTML = '';
            pageCanvases = [];
            
            // Reset scroll position first
            if (pdfContainer) {
                pdfContainer.scrollTop = 0;
            }
            
            // Re-render all pages with new scale
            await renderAllPages();
            
            // Restore scroll position to the remembered page
            setTimeout(() => {
                if (rememberedPage === 1) {
                    // For page 1, ensure we're at the top
                    if (pdfContainer) {
                        pdfContainer.scrollTop = 0;
                    }
                } else {
                    scrollToPage(rememberedPage);
                }
                isZooming = false;
            }, 200);
        }
    }
}

function scrollToPage(pageNum) {
    const targetCanvas = pageCanvases.find(pc => pc.page === pageNum);
    if (targetCanvas && targetCanvas.canvas) {
        // For page 1, also ensure the container is scrolled to top
        if (pageNum === 1) {
            const pdfContainer = document.getElementById('pdfContainer');
            if (pdfContainer) {
                pdfContainer.scrollTop = 0;
            }
        }
        targetCanvas.canvas.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Update the page number input
        const pageNumInput = document.getElementById('pageNum');
        if (pageNumInput) {
            pageNumInput.value = pageNum;
        }
        currentPage = pageNum;
    }
}

function updateCurrentPage() {
    // Don't update current page while zooming
    if (isZooming) return;
    
    const pdfContainer = document.getElementById('pdfContainer');
    if (!pdfContainer) return;
    
    const containerRect = pdfContainer.getBoundingClientRect();
    const containerCenter = containerRect.top + containerRect.height / 2;
    
    // Find which page is currently in the center of the viewport
    for (let i = 0; i < pageCanvases.length; i++) {
        const canvas = pageCanvases[i].canvas;
        const rect = canvas.getBoundingClientRect();
        
        if (rect.top <= containerCenter && rect.bottom >= containerCenter) {
            currentPage = pageCanvases[i].page;
            const pageNumInput = document.getElementById('pageNum');
            if (pageNumInput) pageNumInput.value = currentPage;
            break;
        }
    }
}

function onPrevPage() {
    if (currentPage > 1) {
        scrollToPage(currentPage - 1);
    }
}

function onNextPage() {
    if (currentPage < pdfDoc.numPages) {
        scrollToPage(currentPage + 1);
    }
}

// Enhanced Snapshot tool functions for multiple pages
function toggleSnapshotMode() {
    isSnapshotMode = !isSnapshotMode;
    const snapshotBtn = document.getElementById('snapshotBtn');
    const snapshotOverlay = document.getElementById('snapshotOverlay');
    
    if (snapshotBtn) {
        snapshotBtn.classList.toggle('active', isSnapshotMode);
        snapshotBtn.classList.toggle('snapshot-active', isSnapshotMode);
    }
    
    if (snapshotOverlay) {
        snapshotOverlay.classList.toggle('active', isSnapshotMode);
    }
    
    if (isSnapshotMode) {
        showToast('Snapshot mode enabled. Click and drag to select area. Press ESC or click outside to cancel.');
    } else {
        showToast('Snapshot mode disabled.');
    }
}

function startSnapshot(e) {
    if (!isSnapshotMode) return;
    
    isSelecting = true;
    // Use page coordinates for fixed positioning
    startX = e.pageX;
    startY = e.pageY;
    
    // Find which canvas was clicked
    selectedCanvas = null;
    const point = { x: e.clientX, y: e.clientY };
    
    for (const pc of pageCanvases) {
        const rect = pc.canvas.getBoundingClientRect();
        if (point.x >= rect.left && point.x <= rect.right &&
            point.y >= rect.top && point.y <= rect.bottom) {
            selectedCanvas = pc.canvas;
            break;
        }
    }
    
    const snapshotSelection = document.getElementById('snapshotSelection');
    if (snapshotSelection) {
        snapshotSelection.style.left = startX + 'px';
        snapshotSelection.style.top = startY + 'px';
        snapshotSelection.style.width = '0px';
        snapshotSelection.style.height = '0px';
        snapshotSelection.style.display = 'block';
    }
}

function updateSnapshot(e) {
    if (!isSelecting) return;
    
    // Use page coordinates for fixed positioning
    endX = e.pageX;
    endY = e.pageY;
    
    const left = Math.min(startX, endX);
    const top = Math.min(startY, endY);
    const width = Math.abs(endX - startX);
    const height = Math.abs(endY - startY);
    
    const snapshotSelection = document.getElementById('snapshotSelection');
    if (snapshotSelection) {
        snapshotSelection.style.left = left + 'px';
        snapshotSelection.style.top = top + 'px';
        snapshotSelection.style.width = width + 'px';
        snapshotSelection.style.height = height + 'px';
    }
}

function endSnapshot(e) {
    if (!isSelecting) return;
    
    isSelecting = false;
    const snapshotSelection = document.getElementById('snapshotSelection');
    if (snapshotSelection) snapshotSelection.style.display = 'none';
    
    if (!selectedCanvas) {
        // If no canvas was selected, just exit snapshot mode without capturing
        return;
    }
    
    // Calculate the selection relative to the selected canvas
    const canvasRect = selectedCanvas.getBoundingClientRect();
    
    // Calculate the actual selection bounds
    const selectionLeft = Math.min(startX, endX);
    const selectionTop = Math.min(startY, endY);
    const selectionWidth = Math.abs(endX - startX);
    const selectionHeight = Math.abs(endY - startY);
    
    // Convert page coordinates to canvas coordinates
    const canvasStartX = selectionLeft + window.scrollX - canvasRect.left - window.scrollX;
    const canvasStartY = selectionTop + window.scrollY - canvasRect.top - window.scrollY;
    
    // Scale coordinates to match canvas resolution
    const scaleX = selectedCanvas.width / canvasRect.width;
    const scaleY = selectedCanvas.height / canvasRect.height;
    
    const scaledX = canvasStartX * scaleX;
    const scaledY = canvasStartY * scaleY;
    const scaledWidth = selectionWidth * scaleX;
    const scaledHeight = selectionHeight * scaleY;
    
    // Only capture if selection is within canvas bounds and has meaningful size
    if (selectionWidth > 10 && selectionHeight > 10 && 
        scaledX >= 0 && scaledY >= 0 && 
        scaledX + scaledWidth <= selectedCanvas.width && 
        scaledY + scaledHeight <= selectedCanvas.height) {
        captureSnapshot(selectedCanvas, scaledX, scaledY, scaledWidth, scaledHeight);
        // Exit snapshot mode after successful capture
        toggleSnapshotMode();
    }
}

function captureSnapshot(canvas, x, y, width, height) {
    // Create a new canvas for the snapshot
    const snapshotCanvas = document.createElement('canvas');
    snapshotCanvas.width = width;
    snapshotCanvas.height = height;
    const snapshotCtx = snapshotCanvas.getContext('2d');
    
    // Copy the selected area from the PDF canvas
    snapshotCtx.drawImage(canvas, x, y, width, height, 0, 0, width, height);
    
    // Convert to blob and handle
    snapshotCanvas.toBlob(function(blob) {
        let clipboardSuccess = false;
        
        // Try to copy to clipboard (requires HTTPS in most browsers)
        if (navigator.clipboard && window.ClipboardItem) {
            const item = new ClipboardItem({ 'image/png': blob });
            navigator.clipboard.write([item]).then(function() {
                clipboardSuccess = true;
                showToast('Snapshot copied to clipboard and downloading! You can paste it anywhere.');
                // Also download the file
                downloadSnapshot(blob);
            }).catch(function(err) {
                console.error('Clipboard write failed:', err);
                // Just download if clipboard fails
                showToast('Snapshot downloading! (Clipboard copy requires HTTPS)');
                downloadSnapshot(blob);
            });
        } else {
            // Just download if clipboard API not available
            showToast('Snapshot downloading! (Clipboard copy requires HTTPS)');
            downloadSnapshot(blob);
        }
    });
}

function downloadSnapshot(blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const pageNum = selectedCanvas ? selectedCanvas.dataset.pageNum : 'unknown';
    a.download = `snapshot-${currentPdfUrl.split('/').pop().replace('.pdf', '')}-page${pageNum}-${Date.now()}.png`;
    a.click();
    URL.revokeObjectURL(url);
}

function showToast(message) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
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