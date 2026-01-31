    document.addEventListener('DOMContentLoaded', function() {
        console.log('✅ Checkout loaded');
        
        // Get elements
        const minusBtn = document.querySelector('.minus-btn');
        const plusBtn = document.querySelector('.plus-btn');
        const quantityInput = document.getElementById('quantity');
        const realQuantityInput = document.getElementById('realQuantity');
        const productPrice = parseFloat("{{ product.price }}");
        const checkoutForm = document.getElementById('checkoutForm');
        
        console.log('💰 Product price:', productPrice);
        
        // Force update the hidden field
        function updateHiddenField() {
            realQuantityInput.value = quantityInput.value;
            console.log('🔒 Hidden field updated to:', realQuantityInput.value);
        }
        
        // Minus button
        minusBtn.addEventListener('click', function() {
            let current = parseInt(quantityInput.value);
            if (current > 1) {
                quantityInput.value = current - 1;
                updateHiddenField();
                calculateTotal();
            }
        });
        
        // Plus button
        plusBtn.addEventListener('click', function() {
            let current = parseInt(quantityInput.value);
            if (current < 99) {
                quantityInput.value = current + 1;
                updateHiddenField();
                calculateTotal();
            }
        });
        
        // Input changes
        quantityInput.addEventListener('input', function() {
            let value = parseInt(this.value) || 1;
            if (value < 1) this.value = 1;
            if (value > 99) this.value = 99;
            updateHiddenField();
            calculateTotal();
        });
        
        // Calculate total with discount
        function calculateTotal() {
            const quantity = parseInt(quantityInput.value) || 1;
            const subtotal = productPrice * quantity;
            
            // Get discount
            let discountPercent = 0;
            if (subtotal >= 100000) discountPercent = 25;
            else if (subtotal >= 40000) discountPercent = 20;
            else if (subtotal >= 10000) discountPercent = 15;
            else if (subtotal >= 5000) discountPercent = 10;
            
            const discountAmount = (subtotal * discountPercent) / 100;
            const finalAmount = subtotal - discountAmount;
            
            // Update UI
            document.getElementById('dynamicTotal').textContent = finalAmount.toFixed(2);
            
            // Update discount row
            const discountRow = document.getElementById('discountRow');
            if (discountPercent > 0) {
                discountRow.style.display = 'flex';
                document.getElementById('discountLabel').textContent = `Discount (${discountPercent}%)`;
                document.getElementById('discountAmountDisplay').textContent = `- Rs ${discountAmount.toFixed(2)}`;
            } else {
                discountRow.style.display = 'none';
            }
            
            // Update tier highlighting
            updateTiers(subtotal, discountPercent);
            
            console.log('🧮 Calculated:', {
                quantity: quantity,
                total: finalAmount,
                discount: discountPercent
            });
        }
        
        // Update tier highlighting
        function updateTiers(subtotal, discountPercent) {
            // Remove all active classes
            document.querySelectorAll('.discount-tiers li').forEach(tier => {
                tier.classList.remove('active-tier');
            });
            
            // Add active class
            let activeClass = 'tier-0';
            if (subtotal >= 100000) activeClass = 'tier-100000';
            else if (subtotal >= 40000) activeClass = 'tier-40000';
            else if (subtotal >= 10000) activeClass = 'tier-10000';
            else if (subtotal >= 5000) activeClass = 'tier-5000';
            
            const activeTier = document.querySelector(`.${activeClass}`);
            if (activeTier) activeTier.classList.add('active-tier');
            
            // Update tier name
            const tierName = getTierName(discountPercent);
            document.getElementById('currentTierName').textContent = tierName;
            
            // Show/hide highlight
            const highlight = document.getElementById('currentTierHighlight');
            highlight.style.display = discountPercent > 0 ? 'flex' : 'none';
            
            // Next tier notice
            if (discountPercent < 25) {
                let nextTier = 5000;
                if (subtotal >= 5000) nextTier = 10000;
                if (subtotal >= 10000) nextTier = 40000;
                if (subtotal >= 40000) nextTier = 100000;
                
                const needed = nextTier - subtotal;
                const notice = document.getElementById('nextTierNotice');
                
                if (needed > 0) {
                    document.getElementById('amountNeeded').textContent = `Rs ${needed}`;
                    notice.style.display = 'flex';
                } else {
                    notice.style.display = 'none';
                }
            }
        }
        
        // Get tier name
        function getTierName(discountPercent) {
            if (discountPercent === 10) return "Rs 5,000+ Tier";
            if (discountPercent === 15) return "Rs 10,000+ Tier";
            if (discountPercent === 20) return "Rs 40,000+ Tier";
            if (discountPercent === 25) return "Rs 100,000+ Tier";
            return "Standard";
        }
        
        // Form submit - FINAL CHECK
        checkoutForm.addEventListener('submit', function(e) {
            // Force one last update
            updateHiddenField();
            
            // Create test to see what's being sent
            const formData = new FormData(this);
            const formObject = Object.fromEntries(formData);
            
            console.log('🚀 FORM SUBMITTING WITH:', formObject);
            console.log('🎯 QUANTITY BEING SENT:', formObject.quantity);
            
        });
        
        // Initial calculation
        calculateTotal();
    });
    