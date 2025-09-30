// API Configuration with Automatic Fallback to ASP APIs
(function() {
    'use strict';
    
    // Define API endpoints
    const C_SHARP_API = 'http://10.100.100.105:5000/api';
    const ASP_API_BASE = '/tsr/av2/api';
    
    // Track which API is currently being used
    let useAspFallback = false;
    let apiTestComplete = false;
    
    // Set initial API URL
    window.API_BASE_URL = C_SHARP_API;
    
    // Test function to check if C# API is accessible
    async function testCSharpAPI() {
        if (apiTestComplete) return !useAspFallback;
        
        try {
            const testUrl = C_SHARP_API + '/campaigns/ratesheets';
            const response = await fetch(testUrl, {
                method: 'GET',
                mode: 'cors',
                cache: 'no-cache'
            });
            
            if (response.ok || response.status === 404) {
                // API is accessible (404 is ok, it means the API responded)
                console.log('C# API is accessible');
                apiTestComplete = true;
                useAspFallback = false;
                return true;
            }
        } catch (error) {
            console.warn('C# API test failed:', error.message);
        }
        
        // C# API failed, switch to ASP fallback
        console.log('Switching to ASP API fallback');
        useAspFallback = true;
        apiTestComplete = true;
        window.API_BASE_URL = ASP_API_BASE;
        return false;
    }
    
    // Map C# API endpoints to ASP endpoints
    const endpointMap = {
        // Campaigns/Ratesheets
        'campaigns/ratesheets': 'campaigns.asp',
        'campaigns/ratesheets/': 'ratesheet-detail.asp?caid=',
        
        // Contacts
        'contacts/search': 'contact-search.asp',
        'contacts/project-search': 'contact-search.asp?type=project',
        
        // Team Sales
        'teamsales/daily': 'teamsales-json.asp?type=daily',
        'teamsales/weekly': 'teamsales-json.asp?type=weekly',
        
        // Credit Card Sales
        'creditcardsales/daily': 'teamdailycc-with-percent.asp',
        'creditcardsales/weekly': 'teamweeklycc-with-percent.asp'
    };
    
    // Override fetch to handle fallback
    const originalFetch = window.fetch;
    window.fetch = async function(url, options = {}) {
        // If not an API call, use original fetch
        if (!url.includes('/api/')) {
            return originalFetch.call(window, url, options);
        }
        
        // Test C# API if not already tested
        if (!apiTestComplete) {
            await testCSharpAPI();
        }
        
        // If using ASP fallback, transform the URL
        if (useAspFallback) {
            const apiPath = url.split('/api/')[1];
            let aspUrl = null;
            
            // Find matching ASP endpoint
            for (const [csharpPath, aspPath] of Object.entries(endpointMap)) {
                if (apiPath.startsWith(csharpPath)) {
                    if (csharpPath.endsWith('/')) {
                        // Handle parameterized endpoints
                        const param = apiPath.substring(csharpPath.length);
                        aspUrl = ASP_API_BASE + '/' + aspPath + param;
                    } else if (apiPath === csharpPath) {
                        aspUrl = ASP_API_BASE + '/' + aspPath;
                    }
                    break;
                }
            }
            
            if (aspUrl) {
                console.log('Using ASP fallback:', aspUrl);
                
                // Handle query parameters
                const urlObj = new URL(url, window.location.origin);
                if (urlObj.search) {
                    aspUrl += (aspUrl.includes('?') ? '&' : '?') + urlObj.search.substring(1);
                }
                
                return originalFetch.call(window, aspUrl, options);
            } else {
                console.warn('No ASP fallback for:', apiPath);
                // Try original URL anyway
            }
        }
        
        // Try C# API first
        try {
            const response = await originalFetch.call(window, url, options);
            
            // If successful, return response
            if (response.ok) {
                return response;
            }
            
            // If 404 or other error, might be a legitimate response
            if (response.status === 404 || response.status === 400) {
                return response;
            }
            
            // For other errors, throw to trigger fallback
            throw new Error(`HTTP ${response.status}`);
            
        } catch (error) {
            // If C# API fails and we haven't tried fallback yet
            if (!useAspFallback) {
                console.warn('C# API request failed, trying ASP fallback...', error);
                useAspFallback = true;
                window.API_BASE_URL = ASP_API_BASE;
                
                // Retry with fallback
                return fetch(url, options);
            }
            
            // If fallback also fails, throw the error
            throw error;
        }
    };
    
    // Test API on load
    testCSharpAPI();
    
    console.log('API configuration loaded with automatic fallback support');
})();