// T1 PDF Reports JavaScript with Auto-Hide
document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const directoryList = document.getElementById('directoryList');
    const directoryTitle = document.getElementById('directoryTitle');
    const directoryDescription = document.getElementById('directoryDescription');
    const fileList = document.getElementById('fileList');
    const pdfFrame = document.getElementById('pdfFrame');
    const fileListPanel = document.getElementById('fileListPanel');
    const panelToggle = document.getElementById('panelToggle');

    // Directory configuration - T1 Reports only
    const directoryConfig = {
        misc: {
            title: 'Miscellaneous',
            description: 'Miscellaneous reports and files',
            path: '\\\\vnprtlsrv1\\docs\\reports\\tier 1\\misc\\'
        },
        daily: {
            title: 'Daily Reports',
            description: 'Daily reports and documentation',
            path: '\\\\vnprtlsrv1\\docs\\reports\\tier 1\\daily\\'
        }
    };

    // Current directory
    let currentDirectory = null;
    let autoHideTimeout = null;

    // Initialize auto-hide
    function initAutoHide() {
        // Start with panel hidden
        fileListPanel.classList.add('auto-hidden');
        
        // Mouse enter - show panel
        fileListPanel.addEventListener('mouseenter', function() {
            clearTimeout(autoHideTimeout);
            fileListPanel.classList.add('expand');
        });
        
        // Mouse leave - hide panel after delay
        fileListPanel.addEventListener('mouseleave', function() {
            clearTimeout(autoHideTimeout);
            autoHideTimeout = setTimeout(() => {
                fileListPanel.classList.remove('expand');
            }, 300);
        });
    }

    // Show panel temporarily
    function showPanelTemporarily() {
        fileListPanel.classList.add('expand');
        clearTimeout(autoHideTimeout);
        autoHideTimeout = setTimeout(() => {
            fileListPanel.classList.remove('expand');
        }, 3000); // Hide after 3 seconds
    }

    // Get URL parameter
    function getUrlParameter(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    }

    // Initialize from URL
    function initFromUrl() {
        const dir = getUrlParameter('dir');
        if (dir && directoryConfig[dir]) {
            loadDirectory(dir);
        }
    }

    // Handle directory click
    directoryList.addEventListener('click', function(e) {
        if (e.target.classList.contains('directory-item')) {
            e.preventDefault();
            const dir = e.target.dataset.dir;
            loadDirectory(dir);
            
            // Update URL
            const newUrl = `${window.location.pathname}?dir=${dir}`;
            window.history.pushState({ dir: dir }, '', newUrl);
            
            // Show panel when directory is clicked
            showPanelTemporarily();
        }
    });

    // Load directory
    async function loadDirectory(dirName) {
        if (!directoryConfig[dirName]) return;

        currentDirectory = dirName;

        // Update active state
        directoryList.querySelectorAll('.directory-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.dir === dirName) {
                item.classList.add('active');
            }
        });

        // Update header
        const config = directoryConfig[dirName];
        directoryTitle.textContent = config.title;
        directoryDescription.textContent = config.description;
        
        // Add special class for recordings view
        const reportsContent = document.querySelector('.reports-content');
        if (reportsContent) {
            if (dirName === 'recordings') {
                reportsContent.classList.add('recordings-view');
            } else {
                reportsContent.classList.remove('recordings-view');
            }
        }

        // Show loading
        fileList.innerHTML = `
            <div class="loading-indicator">
                <div class="spinner"></div>
                <p>Loading files...</p>
            </div>
        `;

        try {
            // Fetch files from API
            const response = await fetch(`api/dirlist-api-v5.asp?type=t1&dir=${dirName}`);
            const data = await response.json();

            if (data.files && data.files.length > 0) {
                displayFiles(data.files);
            } else {
                fileList.innerHTML = `
                    <div class="empty-state">
                        <svg class="empty-state-icon">
                            <use href="#folder-icon"></use>
                        </svg>
                        <p>No files found in this directory</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error loading files:', error);
            fileList.innerHTML = `
                <div class="empty-state">
                    <p style="color: var(--danger-color);">Error loading files</p>
                </div>
            `;
        }
    }

    // Display files
    function displayFiles(files) {
        const filesHtml = files.map(file => `
            <div class="file-item" data-path="${escapeHtml(file.path)}">
                <svg class="file-icon">
                    <use href="#pdf-icon"></use>
                </svg>
                <span class="file-name">${escapeHtml(file.name)}</span>
                ${file.size ? `<span class="file-size">${formatFileSize(file.size)}</span>` : ''}
            </div>
        `).join('');

        fileList.innerHTML = filesHtml;

        // Add click handlers
        fileList.querySelectorAll('.file-item').forEach(item => {
            item.addEventListener('click', function() {
                const path = this.dataset.path;
                // Load PDF in iframe
                pdfFrame.src = path;
                
                // Update selection
                fileList.querySelectorAll('.file-item').forEach(f => f.classList.remove('selected'));
                this.classList.add('selected');
                
                // Hide panel after file selection
                clearTimeout(autoHideTimeout);
                autoHideTimeout = setTimeout(() => {
                    fileListPanel.classList.remove('expand');
                }, 500);
            });
        });
    }

    // Format file size
    function formatFileSize(bytes) {
        if (!bytes) return '';
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }

    // Escape HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Handle browser back/forward
    window.addEventListener('popstate', function(e) {
        if (e.state && e.state.dir) {
            loadDirectory(e.state.dir);
        }
    });

    // Handle panel toggle button
    if (panelToggle && fileListPanel) {
        panelToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            // Toggle between auto-hide and always visible
            if (fileListPanel.classList.contains('auto-hidden')) {
                fileListPanel.classList.remove('auto-hidden');
                fileListPanel.classList.remove('expand');
                clearTimeout(autoHideTimeout);
            } else {
                fileListPanel.classList.add('auto-hidden');
                fileListPanel.classList.remove('expand');
            }
        });
    }

    // Initialize
    initAutoHide();
    initFromUrl();
});