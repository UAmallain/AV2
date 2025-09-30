// Stock Ticker JavaScript
// This file can be included on any page to add the live stats ticker

// Create ticker styles dynamically
function injectTickerStyles() {
    const styleElement = document.createElement('style');
    styleElement.textContent = `
        /* Stock Ticker Styles */
        .stock-ticker-container {
            background: linear-gradient(to bottom, #0f172a 0%, #1e293b 100%);
            color: white;
            overflow: hidden;
            position: relative;
            height: 60px;
            border-bottom: 2px solid #dc2626;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .ticker-label {
            position: absolute;
            left: 0;
            top: 0;
            background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
            padding: 0 18px;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 13px;
            z-index: 10;
            box-shadow: 2px 0 10px rgba(0, 0, 0, 0.2);
            letter-spacing: 0.5px;
        }
        
        .ticker-date {
            font-size: 11px;
            font-weight: 500;
            opacity: 0.9;
            margin-top: 1px;
        }
        
        .ticker-time {
            font-size: 10px;
            font-weight: 400;
            opacity: 0.8;
            margin-top: 1px;
        }
        
        .ticker-track {
            margin-left: 130px;
            height: 100%;
            position: relative;
            overflow: hidden;
        }
        
        .ticker-content {
            display: -webkit-box;
            display: -ms-flexbox;
            display: flex;
            position: absolute;
            top: 0;
            left: 0;
            height: 100%;
            -webkit-box-align: stretch;
            -ms-flex-align: stretch;
            align-items: stretch;
            will-change: transform;
            -webkit-transform: translateZ(0);
            -ms-transform: translateZ(0);
            transform: translateZ(0);
            -webkit-backface-visibility: hidden;
            backface-visibility: hidden;
            -webkit-perspective: 1000px;
            perspective: 1000px;
        }
        
        .ticker-section {
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            padding: 6px 20px;
            border-right: 1px solid rgba(148, 163, 184, 0.2);
            min-width: 650px;
            height: 100%;
        }
        
        .ticker-section:hover {
            background: rgba(59, 130, 246, 0.1);
        }
        
        .ticker-header {
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 2px;
            padding-bottom: 2px;
            border-bottom: 1px solid rgba(148, 163, 184, 0.2);
            height: 18px;
            display: flex;
            align-items: center;
        }
        
        .ticker-header.sale { color: #60a5fa; }
        .ticker-header.cc { color: #34d399; }
        .ticker-header.cold { color: #f59e0b; }
        .ticker-header.upsell { color: #a78bfa; }
        
        .ticker-records {
            display: -webkit-box;
            display: -ms-flexbox;
            display: flex;
            -webkit-box-orient: horizontal;
            -webkit-box-direction: normal;
            -ms-flex-direction: row;
            flex-direction: row;
            gap: 12px;
            -webkit-box-flex: 1;
            -ms-flex: 1;
            flex: 1;
            -webkit-box-align: center;
            -ms-flex-align: center;
            align-items: center;
            overflow: visible;
            padding-top: 2px;
            -ms-flex-wrap: nowrap;
            flex-wrap: nowrap;
        }
        
        .ticker-record {
            display: flex;
            align-items: center;
            gap: 4px;
            white-space: nowrap;
            flex-shrink: 0;
        }
        
        .tier-badge {
            background: rgba(59, 130, 246, 0.2);
            color: #93c5fd;
            padding: 1px 5px;
            border-radius: 3px;
            font-size: 10px;
            font-weight: 700;
            min-width: 26px;
            text-align: center;
            line-height: 16px;
            flex-shrink: 0;
        }
        
        .tier-badge.t1 { background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
        .tier-badge.t2 { background: rgba(59, 130, 246, 0.2); color: #93c5fd; }
        .tier-badge.t3 { background: rgba(34, 197, 94, 0.2); color: #86efac; }
        .tier-badge.t4 { background: rgba(168, 85, 247, 0.2); color: #c4b5fd; }
        
        .record-value {
            font-size: 13px;
            font-weight: 700;
            margin-right: 2px;
            flex-shrink: 0;
        }
        
        .record-value.sale { color: #3b82f6; }
        .record-value.cc { color: #10b981; }
        .record-value.cold { color: #f59e0b; }
        .record-value.upsell { color: #8b5cf6; }
        
        .record-holder {
            font-size: 10px;
            color: #cbd5e1;
            font-style: italic;
            white-space: nowrap;
        }
        
        .ticker-divider {
            width: 1px;
            height: 60%;
            background: rgba(148, 163, 184, 0.2);
            margin: 0 20px;
        }
    `;
    document.head.appendChild(styleElement);
}

