// Force PDF Download Solution
// Since modern browsers don't support Adobe Reader plugin,
// this forces PDFs to download so they open in the system's default PDF application

// Override the selectDocument function to force download
if (typeof window.selectDocument !== 'undefined') {
    const originalSelectDocument = window.selectDocument;
    
    window.selectDocument = function(event, provinceCode, documentName, documentPath) {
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
        document.getElementById('documentDescription').textContent = 'Click the button below to open in Adobe Reader';
        
        // Create download interface
        document.getElementById('documentContent').innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: white; border-radius: 8px;">
                <svg style="width: 64px; height: 64px; color: #dc2626; margin-bottom: 20px;" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20M12,19L8,15H10.5V12H13.5V15H16L12,19Z"/>
                </svg>
                <h2 style="margin: 0 0 10px 0; color: #1f2937;">${documentName}</h2>
                <p style="color: #6b7280; margin: 0 0 20px 0; text-align: center; max-width: 400px;">
                    To view this PDF in Adobe Reader, click the download button below. 
                    The file will open in your default PDF application.
                </p>
                <button onclick="downloadPDF('${documentPath}', '${documentName}.pdf')" style="
                    background: #dc2626;
                    color: white;
                    border: none;
                    padding: 12px 24px;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 16px;
                    font-weight: 500;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    transition: background 0.2s;
                " onmouseover="this.style.background='#b91c1c'" onmouseout="this.style.background='#dc2626'">
                    <svg style="width: 20px; height: 20px;" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z"/>
                    </svg>
                    Open in Adobe Reader
                </button>
                <p style="color: #9ca3af; margin-top: 40px; font-size: 14px;">
                    Or <a href="${documentPath}" target="_blank" style="color: #3b82f6; text-decoration: underline;">view in browser</a>
                </p>
            </div>
        `;
    };
}

// Download function
window.downloadPDF = function(url, filename) {
    // Create a temporary link element
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || url.split('/').pop();
    link.style.display = 'none';
    
    // Add to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show a message
    setTimeout(() => {
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            font-size: 14px;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
        `;
        message.innerHTML = `
            <style>
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            </style>
            PDF downloaded! Opening in your default PDF viewer...
        `;
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => message.remove(), 300);
        }, 3000);
    }, 500);
};