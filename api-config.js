// API Configuration
// Include this file in all HTML pages before other JavaScript files

// Dynamically determine API URL based on current host
const getApiBaseUrl = () => {
    const hostname = window.location.hostname;
    
    // Development environments
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:5000/api';
    }
    else if (hostname === '10.100.104.175') {
        return 'http://10.100.104.175:5000/api';
    }
    // Production servers
    else if (hostname === '100.100.100.100' || hostname === 'vnprtlsrv1' || hostname.toLowerCase() === 'vnprtlsrv1') {
        // Web server (vnprtlsrv1) needs to reach API on different server (appsrv5)
        console.log('Detected web server vnprtlsrv1, using appsrv5 API');
        return 'http://10.100.100.105:5000/api';
    }
    else if (hostname === '10.100.100.105' || hostname === 'appsrv5') {
        // API server accessing itself
        return 'http://10.100.100.105:5000/api';
    }
    // Default fallback - use IP address to avoid DNS/CORS issues
    else {
        console.warn('Unknown hostname:', hostname, '- using default IP');
        return 'http://10.100.100.105:5000/api';
    }
};

// Make API_BASE_URL globally available
window.API_BASE_URL = getApiBaseUrl();

// Also export as const for compatibility
const API_BASE_URL = window.API_BASE_URL;

// Log the API URL for debugging
console.log('API Base URL configured as:', API_BASE_URL);
console.log('Current hostname:', window.location.hostname);