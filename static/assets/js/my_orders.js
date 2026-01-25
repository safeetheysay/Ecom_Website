// My Orders Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    console.log('My Orders page loaded');
    
    // Initialize tooltips
    initTooltips();
    
    // Initialize order filtering
    initOrderFiltering();
    
    // Initialize pagination
    initPagination();
    
    // Initialize order actions
    initOrderActions();
    
    // Initialize date formatting
    formatDates();
    
    // Initialize status animations
    initStatusAnimations();
});

// Tooltips for better UX
function initTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', function(e) {
            const tooltipText = this.getAttribute('data-tooltip');
            if (!tooltipText) return;
            
            const tooltip = document.createElement('div');
            tooltip.className = 'custom-tooltip';
            tooltip.textContent = tooltipText;
            tooltip.style.cssText = `
                position: absolute;
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 0.85rem;
                z-index: 1000;
                white-space: nowrap;
                pointer-events: none;
                transform: translateY(-100%);
                margin-top: -10px;
            `;
            
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + 'px';
            tooltip.style.top = rect.top + 'px';
            
            this._tooltip = tooltip;
        });
        
        element.addEventListener('mouseleave', function() {
            if (this._tooltip) {
                this._tooltip.remove();
                this._tooltip = null;
            }
        });
    });
}

// Filter orders by status
function initOrderFiltering() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const orderRows = document.querySelectorAll('.order-row');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            
            // Show/hide orders based on filter
            orderRows.forEach(row => {
                const status = row.getAttribute('data-status');
                
                if (filter === 'all' || filter === status) {
                    row.style.display = '';
                    row.style.animation = 'slideIn 0.5s ease forwards';
                } else {
                    row.style.display = 'none';
                }
            });
            
            // Update count display
            updateVisibleOrderCount();
        });
    });
}

// Update visible order count
function updateVisibleOrderCount() {
    const visibleOrders = document.querySelectorAll('.order-row[style=""]').length;
    const totalOrders = document.querySelectorAll('.order-row').length;
    
    const countElement = document.querySelector('.visible-count');
    if (countElement) {
        countElement.textContent = `${visibleOrders} of ${totalOrders} orders`;
    }
}

// Pagination functionality
function initPagination() {
    const paginationButtons = document.querySelectorAll('.pagination-btn');
    const orderRows = document.querySelectorAll('.order-row');
    const ordersPerPage = 5;
    let currentPage = 1;
    
    // Show first page by default
    showPage(1);
    
    paginationButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (this.classList.contains('prev')) {
                if (currentPage > 1) {
                    currentPage--;
                    showPage(currentPage);
                }
            } else if (this.classList.contains('next')) {
                const totalPages = Math.ceil(orderRows.length / ordersPerPage);
                if (currentPage < totalPages) {
                    currentPage++;
                    showPage(currentPage);
                }
            } else {
                const pageNumber = parseInt(this.textContent);
                if (!isNaN(pageNumber)) {
                    currentPage = pageNumber;
                    showPage(currentPage);
                }
            }
        });
    });
    
    function showPage(page) {
        const start = (page - 1) * ordersPerPage;
        const end = start + ordersPerPage;
        
        orderRows.forEach((row, index) => {
            if (index >= start && index < end) {
                row.style.display = '';
                row.style.animation = 'slideIn 0.3s ease forwards';
            } else {
                row.style.display = 'none';
            }
        });
        
        // Update pagination buttons
        updatePaginationButtons(page);
    }
    
    function updatePaginationButtons(currentPage) {
        const totalPages = Math.ceil(orderRows.length / ordersPerPage);
        
        paginationButtons.forEach(button => {
            button.classList.remove('active');
            
            if (button.classList.contains('prev')) {
                button.disabled = currentPage === 1;
            } else if (button.classList.contains('next')) {
                button.disabled = currentPage === totalPages;
            } else {
                const pageNumber = parseInt(button.textContent);
                if (!isNaN(pageNumber) && pageNumber === currentPage) {
                    button.classList.add('active');
                }
            }
        });
    }
}

