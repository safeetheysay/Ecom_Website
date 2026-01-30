
        // Smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // Cart functionality
        let cartCount = 0;
        document.querySelectorAll('.add-to-cart, .buy-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                cartCount++;
                document.querySelector('.cart-badge').textContent = cartCount;
                
                // Visual feedback
                this.textContent = '✓ Added!';
                this.style.background = '#4caf50';
                setTimeout(() => {
                    if(this.classList.contains('add-to-cart')) {
                        this.textContent = 'Add to Cart';
                        this.style.background = '#ff6b35';
                    }
                }, 1500);
            });
        });

 
const toggleBtn = document.getElementById("toggleBtn");
const sidebar = document.getElementById("sidebar");

toggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
});

// document.querySelector('.submit-btn').addEventListener('click', () => {
//     alert('Product added (UI only for now)');
// });

const mobileBtn = document.getElementById('mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');

mobileBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

 // Tab switching
        function switchTab(tabName) {
            // Hide all tab contents
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Remove active class from all tab buttons
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Show selected tab content
            document.getElementById(tabName + 'Form').classList.add('active');
            
            // Activate corresponding tab button
            const buttons = document.querySelectorAll('.tab-btn');
            buttons.forEach(btn => {
                if (btn.textContent.includes(tabName.charAt(0).toUpperCase() + tabName.slice(1))) {
                    btn.classList.add('active');
                }
            });
        }

        // Password toggle
        function togglePassword(inputId) {
            const input = document.getElementById(inputId);
            const toggleBtn = input.nextElementSibling;
            const icon = toggleBtn.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        }

        // Preview image before upload
        function previewImage(input) {
            const file = input.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    document.getElementById('profileImagePreview').src = e.target.result;
                }
                reader.readAsDataURL(file);
            }
        }

        // Form validation for profile tab
        document.getElementById('profileForm').addEventListener('submit', function(e) {
            const username = document.getElementById('username').value.trim();
            const email = document.getElementById('email').value.trim();
            
            if (!username || !email) {
                e.preventDefault();
                alert('Please fill in all required fields!');
                return false;
            }
            
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                e.preventDefault();
                alert('Please enter a valid email address!');
                return false;
            }
            
            return true;
        });

        // Form validation for security tab
        document.getElementById('securityForm').addEventListener('submit', function(e) {
            const currentPassword = document.getElementById('current_password').value;
            const newPassword = document.getElementById('new_password').value;
            const confirmPassword = document.getElementById('confirm_password').value;
            
            if (!currentPassword || !newPassword || !confirmPassword) {
                e.preventDefault();
                alert('Please fill in all password fields!');
                return false;
            }
            
            if (newPassword.length < 6) {
                e.preventDefault();
                alert('New password must be at least 6 characters long!');
                return false;
            }
            
            if (newPassword !== confirmPassword) {
                e.preventDefault();
                alert('New passwords do not match!');
                return false;
            }
            
            return true;
        });

        function showFileName(input) {
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    if (input.files.length > 0) {
        fileNameDisplay.textContent = `📁 ${input.files[0].name}`;
        fileNameDisplay.style.color = '#34d399';
    } else {
        fileNameDisplay.textContent = 'No file chosen yet';
        fileNameDisplay.style.color = '#94a3b8';
    }
}

document.querySelector('.image-overlay').addEventListener('click', function() {
    document.getElementById('profile_image').click();
});



// Place Order Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    console.log('Checkout page loaded');
    
    // Initialize quantity controls
    initQuantityControls();
    
    // Initialize payment method toggles
    initPaymentMethods();
    
    // Initialize form validation
    initFormValidation();
    
    // Initialize smooth scrolling for form sections
    initSmoothScrolling();
});