// Create ticker HTML structure
function createTickerHTML() {
    // Get today's date and time
    const today = new Date();
    const dateString = today.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
    });
    const timeString = today.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit'
    });
    
    const tickerHTML = `
        <div class="stock-ticker-container">
            <div class="ticker-label">
                <div>LIVE STATS</div>
                <div class="ticker-date">${dateString}</div>
                <div class="ticker-time" id="tickerTime">Updated ${timeString}</div>
            </div>
            <div class="ticker-track">
                <div class="ticker-content" id="tickerContent">
                    <!-- Ticker items will be generated by JavaScript -->
                </div>
            </div>
        </div>
    `;
    
    // Find the mega menu container and insert ticker after it
    const megaMenuContainer = document.getElementById('mega-menu-container');
    if (megaMenuContainer) {
        // Check if mega menu is inside a header element
        const header = megaMenuContainer.closest('header');
        if (header) {
            // Insert after the header element to avoid inline placement
            header.insertAdjacentHTML('afterend', tickerHTML);
        } else {
            // Normal insertion after mega menu
            megaMenuContainer.insertAdjacentHTML('afterend', tickerHTML);
        }
    } else {
        // If no mega menu, insert at the beginning of body
        document.body.insertAdjacentHTML('afterbegin', tickerHTML);
    }
}

// Stock ticker data - will be populated from API
let tickerData = [];
let tickerStatsData = null;

// JavaScript scrolling variables
let scrollPosition = 0;
let animationId;
let baseSpeed = 0.4; // Base slow speed
let isHovering = false;
let hasCompletedScroll = false;
let lastFrameTime = 0;

// Update the time display with last fetch time
function updateTickerTime() {
    const timeElement = document.getElementById('tickerTime');
    if (timeElement) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit'
        });
        timeElement.textContent = `Updated ${timeString}`;
    }
}

// Fetch ticker stats from API
async function fetchTickerStats() {
    try {
        const endpoint = window.buildApiUrl ? 
            window.buildApiUrl('tickerstats') :
            `${API_BASE_URL}/tickerstats`;
        
        const response = await fetch(endpoint);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        tickerStatsData = await response.json();
        formatTickerData();
        initializeTicker();
        
        // Update the time when data refreshes
        updateTickerTime();
        
    } catch (error) {
        console.error('Error fetching ticker stats:', error);
        // Use placeholder data if API fails
        useBackupData();
        
        // Still update the time even if data fetch fails
        updateTickerTime();
    }
}

// Format API data for ticker display
function formatTickerData() {
    tickerData = {
        highestSales: {},
        highestCreditCard: {},
        highestCold: {},
        highestUpsell: {}
    };
    
    // Helper function to group by tier
    function addToCategory(category, tier, amount, employeeName) {
        if (!tickerData[category][tier]) {
            tickerData[category][tier] = {
                amount: amount,
                employees: []
            };
        }
        // Only add if same amount (handles multiple winners)
        if (tickerData[category][tier].amount === amount) {
            tickerData[category][tier].employees.push(employeeName);
        }
    }
    
    // Process highest sales by tier
    if (tickerStatsData.highestSales) {
        tickerStatsData.highestSales.forEach(stat => {
            addToCategory('highestSales', stat.tier, stat.amount, stat.employeeName);
        });
    }
    
    // Process highest credit card sales
    if (tickerStatsData.highestCreditCardSales) {
        tickerStatsData.highestCreditCardSales.forEach(stat => {
            addToCategory('highestCreditCard', stat.tier, stat.amount, stat.employeeName);
        });
    }
    
    // Process highest cold sales
    if (tickerStatsData.highestColdSales) {
        tickerStatsData.highestColdSales.forEach(stat => {
            addToCategory('highestCold', stat.tier, stat.amount, stat.employeeName);
        });
    }
    
    // Process highest upsells
    if (tickerStatsData.highestUpsells) {
        tickerStatsData.highestUpsells.forEach(stat => {
            addToCategory('highestUpsell', stat.tier, stat.amount, stat.employeeName);
        });
    }
}

