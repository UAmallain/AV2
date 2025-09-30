// Publications JavaScript with Enhanced PDF Viewer and Snapshot Tool
document.addEventListener('DOMContentLoaded', function() {
    // Set PDF.js worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    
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
        name: 'Newfoundland and Labrador',
        campaigns: [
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
                    { year: '2023', file: 'docs/ratesheets/NLCP/ads/NLCP23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NLCP/ads/NLCP22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NLCP/ads/NLCP21.pdf' }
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
                    { year: '2023', file: 'docs/ratesheets/NSUC/ADS/NSUC23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/NSUC/ADS/NSUC22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/NSUC/ADS/NSUC21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/NSUC/ADS/NSUC20.pdf' }
                ]
            },
            {
                name: 'PANS',
                years: [
                    { year: '2024', file: 'docs/ratesheets/PANS/ADS/PANS24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/PANS/ADS/PANS23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/PANS/ADS/PANS22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/PANS/ADS/PANS21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/PANS/ADS/PANS20.pdf' }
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
                    { year: '2023', file: 'docs/ratesheets/ONCL/Ads/ONCL23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/ONCL/Ads/ONCL22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/ONCL/Ads/ONCL21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/ONCL/Ads/ONCL20.pdf' },
                    { year: '2019', file: 'docs/ratesheets/ONCL/Ads/ONCL19.pdf' }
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
                    { year: '2024', file: 'docs/ratesheets/PECL/ADS/PECL24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/PECL/ADS/PECL23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/PECL/ADS/PECL22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/PECL/ADS/PECL21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/PECL/ADS/PECL20.pdf' }
                ]
            },
            {
                name: 'PEPA',
                years: [
                    { year: '2024', file: 'docs/ratesheets/PEPA/ADS/PEPA24.pdf' },
                    { year: '2023', file: 'docs/ratesheets/PEPA/ADS/PEPA23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/PEPA/ADS/PEPA22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/PEPA/ADS/PEPA21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/PEPA/ADS/PEPA20.pdf' }
                ]
            },
            {
                name: 'PEUC',
                years: [
                    { year: '2023', file: 'docs/ratesheets/PEUC/ADS/PEUC23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/PEUC/ADS/PEUC22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/PEUC/ADS/PEUC21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/PEUC/ADS/PEUC20.pdf' }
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
                    { year: '2023', file: 'docs/ratesheets/SKCL/Ads/SKCL23.pdf' },
                    { year: '2022', file: 'docs/ratesheets/SKCL/Ads/SKCL22.pdf' },
                    { year: '2021', file: 'docs/ratesheets/SKCL/Ads/SKCL21.pdf' },
                    { year: '2020', file: 'docs/ratesheets/SKCL/Ads/SKCL20.pdf' },
                    { year: '2019', file: 'docs/ratesheets/SKCL/Ads/SKCL19.pdf' }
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
let pageNum = 1;
let pageRendering = false;
let pageNumPending = null;
let scale = 1;
let currentPdfUrl = null;

// Snapshot tool state
let isSnapshotMode = false;
let isSelecting = false;
let startX, startY, endX, endY;

// Elements
const toast = document.getElementById('toast');
const canvas = document.getElementById('pdfViewer');
const ctx = canvas.getContext('2d');
const loadingIndicator = document.getElementById('loadingIndicator');
const pageNumInput = document.getElementById('pageNum');
const pageCountSpan = document.getElementById('pageCount');
const zoomSelect = document.getElementById('zoomSelect');
const snapshotBtn = document.getElementById('snapshotBtn');
const snapshotOverlay = document.getElementById('snapshotOverlay');
const snapshotSelection = document.getElementById('snapshotSelection');

function initializePublications() {
    // Load mega menu
    if (typeof loadMegaMenu === 'function') {
        loadMegaMenu();
    }
    
    // Render province list
    renderProvinceList();
    
    // Setup event listeners
    setupEventListeners();
    
    // Setup PDF viewer event listeners
    setupPDFEventListeners();
    
    // Check URL parameters for direct document access
    checkUrlParameters();
}

function renderProvinceList() {
    const provinceList = document.getElementById('provinceList');
    let html = '';
    
    Object.entries(publicationsData).forEach(([provinceCode, provinceData]) => {
        html += `
            <div class="province-section" data-province="${provinceCode}">
                <div class="province-header" onclick="toggleProvince('${provinceCode}')">
                    <span>${provinceData.name}</span>
                    <svg style="width: 16px; height: 16px;" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
                    </svg>
                </div>
                <div class="document-list">
        `;
        
        provinceData.campaigns.forEach(campaign => {
            if (campaign.years && campaign.years.length > 0) {
                // Campaign with submenu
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
                
                campaign.years.forEach(yearDoc => {
                    html += `
                        <a href="#" class="submenu-item" onclick="selectDocument(event, '${provinceCode}', '${campaign.name} ${yearDoc.year}', '${yearDoc.file}'); return false;">
                            <svg class="document-icon" viewBox="0 0 24 24" style="width: 14px; height: 14px;">
                                <path fill="currentColor" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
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
                            <path fill="currentColor" d="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z"/>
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

function setupPDFEventListeners() {
    // PDF control buttons
    document.getElementById('prevPageBtn').addEventListener('click', onPrevPage);
    document.getElementById('nextPageBtn').addEventListener('click', onNextPage);
    document.getElementById('zoomInBtn').addEventListener('click', () => {
        const currentIndex = zoomSelect.selectedIndex;
        if (currentIndex < zoomSelect.options.length - 1) {
            zoomSelect.selectedIndex = currentIndex + 1;
            handleZoom();
        }
    });
    document.getElementById('zoomOutBtn').addEventListener('click', () => {
        const currentIndex = zoomSelect.selectedIndex;
        if (currentIndex > 0) {
            zoomSelect.selectedIndex = currentIndex - 1;
            handleZoom();
        }
    });
    zoomSelect.addEventListener('change', handleZoom);
    snapshotBtn.addEventListener('click', toggleSnapshotMode);

    // Snapshot events
    snapshotOverlay.addEventListener('mousedown', startSnapshot);
    snapshotOverlay.addEventListener('mousemove', updateSnapshot);
    snapshotOverlay.addEventListener('mouseup', endSnapshot);
    snapshotOverlay.addEventListener('mouseleave', function() {
        if (isSelecting) {
            isSelecting = false;
            snapshotSelection.style.display = 'none';
        }
    });

    // Page number input
    pageNumInput.addEventListener('change', function() {
        const num = parseInt(this.value);
        if (num >= 1 && num <= pdfDoc.numPages) {
            pageNum = num;
            queueRenderPage(pageNum);
        }
    });

    // Print
    document.getElementById('printBtn').addEventListener('click', () => {
        if (currentPdfUrl) {
            window.open(currentPdfUrl + '#toolbar=0', '_blank');
        }
    });

    // Download
    document.getElementById('downloadBtn').addEventListener('click', () => {
        if (currentPdfUrl) {
            const a = document.createElement('a');
            a.href = currentPdfUrl;
            a.download = currentPdfUrl.split('/').pop() || 'document.pdf';
            a.click();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (!pdfDoc) return;
        
        if (e.key === 'ArrowLeft' && !e.target.matches('input')) {
            e.preventDefault();
            onPrevPage();
        }
        if (e.key === 'ArrowRight' && !e.target.matches('input')) {
            e.preventDefault();
            onNextPage();
        }
        if ((e.key === '+' || e.key === '=') && !e.target.matches('input')) {
            e.preventDefault();
            document.getElementById('zoomInBtn').click();
        }
        if (e.key === '-' && !e.target.matches('input')) {
            e.preventDefault();
            document.getElementById('zoomOutBtn').click();
        }
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            toggleSnapshotMode();
        }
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

    // Show PDF viewer
    document.getElementById('welcomeMessage').style.display = 'none';
    document.getElementById('pdfToolbar').style.display = 'flex';
    document.getElementById('pdfContainer').style.display = 'flex';

    // Load PDF with enhanced viewer
    loadPDF(documentPath);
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

function checkUrlParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const province = urlParams.get('province');
    const doc = urlParams.get('doc');
    
    if (province && doc) {
        // Expand the province
        expandProvince(province);
        
        // Find and select the document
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

// PDF.js Functions
function renderPage(num) {
    pageRendering = true;
    
    pdfDoc.getPage(num).then(function(page) {
        const viewport = page.getViewport({ scale: scale });
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        
        const renderTask = page.render(renderContext);
        
        renderTask.promise.then(function() {
            pageRendering = false;
            if (pageNumPending !== null) {
                renderPage(pageNumPending);
                pageNumPending = null;
            }
        });
    });
    
    pageNumInput.value = num;
}

function queueRenderPage(num) {
    if (pageRendering) {
        pageNumPending = num;
    } else {
        renderPage(num);
    }
}

function onPrevPage() {
    if (pageNum <= 1) return;
    pageNum--;
    queueRenderPage(pageNum);
}

function onNextPage() {
    if (pageNum >= pdfDoc.numPages) return;
    pageNum++;
    queueRenderPage(pageNum);
}

function loadPDF(url) {
    loadingIndicator.style.display = 'block';
    currentPdfUrl = url;
    pageNum = 1; // Reset to first page
    
    const loadingTask = pdfjsLib.getDocument(url);
    loadingTask.promise.then(function(pdf) {
        pdfDoc = pdf;
        pageCountSpan.textContent = pdf.numPages;
        pageNumInput.max = pdf.numPages;
        loadingIndicator.style.display = 'none';
        
        // Initial page render
        renderPage(pageNum);
    }, function(reason) {
        console.error(reason);
        showToast('Error loading PDF: ' + reason.message);
        loadingIndicator.style.display = 'none';
    });
}

function handleZoom() {
    scale = parseFloat(zoomSelect.value);
    if (pdfDoc) {
        queueRenderPage(pageNum);
    }
}

// Snapshot tool functions
function toggleSnapshotMode() {
    isSnapshotMode = !isSnapshotMode;
    snapshotBtn.classList.toggle('active', isSnapshotMode);
    snapshotBtn.classList.toggle('snapshot-active', isSnapshotMode);
    snapshotOverlay.classList.toggle('active', isSnapshotMode);
    
    if (isSnapshotMode) {
        showToast('Snapshot mode enabled. Click and drag to select area.');
    } else {
        showToast('Snapshot mode disabled.');
    }
}

function startSnapshot(e) {
    if (!isSnapshotMode) return;
    
    isSelecting = true;
    const rect = canvas.getBoundingClientRect();
    const containerRect = snapshotOverlay.getBoundingClientRect();
    startX = e.clientX - containerRect.left;
    startY = e.clientY - containerRect.top;
    
    snapshotSelection.style.left = startX + 'px';
    snapshotSelection.style.top = startY + 'px';
    snapshotSelection.style.width = '0px';
    snapshotSelection.style.height = '0px';
    snapshotSelection.style.display = 'block';
}

function updateSnapshot(e) {
    if (!isSelecting) return;
    
    const containerRect = snapshotOverlay.getBoundingClientRect();
    endX = e.clientX - containerRect.left;
    endY = e.clientY - containerRect.top;
    
    const left = Math.min(startX, endX);
    const top = Math.min(startY, endY);
    const width = Math.abs(endX - startX);
    const height = Math.abs(endY - startY);
    
    snapshotSelection.style.left = left + 'px';
    snapshotSelection.style.top = top + 'px';
    snapshotSelection.style.width = width + 'px';
    snapshotSelection.style.height = height + 'px';
}

function endSnapshot(e) {
    if (!isSelecting) return;
    
    isSelecting = false;
    snapshotSelection.style.display = 'none';
    
    // Calculate the selection relative to the canvas
    const canvasRect = canvas.getBoundingClientRect();
    const containerRect = snapshotOverlay.getBoundingClientRect();
    
    // Adjust coordinates relative to canvas position
    const canvasOffsetX = canvasRect.left - containerRect.left;
    const canvasOffsetY = canvasRect.top - containerRect.top;
    
    const left = Math.min(startX, endX) - canvasOffsetX;
    const top = Math.min(startY, endY) - canvasOffsetY;
    const width = Math.abs(endX - startX);
    const height = Math.abs(endY - startY);
    
    // Only capture if selection is within canvas bounds and has meaningful size
    if (width > 10 && height > 10 && 
        left >= 0 && top >= 0 && 
        left + width <= canvas.width && 
        top + height <= canvas.height) {
        captureSnapshot(left, top, width, height);
    }
    
    // Exit snapshot mode after capture
    toggleSnapshotMode();
}

function captureSnapshot(x, y, width, height) {
    // Create a new canvas for the snapshot
    const snapshotCanvas = document.createElement('canvas');
    snapshotCanvas.width = width;
    snapshotCanvas.height = height;
    const snapshotCtx = snapshotCanvas.getContext('2d');
    
    // Copy the selected area from the PDF canvas
    snapshotCtx.drawImage(canvas, x, y, width, height, 0, 0, width, height);
    
    // Convert to blob and handle
    snapshotCanvas.toBlob(function(blob) {
        // Try to copy to clipboard (requires HTTPS in most browsers)
        if (navigator.clipboard && window.ClipboardItem) {
            const item = new ClipboardItem({ 'image/png': blob });
            navigator.clipboard.write([item]).then(function() {
                showToast('Snapshot copied to clipboard! You can paste it into any application.');
            }).catch(function(err) {
                console.error('Clipboard write failed:', err);
                // Fallback to download
                downloadSnapshot(blob);
            });
        } else {
            // Fallback to download
            downloadSnapshot(blob);
        }
    });
}

function downloadSnapshot(blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snapshot-${currentPdfUrl.split('/').pop().replace('.pdf', '')}-page${pageNum}-${Date.now()}.png`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Snapshot downloaded! Check your downloads folder.');
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Global functions for onclick handlers
window.toggleProvince = toggleProvince;
window.selectDocument = selectDocument;
window.toggleCampaignSubmenu = toggleCampaignSubmenu;