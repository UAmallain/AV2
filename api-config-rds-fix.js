// RDS-specific API Configuration Fix
// This file provides a workaround for CORS issues on RDS clients

// Check if we're on RDS (vnprtlsrv1) and need special handling
if (window.location.hostname === 'vnprtlsrv1' || window.location.hostname.toLowerCase() === 'vnprtlsrv1') {
    console.log('RDS environment detected - applying CORS workaround');
    
    // Override the fetch function to use the proxy for API calls
    const originalFetch = window.fetch;
    window.fetch = function(url, options = {}) {
        // Check if this is an API call to the private network
        if (typeof url === 'string' && url.includes('10.100.100.105:5000/api')) {
            // Extract the API endpoint path
            const match = url.match(/http:\/\/10\.100\.100\.105:5000\/api\/(.+)/);
            if (match) {
                const endpoint = match[1];
                const proxyUrl = '/api-proxy.asp?endpoint=' + encodeURIComponent(endpoint);
                console.log('Redirecting API call through proxy:', proxyUrl);
                return originalFetch(proxyUrl, options);
            }
        }
        
        // For all other requests, use the original fetch
        return originalFetch(url, options);
    };
}