// Backup data if API fails
function useBackupData() {
    tickerData = {
        highestSales: {
            1: { amount: 1250.00, employees: ['John Smith'] },
            2: { amount: 980.00, employees: ['Jane Doe', 'Bob Wilson'] },
            3: { amount: 750.00, employees: ['Mary Johnson'] },
            4: { amount: 1100.00, employees: ['Tom Davis'] }
        },
        highestCreditCard: {
            1: { amount: 850.00, employees: ['Mike Johnson'] },
            2: { amount: 720.00, employees: ['Lisa Anderson'] },
            3: { amount: 680.00, employees: ['Chris Brown'] },
            4: { amount: 920.00, employees: ['Jennifer Lee'] }
        },
        highestCold: {
            1: { amount: 650.00, employees: ['Sarah Williams'] },
            2: { amount: 580.00, employees: ['David Martinez'] },
            3: { amount: 520.00, employees: ['Emma Thompson'] },
            4: { amount: 780.00, employees: ['Ryan Garcia'] }
        },
        highestUpsell: {
            1: { amount: 150.00, employees: ['Alex Chen'] },
            2: { amount: 120.00, employees: ['Patricia White'] },
            3: { amount: 95.00, employees: ['Kevin Moore'] },
            4: { amount: 180.00, employees: ['Sandra Taylor'] }
        }
    };
    initializeTicker();
}

// Initialize ticker
function initializeTicker() {
    const tickerContent = document.getElementById('tickerContent');
    if (!tickerContent) return;
    
    let tickerHTML = '';
    
    // Define sections with their headers and data keys
    const sections = [
        { key: 'highestSales', header: 'Highest Sale', class: 'sale' },
        { key: 'highestCreditCard', header: 'Highest Credit Card Sale', class: 'cc' },
        { key: 'highestCold', header: 'Highest Cold Sale', class: 'cold' },
        { key: 'highestUpsell', header: 'Highest Upsell', class: 'upsell' }
    ];
    
    // Create ticker sections
    sections.forEach(section => {
        tickerHTML += `<div class="ticker-section">`;
        tickerHTML += `<div class="ticker-header ${section.class}">${section.header}</div>`;
        tickerHTML += `<div class="ticker-records">`;
        
        // Add records for each tier
        const sectionData = tickerData[section.key];
        if (sectionData) {
            // Sort tiers for consistent display
            const tiers = Object.keys(sectionData).sort((a, b) => a - b);
            
            tiers.forEach(tier => {
                const record = sectionData[tier];
                const value = section.key === 'highestUpsell' ? 
                    `+$${record.amount.toFixed(2)}` : 
                    `$${record.amount.toFixed(2)}`;
                const employees = record.employees.join(', ');
                
                tickerHTML += `
                    <div class="ticker-record">
                        <span class="tier-badge t${tier}">T${tier}</span>
                        <span class="record-value ${section.class}">${value}</span>
                        <span class="record-holder">${employees}</span>
                    </div>
                `;
            });
        }
        
        tickerHTML += `</div></div>`;
    });
    
    // Triple content for truly seamless scrolling (no gaps)
    tickerContent.innerHTML = tickerHTML + tickerHTML + tickerHTML;
    
    // Start JavaScript animation
    startTickerAnimation();
}

