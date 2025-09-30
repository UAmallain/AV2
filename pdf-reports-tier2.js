// T2 PDF Reports JavaScript with Recursive Folder Browsing
document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const directoryTree = document.getElementById('directoryTree');
    const directoryTitle = document.getElementById('directoryTitle');
    const directoryDescription = document.getElementById('directoryDescription');
    const breadcrumb = document.getElementById('breadcrumb');
    const fileList = document.getElementById('fileList');
    const pdfFrame = document.getElementById('pdfFrame');
    const fileListPanel = document.getElementById('fileListPanel');
    const panelToggle = document.getElementById('panelToggle');

    // State
    let currentPath = 'tier 2';
    let directoryData = null;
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
        return urlParams.get(name) || '';
    }

    // Initialize from URL
    async function initFromUrl() {
        const dir = getUrlParameter('dir');
        if (dir) {
            // For local files, use relative paths
            currentPath = dir.replace(/\\/g, '/');
        }
        await loadDirectory();
    }

    // Load directory structure
    async function loadDirectory() {
        try {
            const response = await fetch(`api/dirlist-api-v5.asp?type=t2&dir=${encodeURIComponent(currentPath)}`);
            directoryData = await response.json();
            
            renderDirectoryTree();
            renderBreadcrumb();
            renderFileList();
        } catch (error) {
            console.error('Error loading directory:', error);
            fileList.innerHTML = `
                <div class="empty-state">
                    <p style="color: var(--danger-color);">Error loading directory</p>
                </div>
            `;
        }
    }

    // Render directory tree recursively
    function renderDirectoryTree() {
        if (!directoryData) return;

        let html = '';
        
        // Root folder
        const isRootActive = currentPath.toLowerCase() === 'tier 2'.toLowerCase();
        html += `<div class="tree-item ${isRootActive ? 'active' : ''}" data-path="tier 2">
            <svg class="folder-icon"><use href="#folder-icon"></use></svg>
            Tier 2
        </div>`;

        // Render subdirectories
        if (directoryData.subdirectories) {
            html += '<div class="tree-children">';
            html += renderFolderTree(directoryData.subdirectories, 1);
            html += '</div>';
        }

        html += '<hr class="directory-separator">';
        
        directoryTree.innerHTML = html;

        // Add click handlers
        directoryTree.querySelectorAll('.tree-item').forEach(item => {
            item.addEventListener('click', function(e) {
                e.stopPropagation();
                const path = this.dataset.path;
                navigateToPath(path);
                // Show panel when folder is clicked
                showPanelTemporarily();
            });
        });
    }

    // Render folder tree recursively
    function renderFolderTree(folders, level) {
        let html = '';
        
        folders.forEach(folder => {
            const folderPath = folder.path;
            const isActive = folderPath.toLowerCase() === currentPath.toLowerCase();
            const indent = level * 1.5;
            
            html += `<div class="tree-item tree-folder ${isActive ? 'active' : ''}" 
                          data-path="${escapeHtml(folderPath)}" 
                          style="padding-left: ${indent}rem;">
                <svg class="folder-icon"><use href="#folder-icon"></use></svg>
                ${escapeHtml(folder.name)}
            </div>`;
            
            if (folder.children && folder.children.length > 0) {
                html += renderFolderTree(folder.children, level + 1);
            }
        });
        
        return html;
    }

    // Render breadcrumb
    function renderBreadcrumb() {
        const parts = currentPath.split('/').filter(p => p);
        let html = '';
        let path = '';
        
        parts.forEach((part, index) => {
            if (index > 0) path += '/';
            path += part;
            
            if (index > 0) {
                html += '<span class="breadcrumb-separator">/</span>';
            }
            
            if (index === parts.length - 1) {
                html += `<span class="breadcrumb-item">${escapeHtml(part)}</span>`;
            } else {
                const fullPath = parts.slice(0, index + 1).join('/');
                html += `<a href="#" class="breadcrumb-item" data-path="${escapeHtml(fullPath)}">${escapeHtml(part)}</a>`;
            }
        });
        
        breadcrumb.innerHTML = html;
        
        // Add click handlers
        breadcrumb.querySelectorAll('.breadcrumb-item[data-path]').forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                navigateToPath(this.dataset.path);
            });
        });
    }

    // Render file list
    function renderFileList() {
        if (!directoryData || !directoryData.files) {
            fileList.innerHTML = `
                <div class="empty-state">
                    <svg class="empty-state-icon">
                        <use href="#folder-icon"></use>
                    </svg>
                    <p>No files in this directory</p>
                </div>
            `;
            return;
        }

        if (directoryData.files.length === 0) {
            fileList.innerHTML = `
                <div class="empty-state">
                    <svg class="empty-state-icon">
                        <use href="#folder-icon"></use>
                    </svg>
                    <p>No PDF files found</p>
                </div>
            `;
            return;
        }

        const filesHtml = directoryData.files.map(file => `
            <div class="file-item" data-path="${escapeHtml(file.path)}">
                <svg class="file-icon">
                    <use href="${file.name.toLowerCase().endsWith('.pdf') ? '#pdf-icon' : '#file-icon'}"></use>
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

    // Navigate to path
    async function navigateToPath(path) {
        currentPath = path;
        
        // Update URL
        const newUrl = `${window.location.pathname}?dir=${encodeURIComponent(path)}`;
        window.history.pushState({ path: path }, '', newUrl);
        
        // Reload directory
        await loadDirectory();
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
        if (e.state && e.state.path) {
            currentPath = e.state.path;
            loadDirectory();
        }
    });

    // Handle panel toggle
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