// Order actions (view, track, reorder)
function initOrderActions() {
    // View order details
    document.querySelectorAll('.view-btn').forEach(button => {
        button.addEventListener('click', function() {
            const orderId = this.closest('tr').querySelector('.order-id').textContent;
            console.log(`Viewing order: ${orderId}`);
            // In a real app, you would redirect to order details page
            // window.location.href = `/order/${orderId}`;
            
            // For now, show a notification
            showNotification(`Opening order ${orderId} details...`, 'info');
        });
    });
    
    // Track order
    document.querySelectorAll('.track-btn').forEach(button => {
        button.addEventListener('click', function() {
            const orderId = this.closest('tr').querySelector('.order-id').textContent;
            console.log(`Tracking order: ${orderId}`);
            
            // Simulate tracking animation
            const statusElement = this.closest('tr').querySelector('.status-badge');
            if (statusElement.classList.contains('status-processing')) {
                statusElement.textContent = '🚚 On the way';
                statusElement.classList.remove('status-processing');
                statusElement.classList.add('status-shipped');
                
                showNotification(`Order ${orderId} is now shipped and on the way!`, 'success');
            }
        });
    });
    
    // Reorder
    document.querySelectorAll('.reorder-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productName = this.closest('tr').querySelector('.product-details h4').textContent;
            console.log(`Reordering: ${productName}`);
            
            // Show loading state
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
            this.disabled = true;
            
            // Simulate API call
            setTimeout(() => {
                this.innerHTML = originalText;
                this.disabled = false;
                showNotification(`${productName} added to cart!`, 'success');
            }, 1500);
        });
    });
}

// Format dates nicely
function formatDates() {
    const dateElements = document.querySelectorAll('[data-date]');
    
    dateElements.forEach(element => {
        const rawDate = element.getAttribute('data-date');
        if (rawDate) {
            const date = new Date(rawDate);
            const formatted = date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            element.textContent = formatted;
        }
    });
}

// Animate status changes
function initStatusAnimations() {
    const statusBadges = document.querySelectorAll('.status-badge');
    
    statusBadges.forEach(badge => {
        // Add pulsing animation for pending orders
        if (badge.classList.contains('status-pending')) {
            badge.style.animation = 'pulse 2s infinite';
        }
        
        // Add hover effect
        badge.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05)';
            this.style.transition = 'transform 0.2s ease';
        });
        
        badge.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
    
    // Add CSS animation for pulse
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.7; }
            100% { opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.custom-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `custom-notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        z-index: 9999;
        animation: slideInRight 0.3s ease forwards;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
    // Add icon based on type
    const icon = document.createElement('i');
    icon.className = type === 'success' ? 'fas fa-check-circle' : 
                    type === 'error' ? 'fas fa-exclamation-circle' : 
                    'fas fa-info-circle';
    notification.prepend(icon);
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
    
    // Add CSS animations if not already present
    if (!document.querySelector('#notification-animations')) {
        const animationStyle = document.createElement('style');
        animationStyle.id = 'notification-animations';
        animationStyle.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(animationStyle);
    }
}

// Export order data (for future CSV export feature)
function exportOrderData() {
    const orders = [];
    document.querySelectorAll('.order-row').forEach(row => {
        const order = {
            id: row.querySelector('.order-id').textContent,
            product: row.querySelector('.product-details h4').textContent,
            date: row.querySelector('[data-date]').textContent,
            status: row.querySelector('.status-badge').textContent.trim(),
            price: row.querySelector('.price').textContent
        };
        orders.push(order);
    });
    
    console.log('Exporting orders:', orders);
    showNotification(`${orders.length} orders exported successfully!`, 'success');
    return orders;
}

// Search functionality (optional enhancement)
function initSearch() {
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search orders...';
    searchInput.style.cssText = `
        padding: 12px 20px;
        border: 2px solid var(--border-color);
        border-radius: 50px;
        background: var(--bg-primary);
        color: var(--text-primary);
        width: 100%;
        max-width: 300px;
        font-size: 1rem;
        transition: all 0.3s ease;
    `;
    
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const orderRows = document.querySelectorAll('.order-row');
        
        orderRows.forEach(row => {
            const rowText = row.textContent.toLowerCase();
            if (rowText.includes(searchTerm)) {
                row.style.display = '';
                row.style.animation = 'slideIn 0.3s ease forwards';
            } else {
                row.style.display = 'none';
            }
        });
        
        updateVisibleOrderCount();
    });
    
    // Add search input to header
    const sectionHeader = document.querySelector('.section-header');
    if (sectionHeader) {
        sectionHeader.appendChild(searchInput);
    }
}

// Dark mode compatibility
if (typeof toggleDarkMode === 'function') {
    // Listen for dark mode changes
    window.addEventListener('themeChanged', function() {
        // Refresh any dynamic colors if needed
        console.log('Theme changed, refreshing UI...');
    });
}