// JavaScript-based scrolling animation
function startTickerAnimation() {
    const tickerContent = document.getElementById('tickerContent');
    if (!tickerContent) return;
    
    // Ensure requestAnimationFrame is available (Edge compatibility)
    window.requestAnimationFrame = window.requestAnimationFrame || 
        window.webkitRequestAnimationFrame || 
        window.mozRequestAnimationFrame || 
        window.msRequestAnimationFrame || 
        function(callback) { return window.setTimeout(callback, 1000/60); };
        
    window.cancelAnimationFrame = window.cancelAnimationFrame || 
        window.webkitCancelAnimationFrame || 
        window.mozCancelAnimationFrame || 
        window.msCancelAnimationFrame || 
        function(id) { clearTimeout(id); };
    
    const contentWidth = tickerContent.scrollWidth / 3; // Third because we tripled
    
    // Cancel any existing animation
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    // Start with content visible (no gap at beginning)
    scrollPosition = 0;
    lastFrameTime = performance.now();
    
    function animate(currentTime) {
        // Calculate delta time for frame-rate independent animation
        const deltaTime = currentTime - lastFrameTime;
        lastFrameTime = currentTime;
        
        // Calculate speed: slow normally, fast on hover
        const currentSpeed = isHovering ? baseSpeed * 4 : baseSpeed;
        
        // Update position based on time delta (60fps baseline)
        const movement = (currentSpeed * deltaTime) / 16.67;
        scrollPosition -= movement;
        
        // Check if we've completed a full scroll
        if (scrollPosition <= -contentWidth) {
            // Reset position precisely to avoid accumulation errors
            scrollPosition = scrollPosition % contentWidth;
            
            // Refresh data after completing a full scroll
            if (!hasCompletedScroll) {
                hasCompletedScroll = true;
                setTimeout(() => {
                    fetchTickerStats();
                    hasCompletedScroll = false;
                }, 1000); // Small delay before refresh
            }
        }
        
        // Apply transform with vendor prefixes for Edge compatibility
        const transformValue = `translateX(${scrollPosition}px)`;
        tickerContent.style.webkitTransform = transformValue;
        tickerContent.style.msTransform = transformValue;
        tickerContent.style.transform = transformValue;
        
        animationId = requestAnimationFrame(animate);
    }
    
    // Add hover speed-up functionality
    const tickerContainer = document.querySelector('.stock-ticker-container');
    if (tickerContainer) {
        tickerContainer.addEventListener('mouseenter', () => {
            isHovering = true;
        });
        
        tickerContainer.addEventListener('mouseleave', () => {
            isHovering = false;
        });
    }
    
    animationId = requestAnimationFrame(animate);
}

// Dual-speed scrolling animation
function startDualSpeedAnimation() {
    const tickerHeadersElement = document.getElementById('tickerHeaders');
    const tickerDataElement = document.getElementById('tickerData');
    if (!tickerHeadersElement || !tickerDataElement) return;
    
    // Ensure requestAnimationFrame is available (Edge compatibility)
    window.requestAnimationFrame = window.requestAnimationFrame || 
        window.webkitRequestAnimationFrame || 
        window.mozRequestAnimationFrame || 
        window.msRequestAnimationFrame || 
        function(callback) { return window.setTimeout(callback, 1000/60); };
        
    window.cancelAnimationFrame = window.cancelAnimationFrame || 
        window.webkitCancelAnimationFrame || 
        window.mozCancelAnimationFrame || 
        window.msCancelAnimationFrame || 
        function(id) { clearTimeout(id); };
    
    const headerWidth = tickerHeadersElement.scrollWidth / 3; // Third because we tripled
    const dataWidth = tickerDataElement.scrollWidth / 3;
    
    // Cancel any existing animation
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    // Start with content visible (no gap at beginning)
    headerScrollPosition = 0;
    dataScrollPosition = 0;
    lastFrameTime = performance.now();
    
    function animate(currentTime) {
        // Calculate delta time for frame-rate independent animation
        const deltaTime = currentTime - lastFrameTime;
        lastFrameTime = currentTime;
        
        // Calculate speed multiplier: slow normally, fast on hover
        const speedMultiplier = isHovering ? 3 : 1;
        
        // Update positions based on time delta (60fps baseline)
        const headerMovement = (headerSpeed * speedMultiplier * deltaTime) / 16.67;
        const dataMovement = (dataSpeed * speedMultiplier * deltaTime) / 16.67;
        
        headerScrollPosition -= headerMovement;
        dataScrollPosition -= dataMovement;
        
        // Reset positions when they've scrolled a full width
        if (headerScrollPosition <= -headerWidth) {
            headerScrollPosition = headerScrollPosition % headerWidth;
        }
        
        if (dataScrollPosition <= -dataWidth) {
            dataScrollPosition = dataScrollPosition % dataWidth;
            
            // Refresh data after data completes a full scroll
            if (!hasCompletedScroll) {
                hasCompletedScroll = true;
                setTimeout(() => {
                    fetchTickerStats();
                    hasCompletedScroll = false;
                }, 1000); // Small delay before refresh
            }
        }
        
        // Apply transforms with vendor prefixes for Edge compatibility
        const headerTransform = `translateX(${headerScrollPosition}px)`;
        tickerHeadersElement.style.webkitTransform = headerTransform;
        tickerHeadersElement.style.msTransform = headerTransform;
        tickerHeadersElement.style.transform = headerTransform;
        
        const dataTransform = `translateX(${dataScrollPosition}px)`;
        tickerDataElement.style.webkitTransform = dataTransform;
        tickerDataElement.style.msTransform = dataTransform;
        tickerDataElement.style.transform = dataTransform;
        
        animationId = requestAnimationFrame(animate);
    }
    
    // Add hover speed-up functionality
    const tickerContainer = document.querySelector('.stock-ticker-container');
    if (tickerContainer) {
        tickerContainer.addEventListener('mouseenter', () => {
            isHovering = true;
        });
        
        tickerContainer.addEventListener('mouseleave', () => {
            isHovering = false;
        });
    }
    
    animationId = requestAnimationFrame(animate);
}

