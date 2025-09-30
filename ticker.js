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
            height: 120px; /* Doubled height for two rows */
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
            display: flex;
            flex-direction: column;
        }
        
        .ticker-row {
            height: 50%;
            position: relative;
            overflow: hidden;
        }
        
        .ticker-row.weekly {
            border-top: 1px solid rgba(148, 163, 184, 0.3);
            background: rgba(0, 0, 0, 0.2);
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
            padding: 6px 15px;
            border-right: 1px solid rgba(148, 163, 184, 0.2);
            min-width: auto;
            height: 100%;
        }
        
        .ticker-section:hover {
            background: rgba(59, 130, 246, 0.1);
        }
        
        .ticker-header-container {
            position: relative;
            width: 100%;
            height: 20px;
            overflow: hidden;
            margin-bottom: 2px;
            padding-bottom: 2px;
            border-bottom: 1px solid rgba(148, 163, 184, 0.2);
        }
        
        .ticker-header {
            position: absolute;
            left: 0;
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            white-space: nowrap;
            display: flex;
            align-items: center;
            height: 18px;
        }
        
        .ticker-header.sale { color: #60a5fa; }
        .ticker-header.cc { color: #34d399; }
        .ticker-header.cold { color: #f59e0b; }
        .ticker-header.upsell { color: #a78bfa; }
        
        .ticker-header .period-badge {
            font-size: 10px;
            background: rgba(255, 255, 255, 0.1);
            padding: 1px 4px;
            border-radius: 3px;
            margin-left: 6px;
            font-weight: 500;
            opacity: 0.8;
        }
        
        .ticker-records {
            display: -webkit-box;
            display: -ms-flexbox;
            display: flex;
            -webkit-box-orient: horizontal;
            -webkit-box-direction: normal;
            -ms-flex-direction: row;
            flex-direction: row;
            gap: 8px;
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
            gap: 3px;
            white-space: nowrap;
            flex-shrink: 0;
        }
        
        .tier-badge {
            background: rgba(59, 130, 246, 0.2);
            color: #93c5fd;
            padding: 1px 4px;
            border-radius: 3px;
            font-size: 10px;
            font-weight: 700;
            min-width: 24px;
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
            margin-right: 1px;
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
                <div class="ticker-row daily">
                    <div class="ticker-content" id="tickerContentDaily">
                        <!-- Daily ticker items will be generated by JavaScript -->
                    </div>
                </div>
                <div class="ticker-row weekly">
                    <div class="ticker-content" id="tickerContentWeekly">
                        <!-- Weekly ticker items will be generated by JavaScript -->
                    </div>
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
let tickerData = {
    daily: null,
    weekly: null
};
let tickerStatsData = null;

// JavaScript scrolling variables
let scrollPositionDaily = 0;
let scrollPositionWeekly = 0;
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
        let endpoint;
        if (window.buildApiUrl) {
            endpoint = window.buildApiUrl('tickerstats/combined');
        } else if (typeof API_BASE_URL !== 'undefined') {
            endpoint = `${API_BASE_URL}/tickerstats/combined`;
        } else {
            throw new Error('API configuration not found');
        }
        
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
    // Initialize data structure
    tickerData = {
        daily: {
            highestSales: {},
            highestCreditCard: {},
            highestCold: {},
            highestUpsell: {}
        },
        weekly: {
            highestSales: {},
            highestCreditCard: {},
            highestCold: {},
            highestUpsell: {}
        }
    };
    
    // Helper function to group by tier
    function addToCategory(period, category, tier, amount, employeeName) {
        if (!tickerData[period][category][tier]) {
            tickerData[period][category][tier] = {
                amount: amount,
                employees: []
            };
        }
        // Only add if same amount (handles multiple winners)
        if (tickerData[period][category][tier].amount === amount) {
            tickerData[period][category][tier].employees.push(employeeName);
        }
    }
    
    // Process daily stats
    if (tickerStatsData.daily) {
        // Process highest sales by tier
        if (tickerStatsData.daily.highestSales) {
            tickerStatsData.daily.highestSales.forEach(stat => {
                addToCategory('daily', 'highestSales', stat.tier, stat.amount, stat.employeeName);
            });
        }
        
        // Process highest credit card sales
        if (tickerStatsData.daily.highestCreditCardSales) {
            tickerStatsData.daily.highestCreditCardSales.forEach(stat => {
                addToCategory('daily', 'highestCreditCard', stat.tier, stat.amount, stat.employeeName);
            });
        }
        
        // Process highest cold sales
        if (tickerStatsData.daily.highestColdSales) {
            tickerStatsData.daily.highestColdSales.forEach(stat => {
                addToCategory('daily', 'highestCold', stat.tier, stat.amount, stat.employeeName);
            });
        }
        
        // Process highest upsells
        if (tickerStatsData.daily.highestUpsells) {
            tickerStatsData.daily.highestUpsells.forEach(stat => {
                addToCategory('daily', 'highestUpsell', stat.tier, stat.amount, stat.employeeName);
            });
        }
    }
    
    // Process weekly stats
    if (tickerStatsData.weekly) {
        // Process highest sales by tier
        if (tickerStatsData.weekly.highestSales) {
            tickerStatsData.weekly.highestSales.forEach(stat => {
                addToCategory('weekly', 'highestSales', stat.tier, stat.amount, stat.employeeName);
            });
        }
        
        // Process highest credit card sales
        if (tickerStatsData.weekly.highestCreditCardSales) {
            tickerStatsData.weekly.highestCreditCardSales.forEach(stat => {
                addToCategory('weekly', 'highestCreditCard', stat.tier, stat.amount, stat.employeeName);
            });
        }
        
        // Process highest cold sales
        if (tickerStatsData.weekly.highestColdSales) {
            tickerStatsData.weekly.highestColdSales.forEach(stat => {
                addToCategory('weekly', 'highestCold', stat.tier, stat.amount, stat.employeeName);
            });
        }
        
        // Process highest upsells
        if (tickerStatsData.weekly.highestUpsells) {
            tickerStatsData.weekly.highestUpsells.forEach(stat => {
                addToCategory('weekly', 'highestUpsell', stat.tier, stat.amount, stat.employeeName);
            });
        }
    }
}

// Backup data if API fails
function useBackupData() {
    tickerData = {
        daily: {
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
        },
        weekly: {
            highestSales: {
                1: { amount: 5250.00, employees: ['John Smith'] },
                2: { amount: 4980.00, employees: ['Jane Doe'] },
                3: { amount: 3750.00, employees: ['Mary Johnson'] },
                4: { amount: 4100.00, employees: ['Tom Davis'] }
            },
            highestCreditCard: {
                1: { amount: 3850.00, employees: ['Mike Johnson'] },
                2: { amount: 3720.00, employees: ['Lisa Anderson'] },
                3: { amount: 2680.00, employees: ['Chris Brown'] },
                4: { amount: 3920.00, employees: ['Jennifer Lee'] }
            },
            highestCold: {
                1: { amount: 2650.00, employees: ['Sarah Williams'] },
                2: { amount: 2580.00, employees: ['David Martinez'] },
                3: { amount: 2520.00, employees: ['Emma Thompson'] },
                4: { amount: 2780.00, employees: ['Ryan Garcia'] }
            },
            highestUpsell: {
                1: { amount: 750.00, employees: ['Alex Chen'] },
                2: { amount: 620.00, employees: ['Patricia White'] },
                3: { amount: 495.00, employees: ['Kevin Moore'] },
                4: { amount: 880.00, employees: ['Sandra Taylor'] }
            }
        }
    };
    initializeTicker();
}

// Initialize ticker for both daily and weekly
function initializeTicker() {
    const tickerContentDaily = document.getElementById('tickerContentDaily');
    const tickerContentWeekly = document.getElementById('tickerContentWeekly');
    if (!tickerContentDaily || !tickerContentWeekly) return;
    
    // Define sections with their headers and data keys
    const sections = [
        { key: 'highestSales', header: 'Highest Sale', class: 'sale' },
        { key: 'highestCreditCard', header: 'Highest Credit Card Sale', class: 'cc' },
        { key: 'highestCold', header: 'Highest Cold Sale', class: 'cold' },
        { key: 'highestUpsell', header: 'Highest Upsell', class: 'upsell' }
    ];
    
    // Create daily ticker content
    let dailyHTML = createTickerRowContent(tickerData.daily, sections, 'DAILY');
    tickerContentDaily.innerHTML = dailyHTML + dailyHTML + dailyHTML;
    
    // Create weekly ticker content
    let weeklyHTML = createTickerRowContent(tickerData.weekly, sections, 'WEEKLY');
    tickerContentWeekly.innerHTML = weeklyHTML + weeklyHTML + weeklyHTML;
    
    // Start JavaScript animation
    startTickerAnimation();
}

// Helper function to create ticker row content
function createTickerRowContent(data, sections, period) {
    let tickerHTML = '';
    
    // Create ticker sections
    sections.forEach((section, index) => {
        tickerHTML += `<div class="ticker-section" data-section-index="${index}">`;
        tickerHTML += `<div class="ticker-header-container">`;
        tickerHTML += `<div class="ticker-header ${section.class}" data-header-index="${index}">${section.header}<span class="period-badge">${period}</span></div>`;
        tickerHTML += `</div>`;
        tickerHTML += `<div class="ticker-records">`;
        
        // Add records for each tier
        const sectionData = data[section.key];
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
    
    return tickerHTML;
}

// JavaScript-based scrolling animation with header text compensation
function startTickerAnimation() {
    const tickerContentDaily = document.getElementById('tickerContentDaily');
    const tickerContentWeekly = document.getElementById('tickerContentWeekly');
    if (!tickerContentDaily || !tickerContentWeekly) return;
    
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
    
    const contentWidthDaily = tickerContentDaily.scrollWidth / 3; // Third because we tripled
    const contentWidthWeekly = tickerContentWeekly.scrollWidth / 3; // Third because we tripled
    
    // Cancel any existing animation
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    // Get all header elements and their container widths for both rows
    const dailyHeaders = tickerContentDaily.querySelectorAll('.ticker-header');
    const weeklyHeaders = tickerContentWeekly.querySelectorAll('.ticker-header');
    
    function prepareHeaderData(headers) {
        const headerData = [];
        headers.forEach((header, index) => {
            const container = header.parentElement;
            const containerWidth = container.offsetWidth;
            const headerWidth = header.scrollWidth;
            headerData.push({
                element: header,
                container: container,
                containerWidth: containerWidth,
                headerWidth: headerWidth,
                maxOffset: Math.max(0, containerWidth - headerWidth - 20), // 20px padding
                currentOffset: 0
            });
        });
        return headerData;
    }
    
    const dailyHeaderData = prepareHeaderData(dailyHeaders);
    const weeklyHeaderData = prepareHeaderData(weeklyHeaders);
    
    // Start with content visible (no gap at beginning)
    scrollPositionDaily = 0;
    scrollPositionWeekly = 0;
    lastFrameTime = performance.now();
    
    function animate(currentTime) {
        // Calculate delta time for frame-rate independent animation
        const deltaTime = currentTime - lastFrameTime;
        lastFrameTime = currentTime;
        
        // Calculate speed: slow normally, fast on hover
        const currentSpeed = isHovering ? baseSpeed * 4 : baseSpeed;
        
        // Update position based on time delta (60fps baseline)
        const movement = (currentSpeed * deltaTime) / 16.67;
        scrollPositionDaily -= movement;
        scrollPositionWeekly -= movement * 0.8; // Weekly scrolls slightly slower
        
        // Reset when scrolled one full content width
        if (scrollPositionDaily <= -contentWidthDaily) {
            scrollPositionDaily += contentWidthDaily;
            hasCompletedScroll = true;
        }
        if (scrollPositionWeekly <= -contentWidthWeekly) {
            scrollPositionWeekly += contentWidthWeekly;
        }
        
        // Apply transform with GPU acceleration
        tickerContentDaily.style.transform = `translate3d(${scrollPositionDaily}px, 0, 0)`;
        tickerContentWeekly.style.transform = `translate3d(${scrollPositionWeekly}px, 0, 0)`;
        
        // Update header positions based on scroll
        updateHeaderPositions(dailyHeaderData, scrollPositionDaily, contentWidthDaily);
        updateHeaderPositions(weeklyHeaderData, scrollPositionWeekly, contentWidthWeekly);
        
        // Continue animation
        animationId = requestAnimationFrame(animate);
    }
    
    function updateHeaderPositions(headerData, scrollPosition, contentWidth) {
        headerData.forEach((data, index) => {
            // Calculate how much the section has scrolled
            const sectionOffset = (index % 4) * (contentWidth / 4); // 4 sections per repetition
            const totalOffset = scrollPosition + sectionOffset;
            
            // Calculate header position within its container
            // Headers should stay in view longer (scroll slower)
            const headerScrollRate = 0.3; // Header scrolls at 30% of content speed
            let headerPosition = totalOffset * headerScrollRate;
            
            // Keep header within its container bounds
            if (headerPosition < 0) {
                headerPosition = Math.max(headerPosition, -data.maxOffset);
            } else {
                headerPosition = 0;
            }
            
            // Apply position to header
            data.element.style.transform = `translateX(${-headerPosition}px)`;
        });
    }
    
    // Start animation
    animationId = requestAnimationFrame(animate);
    
    // Handle hover events for both rows
    const tickerContainer = document.querySelector('.stock-ticker-container');
    tickerContainer.addEventListener('mouseenter', () => { isHovering = true; });
    tickerContainer.addEventListener('mouseleave', () => { isHovering = false; });
    
    // Reload data after first complete scroll
    let reloadInterval = setInterval(() => {
        if (hasCompletedScroll) {
            hasCompletedScroll = false;
            fetchTickerStats();
        }
    }, 1000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Inject styles
    injectTickerStyles();
    
    // Create HTML structure
    createTickerHTML();
    
    // Fetch data and start
    fetchTickerStats();
});

// Handle page visibility (pause when hidden)
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // Pause animation when page is not visible
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    } else {
        // Resume animation when page becomes visible
        startTickerAnimation();
    }
});

// Handle window focus/blur (additional optimization)
window.addEventListener('blur', function() {
    // Reduce animation priority when window loses focus
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
});

window.addEventListener('focus', function() {
    // Resume full animation when window gains focus
    startTickerAnimation();
    // Also refresh data when window regains focus
    fetchTickerStats();
});

// Debug function to manually trigger data refresh
window.refreshTicker = function() {
    fetchTickerStats();
};