// Quantity Controls
function initQuantityControls() {
    const quantityInput = document.getElementById('quantity');
    const decreaseBtn = document.getElementById('decreaseQty');
    const increaseBtn = document.getElementById('increaseQty');
    const totalPriceElement = document.getElementById('totalPrice');
    const unitPrice = parseFloat("{{ product.price }}") || 0;
    
    if (!quantityInput || !totalPriceElement) return;
    
    // Update total price function
    function updateTotalPrice() {
        const quantity = parseInt(quantityInput.value) || 1;
        const total = unitPrice * quantity;
        totalPriceElement.textContent = `Rs ${total.toFixed(2)}`;
    }
    
    // Decrease quantity
    if (decreaseBtn) {
        decreaseBtn.addEventListener('click', function() {
            let currentValue = parseInt(quantityInput.value) || 1;
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
                updateTotalPrice();
                animateButton(this);
            }
        });
    }
    
    // Increase quantity
    if (increaseBtn) {
        increaseBtn.addEventListener('click', function() {
            let currentValue = parseInt(quantityInput.value) || 1;
            quantityInput.value = currentValue + 1;
            updateTotalPrice();
            animateButton(this);
        });
    }
    
    // Input change
    quantityInput.addEventListener('input', function() {
        let value = parseInt(this.value);
        if (isNaN(value) || value < 1) {
            this.value = 1;
        }
        if (value > 99) {
            this.value = 99;
        }
        updateTotalPrice();
    });
    
    // Initial update
    updateTotalPrice();
}

// Payment Method Toggles
function initPaymentMethods() {
    const paymentOptions = document.querySelectorAll('input[name="payment_method"]');
    const cardDetails = document.getElementById('cardDetails');
    
    if (!paymentOptions.length || !cardDetails) return;
    
    function toggleCardDetails() {
        const selectedMethod = document.querySelector('input[name="payment_method"]:checked');
        if (selectedMethod && selectedMethod.value === 'credit_card') {
            cardDetails.style.display = 'block';
            cardDetails.style.animation = 'fadeIn 0.3s ease';
        } else {
            cardDetails.style.display = 'none';
        }
    }
    
    // Add change event to all payment options
    paymentOptions.forEach(option => {
        option.addEventListener('change', toggleCardDetails);
    });
    
    // Initial state
    toggleCardDetails();
}

// Form Validation
function initFormValidation() {
    const form = document.querySelector('.checkout-form');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        let isValid = true;
        
        // Required fields
        const requiredFields = form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                markInvalid(field);
                isValid = false;
            } else {
                markValid(field);
            }
        });
        
        // Email validation
        const emailField = document.getElementById('email');
        if (emailField && emailField.value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailField.value)) {
                markInvalid(emailField, 'Please enter a valid email address');
                isValid = false;
            }
        }
        
        // Phone validation
        const phoneField = document.getElementById('phone');
        if (phoneField && phoneField.value) {
            const phoneRegex = /^[0-9+\-\s()]{10,}$/;
            if (!phoneRegex.test(phoneField.value.replace(/\s/g, ''))) {
                markInvalid(phoneField, 'Please enter a valid phone number');
                isValid = false;
            }
        }
        
        // Card validation (if credit card selected)
        const creditCardSelected = document.querySelector('input[name="payment_method"][value="credit_card"]:checked');
        if (creditCardSelected) {
            const cardNumber = document.getElementById('cardNumber');
            const expiryDate = document.getElementById('expiryDate');
            const cvv = document.getElementById('cvv');
            
            if (cardNumber && !validateCardNumber(cardNumber.value)) {
                markInvalid(cardNumber, 'Invalid card number');
                isValid = false;
            }
            
            if (expiryDate && !validateExpiryDate(expiryDate.value)) {
                markInvalid(expiryDate, 'Invalid expiry date (MM/YY)');
                isValid = false;
            }
            
            if (cvv && !validateCVV(cvv.value)) {
                markInvalid(cvv, 'Invalid CVV (3-4 digits)');
                isValid = false;
            }
        }
        
        if (!isValid) {
            e.preventDefault();
            showNotification('Please fill in all required fields correctly!', 'error');
        } else {
            // Show loading state
            const submitBtn = form.querySelector('.btn-primary');
            if (submitBtn) {
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
                submitBtn.disabled = true;
                
                // Re-enable after 3 seconds if form doesn't submit
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, 3000);
            }
        }
    });
    
    // Real-time validation
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required') && !this.value.trim()) {
                markInvalid(this);
            } else {
                markValid(this);
            }
        });
    });
}

// Validation helpers
function validateCardNumber(number) {
    const cleaned = number.replace(/\s/g, '');
    return /^\d{13,19}$/.test(cleaned);
}

