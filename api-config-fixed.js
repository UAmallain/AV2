// API Configuration with Automatic Fallback to ASP APIs
(function() {
    'use strict';
    
    // Define API endpoints
    const C_SHARP_API = 'http://10.100.100.105:5000/api';
    const ASP_API_BASE = '/tsr/av2/api';
    
    // Track which API is currently being used
    let useAspFallback = false;
    let apiTestInProgress = false;
    let apiTestComplete = false;
    
    // Set initial API URL
    window.API_BASE_URL = C_SHARP_API;
    
    // Test function to check if C# API is accessible
    async function testCSharpAPI() {
        // Prevent multiple simultaneous tests
        if (apiTestInProgress || apiTestComplete) {
            return !useAspFallback;
        }
        
        apiTestInProgress = true;
        
        try {
            // Use native fetch to avoid recursion
            const testUrl = C_SHARP_API + '/campaigns/ratesheets';
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
            
            const response = await window.originalFetch(testUrl, {
                method: 'GET',
                mode: 'cors',
                cache: 'no-cache',
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (response.ok || response.status === 404) {
                // API is accessible
                console.log('C# API is accessible');
                useAspFallback = false;
                apiTestComplete = true;
                apiTestInProgress = false;
                return true;
            }
        } catch (error) {
            console.warn('C# API test failed:', error.message);
        }
        
        // C# API failed, switch to ASP fallback
        console.log('Switching to ASP API fallback');
        useAspFallback = true;
        apiTestComplete = true;
        apiTestInProgress = false;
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
    
    // Store original fetch before overriding
    window.originalFetch = window.fetch;
    
    // Override fetch to handle fallback
    window.fetch = async function(url, options = {}) {
        // If not an API call, use original fetch
        if (!url.includes('/api/')) {
            return window.originalFetch.call(window, url, options);
        }
        
        // Test C# API only once
        if (!apiTestComplete && !apiTestInProgress) {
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
                
                return window.originalFetch.call(window, aspUrl, options);
            } else {
                console.warn('No ASP fallback for:', apiPath);
                throw new Error('No fallback available for ' + apiPath);
            }
        }
        
        // Use C# API
        return window.originalFetch.call(window, url, options);
    };
    
    // Test API on load
    testCSharpAPI().catch(err => {
        console.error('Initial API test failed:', err);
        useAspFallback = true;
        apiTestComplete = true;
    });
    
    console.log('API configuration loaded with automatic fallback support');
})();