// Initialize ticker when DOM is ready
function initTicker() {
    // Inject styles
    injectTickerStyles();
    
    // Create ticker HTML
    createTickerHTML();
    
    // Fetch and initialize ticker with real data
    fetchTickerStats();
}

// Auto-initialize on DOMContentLoaded if api-config.js is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        // Wait a bit for api-config.js to load if needed
        if (typeof API_BASE_URL !== 'undefined' || typeof buildApiUrl !== 'undefined') {
            initTicker();
        } else {
            // Try again after a short delay
            setTimeout(initTicker, 100);
        }
    });
} else {
    // DOM already loaded
    if (typeof API_BASE_URL !== 'undefined' || typeof buildApiUrl !== 'undefined') {
        initTicker();
    } else {
        // Try again after a short delay
        setTimeout(initTicker, 100);
    }
}

// Synchronized scrolling - both tracks move together at same speed
function startSynchronizedScrolling() {
    const tickerHeadersElement = document.getElementById('tickerHeaders');
    const tickerDataElement = document.getElementById('tickerData');
    if (!tickerHeadersElement || !tickerDataElement) return;
    
    // Ensure requestAnimationFrame is available (Edge compatibility)
    window.requestAnimationFrame = window.requestAnimationFrame || 
        window.webkitRequestAnimationFrame || 
        window.mozRequestAnimationFrame || 
        window.msRequestAnimationFrame || 
        function(callback) { return window.setTimeout(callback, 1000/60); };
        
    window.cancelAnimationFrame = window.cancelAnimationFrame || 
        window.webkitCancelAnimationFrame || 
        window.mozCancelAnimationFrame || 
        window.msCancelAnimationFrame || 
        function(id) { clearTimeout(id); };
    
    const contentWidth = tickerHeadersElement.scrollWidth / 3; // Third because we tripled
    
    // Cancel any existing animation
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    // Start with content visible (no gap at beginning)
    let scrollPosition = 0;
    lastFrameTime = performance.now();
    
    function animate(currentTime) {
        // Calculate delta time for frame-rate independent animation
        const deltaTime = currentTime - lastFrameTime;
        lastFrameTime = currentTime;
        
        // Single speed for both tracks
        const baseSpeed = 0.5;
        const speedMultiplier = isHovering ? 3 : 1;
        
        // Update position based on time delta (60fps baseline)
        const movement = (baseSpeed * speedMultiplier * deltaTime) / 16.67;
        scrollPosition -= movement;
        
        // Reset position when scrolled a full width
        if (scrollPosition <= -contentWidth) {
            scrollPosition = scrollPosition % contentWidth;
            
            // Refresh data after completing a full scroll
            if (!hasCompletedScroll) {
                hasCompletedScroll = true;
                setTimeout(() => {
                    fetchTickerStats();
                    hasCompletedScroll = false;
                }, 1000); // Small delay before refresh
            }
        }
        
        // Apply same transform to both tracks
        const transformValue = `translateX(${scrollPosition}px)`;
        
        tickerHeadersElement.style.webkitTransform = transformValue;
        tickerHeadersElement.style.msTransform = transformValue;
        tickerHeadersElement.style.transform = transformValue;
        
        tickerDataElement.style.webkitTransform = transformValue;
        tickerDataElement.style.msTransform = transformValue;
        tickerDataElement.style.transform = transformValue;
        
        animationId = requestAnimationFrame(animate);
    }
    
    // Add hover speed-up functionality
    const tickerContainer = document.querySelector('.stock-ticker-container');
    if (tickerContainer) {
        tickerContainer.addEventListener('mouseenter', () => {
            isHovering = true;
        });
        
        tickerContainer.addEventListener('mouseleave', () => {
            isHovering = false;
        });
    }
    
    animationId = requestAnimationFrame(animate);
}