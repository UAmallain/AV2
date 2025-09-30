// Mega Menu JavaScript

// Function to load the centralized menu
async function loadMegaMenu() {
    const menuContainer = document.getElementById('mega-menu-container');
    if (!menuContainer) return;
    
    try {
        const response = await fetch('mega-menu-template.html');
        const html = await response.text();
        menuContainer.innerHTML = html;
        
        // Wait for next animation frame to ensure DOM is fully updated
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                initializeMegaMenu();
            });
        });
    } catch (error) {
        console.error('Error loading mega menu:', error);
    }
}

// Initialize menu functionality
function initializeMegaMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const megaMenu = document.querySelector('.mega-menu');
    const allMegaMenus = document.querySelectorAll('.mega-menu');
    console.log('Found mega menus:', allMegaMenus.length);
    if (allMegaMenus.length > 1) {
        console.warn('Multiple mega-menu elements found!');
        allMegaMenus.forEach((menu, index) => {
            console.log(`Menu ${index}:`, menu, menu.parentElement);
        });
    }
    const menuItems = document.querySelectorAll('.menu-item');
    const hasMegaMenuItems = document.querySelectorAll('.has-mega-menu');
    
    // Debug logging
    console.log('Initializing mega menu:', {
        mobileMenuToggle: !!mobileMenuToggle,
        megaMenu: !!megaMenu,
        menuItems: menuItems.length,
        hasMegaMenuItems: hasMegaMenuItems.length
    });
    
    // Log the actual menu structure
    if (megaMenu) {
        console.log('Menu element:', megaMenu);
        console.log('Menu classes:', megaMenu.className);
        console.log('Menu parent:', megaMenu.parentElement);
        console.log('Computed styles:', {
            display: window.getComputedStyle(megaMenu).display,
            position: window.getComputedStyle(megaMenu).position,
            left: window.getComputedStyle(megaMenu).left,
            width: window.getComputedStyle(megaMenu).width
        });
    }
    
    if (!mobileMenuToggle) {
        console.error('Mobile menu toggle button not found');
        // Try to find it in the header
        const header = document.querySelector('.site-header');
        if (header) {
            console.log('Header found, checking for toggle button...');
            const toggle = header.querySelector('#mobileMenuToggle');
            if (toggle) {
                console.log('Found toggle button in header');
            }
        }
    }
    
    if (!megaMenu) {
        console.error('Mega menu not found');
        return;
    }
    
    if (!mobileMenuToggle) {
        console.error('Cannot continue without mobile toggle button');
        return;
    }

    // Mobile menu toggle
    console.log('Setting up mobile toggle button:', mobileMenuToggle);
    
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function(e) {
            console.log('Hamburger clicked!');
            e.preventDefault();
            e.stopPropagation();
            
            this.classList.toggle('active');
            megaMenu.classList.toggle('active');
            document.body.style.overflow = megaMenu.classList.contains('active') ? 'hidden' : '';
            
            // Force the position with inline styles as a test
            console.log('Before setting styles:', {
                styleLeft: megaMenu.style.left,
                hasInlineStyles: megaMenu.getAttribute('style')
            });
            
            if (megaMenu.classList.contains('active')) {
                // Move menu out of wrapper to body to avoid positioning issues
                document.body.appendChild(megaMenu);
                
                // Now set the styles
                megaMenu.style.transition = 'none';
                megaMenu.style.transform = 'none';
                megaMenu.style.position = 'fixed';
                megaMenu.style.left = '0px';
                megaMenu.style.top = '60px';
                megaMenu.style.width = '100vw';
                megaMenu.style.height = 'calc(100vh - 60px)';
                megaMenu.style.display = 'flex';
                megaMenu.style.backgroundColor = '#f0f0f0';
                megaMenu.style.zIndex = '9999';
                megaMenu.style.visibility = 'visible';
                megaMenu.style.flexDirection = 'column';
                console.log('Set active styles and moved to body');
            } else {
                megaMenu.style.left = '-100%';
                console.log('Set inactive styles');
            }
            
            console.log('After setting styles:', {
                styleLeft: megaMenu.style.left,
                inlineStyles: megaMenu.getAttribute('style')
            });
            
            console.log('Menu active state:', megaMenu.classList.contains('active'));
            console.log('Menu classes after toggle:', megaMenu.className);
            console.log('Menu computed style after toggle:', {
                left: window.getComputedStyle(megaMenu).left,
                display: window.getComputedStyle(megaMenu).display,
                visibility: window.getComputedStyle(megaMenu).visibility
            });
        });
        
        // Also add onclick as backup
        mobileMenuToggle.onclick = function(e) {
            console.log('Hamburger onclick fired!');
            return false;
        };
    } else {
        console.error('Mobile menu toggle button not found!');
    }

    // Remove any existing active states on initialization
    hasMegaMenuItems.forEach(item => {
        item.classList.remove('active');
        item.classList.remove('hover');
        
        // Get the first link and remove any existing handlers
        const link = item.querySelector('a');
        if (link) {
            // Remove href to prevent navigation
            const originalHref = link.getAttribute('href');
            link.setAttribute('data-href', originalHref);
            if (window.innerWidth <= 768) {
                link.removeAttribute('href');
            }
        }
    });
    
    // Add a test click handler to the document to see if clicks are being blocked
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768 && megaMenu.contains(e.target)) {
            console.log('Document level: Click detected in menu area:', e.target);
        }
    }, true); // Use capture phase
    
    // Use event delegation on the mega menu for mobile clicks
    megaMenu.addEventListener('click', function(e) {
        console.log('Menu clicked, target:', e.target);
        
        // Check if we're on mobile
        if (window.innerWidth > 768) return;
        
        // Check if the clicked element is a link inside a has-mega-menu item
        const clickedLink = e.target.closest('a');
        if (!clickedLink) return;
        
        const parentItem = clickedLink.closest('.has-mega-menu');
        if (!parentItem) return;
        
        // Check if this is the main link (not a submenu link)
        const mainLink = parentItem.querySelector('a');
        if (clickedLink !== mainLink) return;
        
        console.log('Mobile menu item clicked:', parentItem);
        
        e.preventDefault();
        e.stopPropagation();
        
        // Close other open mega menus
        hasMegaMenuItems.forEach(item => {
            if (item !== parentItem) {
                item.classList.remove('active');
            }
        });
        
        // Toggle current mega menu
        parentItem.classList.toggle('active');
        
        console.log('Menu toggled, active:', parentItem.classList.contains('active'));
        
        return false;
    });

    // Desktop hover intent
    let hoverTimeout;
    
    hasMegaMenuItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            if (window.innerWidth > 768) {
                clearTimeout(hoverTimeout);
                
                // Close other mega menus
                hasMegaMenuItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('hover');
                    }
                });
                
                this.classList.add('hover');
            }
        });

        item.addEventListener('mouseleave', function() {
            if (window.innerWidth > 768) {
                const element = this;
                hoverTimeout = setTimeout(() => {
                    element.classList.remove('hover');
                }, 300);
            }
        });
    });

    // Keyboard navigation
    const menuLinks = document.querySelectorAll('.mega-menu a');
    
    menuLinks.forEach((link, index) => {
        link.addEventListener('keydown', function(e) {
            let nextIndex;
            
            switch(e.key) {
                case 'ArrowRight':
                    e.preventDefault();
                    nextIndex = (index + 1) % menuLinks.length;
                    menuLinks[nextIndex].focus();
                    break;
                    
                case 'ArrowLeft':
                    e.preventDefault();
                    nextIndex = (index - 1 + menuLinks.length) % menuLinks.length;
                    menuLinks[nextIndex].focus();
                    break;
                    
                case 'ArrowDown':
                    e.preventDefault();
                    const parentItem = this.closest('.menu-item');
                    if (parentItem && parentItem.classList.contains('has-mega-menu')) {
                        const megaMenuContent = parentItem.querySelector('.mega-menu-content');
                        if (megaMenuContent) {
                            const firstLink = megaMenuContent.querySelector('a');
                            if (firstLink) {
                                firstLink.focus();
                                parentItem.classList.add('hover');
                            }
                        }
                    }
                    break;
                    
                case 'Escape':
                    e.preventDefault();
                    const parentMenuItem = this.closest('.menu-item');
                    if (parentMenuItem) {
                        parentMenuItem.classList.remove('hover');
                        const mainLinks = parentMenuItem.querySelectorAll('a');
                        const mainLink = mainLinks.length > 0 ? mainLinks[0] : null;
                        if (mainLink) {
                            mainLink.focus();
                        }
                    }
                    break;
            }
        });
    });

    // Handle window resize
    let resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            if (window.innerWidth > 768) {
                // Reset mobile menu state
                mobileMenuToggle.classList.remove('active');
                megaMenu.classList.remove('active');
                document.body.style.overflow = '';
                
                // Remove active states from all menu items
                menuItems.forEach(item => {
                    item.classList.remove('active');
                });
                
                // Specifically remove active from has-mega-menu items
                hasMegaMenuItems.forEach(item => {
                    item.classList.remove('active');
                });
            }
        }, 250);
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768 && megaMenu.classList.contains('active')) {
            if (!megaMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                mobileMenuToggle.classList.remove('active');
                megaMenu.classList.remove('active');
                document.body.style.overflow = '';
                
                // Remove all active states when closing menu
                hasMegaMenuItems.forEach(item => {
                    item.classList.remove('active');
                });
            }
        }
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId !== '#') {
                e.preventDefault();
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Add active state based on current URL
    const currentUrl = window.location.href;
    menuLinks.forEach(link => {
        if (link.href === currentUrl) {
            link.closest('.menu-item').classList.add('active');
        }
    });

    // Touch support for mobile devices
    let touchStartX = 0;
    let touchStartY = 0;

    megaMenu.addEventListener('touchstart', function(e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    });

    megaMenu.addEventListener('touchmove', function(e) {
        if (!megaMenu.classList.contains('active')) return;
        
        const touchEndX = e.touches[0].clientX;
        const touchEndY = e.touches[0].clientY;
        const diffX = touchStartX - touchEndX;
        const diffY = touchStartY - touchEndY;
        
        // Horizontal swipe detection
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
            if (diffX > 0) {
                // Swipe left - close menu
                mobileMenuToggle.classList.remove('active');
                megaMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    });
}

// Utility function to trap focus within mega menu
function trapFocus(element) {
    const focusableElements = element.querySelectorAll(
        'a[href], button, input, textarea, select, details, [tabindex]:not([tabindex="-1"])'
    );
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    element.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstFocusable) {
                    e.preventDefault();
                    lastFocusable.focus();
                }
            } else {
                if (document.activeElement === lastFocusable) {
                    e.preventDefault();
                    firstFocusable.focus();
                }
            }
        }
    });
}

// Auto-load menu on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
    loadMegaMenu();
});