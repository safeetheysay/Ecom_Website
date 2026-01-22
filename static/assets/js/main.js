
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