function validateExpiryDate(date) {
    const regex = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
    if (!regex.test(date)) return false;
    
    const [_, month, year] = date.match(regex);
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;
    
    const expiryYear = parseInt(year);
    const expiryMonth = parseInt(month);
    
    if (expiryYear < currentYear) return false;
    if (expiryYear === currentYear && expiryMonth < currentMonth) return false;
    
    return true;
}

function validateCVV(cvv) {
    return /^\d{3,4}$/.test(cvv);
}

// Field marking functions
function markInvalid(field, message = 'This field is required') {
    field.style.borderColor = '#ef4444';
    field.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.1)';
    
    // Remove existing error
    let existingError = field.parentNode.querySelector('.error-message');
    if (existingError) existingError.remove();
    
    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = 'color: #ef4444; font-size: 0.85rem; margin-top: 5px;';
    field.parentNode.appendChild(errorDiv);
}

function markValid(field) {
    field.style.borderColor = '#10b981';
    field.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.1)';
    
    // Remove error message
    const existingError = field.parentNode.querySelector('.error-message');
    if (existingError) existingError.remove();
}

// Smooth scrolling
function initSmoothScrolling() {
    const formSections = document.querySelectorAll('.form-section');
    
    formSections.forEach(section => {
        const heading = section.querySelector('h3');
        if (heading) {
            heading.style.cursor = 'pointer';
            heading.addEventListener('click', function() {
                section.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'center'
                });
                
                // Add highlight effect
                section.style.backgroundColor = 'rgba(59, 130, 246, 0.05)';
                section.style.transition = 'background-color 0.3s ease';
                
                setTimeout(() => {
                    section.style.backgroundColor = '';
                }, 1000);
            });
        }
    });
}

// Button animation
function animateButton(button) {
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
        button.style.transform = '';
    }, 150);
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `checkout-notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 15px 25px;
        border-radius: 12px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        z-index: 9999;
        animation: slideInRight 0.3s ease forwards;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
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
}

// Add CSS animations if not already present
if (!document.querySelector('#checkout-animations')) {
    const animationStyle = document.createElement('style');
    animationStyle.id = 'checkout-animations';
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
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(animationStyle);
}

// Auto-fill address from user profile if available
function autoFillUserInfo() {
    // This would be populated from your backend data
    console.log('Auto-fill user info if available');
}



// Simple quantity and price calculator
    document.addEventListener('DOMContentLoaded', function() {
        const quantityInput = document.getElementById('quantity');
        const decreaseBtn = document.getElementById('decreaseQty');
        const increaseBtn = document.getElementById('increaseQty');
        const totalPriceElement = document.getElementById('totalPrice');
        const unitPrice = parseFloat("{{ product.price }}") || 0;
        
        // Update total price
        function updateTotalPrice() {
            const quantity = parseInt(quantityInput.value) || 1;
            const total = unitPrice * quantity;
            totalPriceElement.textContent = `Rs ${total.toFixed(2)}`;
        }
        
        // Decrease quantity
        if (decreaseBtn) {
            decreaseBtn.addEventListener('click', function() {
                let currentValue = parseInt(quantityInput.value) || 1;
                if (currentValue > 1) {
                    quantityInput.value = currentValue - 1;
                    updateTotalPrice();
                }
            });
        }
        
        // Increase quantity
        if (increaseBtn) {
            increaseBtn.addEventListener('click', function() {
                let currentValue = parseInt(quantityInput.value) || 1;
                quantityInput.value = currentValue + 1;
                updateTotalPrice();
            });
        }
        
        // Input change
        quantityInput.addEventListener('input', function() {
            let value = parseInt(this.value);
            if (isNaN(value) || value < 1) {
                this.value = 1;
            }
            if (value > 99) {
                this.value = 99;
            }
            updateTotalPrice();
        });
        
        // Payment method toggle
        const paymentOptions = document.querySelectorAll('input[name="payment_method"]');
        const cardDetails = document.getElementById('cardDetails');
        
        function toggleCardDetails() {
            const selectedMethod = document.querySelector('input[name="payment_method"]:checked');
            if (selectedMethod && selectedMethod.value === 'credit_card') {
                cardDetails.style.display = 'block';
            } else {
                cardDetails.style.display = 'none';
            }
        }
        
        paymentOptions.forEach(option => {
            option.addEventListener('change', toggleCardDetails);
        });
        
        // Initial calls
        updateTotalPrice();
        toggleCardDetails();
    });


    