// Search functionality
document.getElementById('searchInput')?.addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('.orders-table tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
});

// Filter button functionality
document.getElementById('filterBtn')?.addEventListener('click', function() {
    alert('Filter functionality would open a modal here');
    // You can implement a filter modal with options to filter by status, date, etc.
});

// Order Action Functions
function viewOrder(orderId) {
    // You can implement a modal or redirect to order details
    console.log('View order:', orderId);
    // Example: window.location.href = `/admin/order/${orderId}`;
    alert(`View details for order #${orderId}`);
}

function rejectOrder(orderId) {
    if (confirm('Are you sure you want to reject this order?')) {
        // Send AJAX request to update status to 'cancelled'
        fetch(`/admin/reject_order/${orderId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Order rejected successfully!');
                location.reload();
            } else {
                alert('Error rejecting order: ' + data.error);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error rejecting order');
        });
    }
}

function dispatchOrder(orderId) {
    if (confirm('Mark this order as dispatched?')) {
        fetch(`/admin/dispatch_order/${orderId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Order marked as dispatched!');
                location.reload();
            } else {
                alert('Error: ' + data.error);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error updating order');
        });
    }
}

function deliverOrder(orderId) {
    if (confirm('Mark this order as delivered?')) {
        fetch(`/admin/deliver_order/${orderId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Order marked as delivered!');
                location.reload();
            } else {
                alert('Error: ' + data.error);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error updating order');
        });
    }
}


// Hover effects for table rows
document.addEventListener('DOMContentLoaded', function() {
    const rows = document.querySelectorAll('.orders-table tbody tr');
    
    rows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
            this.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)';
        });
        
        row.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    });
    
    // Initialize tooltips for action buttons
    const buttons = document.querySelectorAll('.action-btn');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            const tooltip = this.getAttribute('title');
            if (!tooltip) return;
            
            const tooltipEl = document.createElement('div');
            tooltipEl.className = 'tooltip';
            tooltipEl.textContent = tooltip;
            tooltipEl.style.position = 'absolute';
            tooltipEl.style.background = '#333';
            tooltipEl.style.color = 'white';
            tooltipEl.style.padding = '6px 12px';
            tooltipEl.style.borderRadius = '4px';
            tooltipEl.style.fontSize = '12px';
            tooltipEl.style.zIndex = '1000';
            
            const rect = this.getBoundingClientRect();
            tooltipEl.style.top = (rect.top - 40) + 'px';
            tooltipEl.style.left = (rect.left + rect.width/2 - 50) + 'px';
            
            document.body.appendChild(tooltipEl);
            this.dataset.tooltip = tooltipEl;
        });
        
        btn.addEventListener('mouseleave', function() {
            const tooltip = this.dataset.tooltip;
            if (tooltip && document.body.contains(tooltip)) {
                document.body.removeChild(tooltip);
            }
        });
    });
});

// Status filter chips (optional)
function filterByStatus(status) {
    const rows = document.querySelectorAll('.orders-table tbody tr');
    rows.forEach(row => {
        const statusBadge = row.querySelector('.status-badge');
        if (statusBadge && statusBadge.classList.contains(`status-${status}`)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Reset filter
function resetFilter() {
    const rows = document.querySelectorAll('.orders-table tbody tr');
    rows.forEach(row => {
        row.style.display = '';
    });
}