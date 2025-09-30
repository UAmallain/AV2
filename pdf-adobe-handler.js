// PDF Adobe Handler - Forces PDFs to download for opening in Adobe Reader
// This approach prompts users to download PDFs which will open in their default PDF application

function forceAdobePDF(pdfUrl, fileName) {
    // Create a temporary anchor element
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = fileName || pdfUrl.split('/').pop();
    link.style.display = 'none';
    
    // Add to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Alternative approach using Content-Disposition header hint
function openPDFExternally(pdfUrl) {
    // This creates a download link that forces the file to be downloaded
    // Users can then open it with their default PDF application (Adobe if set)
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    
    // Add download attribute to force download behavior
    link.download = '';
    
    // Create a visible button/link for user to click
    const message = document.createElement('div');
    message.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 20px;
        border: 2px solid #ccc;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        text-align: center;
    `;
    
    message.innerHTML = `
        <h3>Open PDF in Adobe Reader</h3>
        <p>Click the button below to download and open the PDF in Adobe Reader:</p>
        <button onclick="forceAdobePDF('${pdfUrl}', '${pdfUrl.split('/').pop()}')" style="
            background: #dc2626;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 16px;
            margin: 10px;
        ">Download PDF</button>
        <button onclick="this.parentElement.remove()" style="
            background: #6b7280;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 16px;
            margin: 10px;
        ">Cancel</button>
    `;
    
    document.body.appendChild(message);
}

// Override the selectDocument function to use Adobe handler
if (typeof window.selectDocument !== 'undefined') {
    const originalSelectDocument = window.selectDocument;
    
    window.selectDocument = function(event, provinceCode, documentName, documentPath) {
        // Check if user wants to force Adobe (you can add a checkbox/setting for this)
        const forceAdobe = localStorage.getItem('forceAdobePDF') === 'true';
        
        if (forceAdobe) {
            if (event) {
                event.preventDefault();
            }
            openPDFExternally(documentPath);
        } else {
            // Call original function
            originalSelectDocument(event, provinceCode, documentName, documentPath);
        }
    };
}

// Add a toggle button to enable/disable Adobe mode
function addAdobeToggle() {
    const container = document.querySelector('.search-container') || document.querySelector('.document-header');
    if (container) {
        const toggle = document.createElement('div');
        toggle.style.cssText = 'margin: 10px 0; display: flex; align-items: center;';
        toggle.innerHTML = `
            <label style="display: flex; align-items: center; cursor: pointer;">
                <input type="checkbox" id="adobeToggle" style="margin-right: 8px;" 
                    ${localStorage.getItem('forceAdobePDF') === 'true' ? 'checked' : ''}>
                <span>Force PDFs to open in Adobe Reader</span>
            </label>
        `;
        container.appendChild(toggle);
        
        document.getElementById('adobeToggle').addEventListener('change', function(e) {
            localStorage.setItem('forceAdobePDF', e.target.checked ? 'true' : 'false');
            if (e.target.checked) {
                alert('PDFs will now download for opening in Adobe Reader. You may need to refresh the page.');
            }
        });
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addAdobeToggle);
} else {
    addAdobeToggle();
}