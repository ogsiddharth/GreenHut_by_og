/* =========================================
   GREEN HUT MAIN LOGIC (FINAL MERGED VERSION)
   Features: Search, Filters, Coupon, Booking, Seating Type, Staff, Tracking + WhatsApp Logic
   ========================================= */

window.app = {
    state: {
        cart: [],
        lastStatus: {},
        currentCategory: 'all',
        currentDiet: 'all',
        searchQuery: '',
        discount: 0,
        diningType: 'takeaway' // Default
    },

    init: function () {
        console.log("App Initializing (Offline Mode)...");
        
        this.createToastContainer();
        this.cacheDOM();
        this.loadData();
        this.bindEvents();
        this.checkLoginSystem(); 
        this.updateNavNotification();

        if(this.dom.menuGrid) this.renderMenu('all');
        this.updateCartUI();
        
        // --- NEW: Live Tracking Start ---
        this.startLiveTracking(); 

        if(this.dom.activeOrdersList) this.renderTracking();
        if(this.dom.staffOrdersList) this.renderStaffDashboard();

        const yearSpan = document.getElementById('year');
        if (yearSpan) yearSpan.innerText = new Date().getFullYear();
    },

    createToastContainer: function() {
        if(!document.getElementById('toast-container')) {
            const container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }
    },

    cacheDOM: function () {
        this.dom = {
            menuGrid: document.getElementById('menu-grid'),
            cartContainer: document.getElementById('cartItems') || document.getElementById('cart-items'),
            cartTotal: document.getElementById('cartTotal') || document.getElementById('cart-total-price'),
            cartCount: document.getElementById('cart-count'),
            filterBtns: document.querySelectorAll('.filter-btn'),
            activeOrdersList: document.getElementById('active-orders'),
            staffOrdersList: document.getElementById('staff-orders-list'),
            staffBookingsList: document.getElementById('staff-bookings-list'),
            checkoutBtn: document.getElementById('checkoutBtn'),
            navOrderLink: document.querySelector('a[href="tracking.html"]') || document.querySelector('a[href="index.html#tracking"]')
        };
    },

    loadData: function () {
        const savedCart = localStorage.getItem('greenhut_cart');
        if (savedCart) {
            this.state.cart = JSON.parse(savedCart);
        }
    },

    bindEvents: function () {
        // Hamburger Menu
        const mobileMenu = document.getElementById('mobile-menu');
        const navMenu = document.querySelector('.nav-menu');
        if (mobileMenu && navMenu) {
            mobileMenu.addEventListener('click', () => {
                mobileMenu.classList.toggle('active');
                navMenu.classList.toggle('active');
            });
            document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                navMenu.classList.remove('active');
            }));
        }

        // Filters
        if (this.dom.filterBtns) {
            this.dom.filterBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    this.dom.filterBtns.forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                    const category = e.target.dataset.category;
                    this.state.currentCategory = category;
                    this.renderMenu(category);
                });
            });
        }

        // Checkout Button
        if (this.dom.checkoutBtn) {
            this.dom.checkoutBtn.addEventListener('click', () => {
                this.openCheckoutModal();
            });
        }
    },

    checkLoginSystem: function() {
        const overlay = document.getElementById('login-overlay');
        const pinInput = document.getElementById('staff-pin');
        if (overlay) {
            if (sessionStorage.getItem('isStaffLoggedIn') === 'true') {
                overlay.classList.add('unlocked');
            }
            if(pinInput) {
                pinInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') checkLogin();
                });
            }
        }
    },

    handleSearch: function(query) {
        this.state.searchQuery = query.toLowerCase().trim();
        this.renderMenu(this.state.currentCategory);
    },

    filterDiet: function(type) {
        this.state.currentDiet = type;
        document.querySelectorAll('.diet-btn').forEach(btn => btn.classList.remove('active'));
        if(type === 'veg') document.querySelector('.btn-veg').classList.add('active');
        else if(type === 'non-veg') document.querySelector('.btn-nonveg').classList.add('active');
        else document.querySelector('.btn-reset').classList.add('active');
        this.renderMenu(this.state.currentCategory);
    },

    renderMenu: function (category) {
        if (!this.dom.menuGrid) return;
        this.dom.menuGrid.innerHTML = '';
        if (typeof menuItems === 'undefined') return;

        let items = category === 'all' ? menuItems : menuItems.filter(item => item.category === category);
        if (this.state.currentDiet !== 'all') items = items.filter(item => item.type === this.state.currentDiet);
        if (this.state.searchQuery) items = items.filter(item => item.name.toLowerCase().includes(this.state.searchQuery));

        if (items.length === 0) {
            this.dom.menuGrid.innerHTML = `<div style="width:100%; text-align:center; padding:40px; color:#777;"><p>No dishes found.</p></div>`;
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'dish-card fade-in'; 
            const typeIcon = item.type === 'veg' 
                ? '<i class="fas fa-circle" style="color:#2ecc71; border:1px solid #2ecc71; padding:2px; font-size:0.6rem; border-radius:2px;"></i>' 
                : '<i class="fas fa-caret-up" style="color:#e74c3c; border:1px solid #e74c3c; padding:2px; font-size:0.6rem; border-radius:2px;"></i>';

            card.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="dish-img">
                <div class="dish-info">
                    <div class="dish-name">
                        <h3 style="display:flex; align-items:center; gap:8px;">${typeIcon} ${item.name}</h3>
                        <span class="dish-price">₹${item.price}</span>
                    </div>
                    <p class="dish-desc">${item.description}</p>
                    <button class="btn-block" onclick="app.addToCart(${item.id})">Add to Order</button>
                </div>
            `;
            this.dom.menuGrid.appendChild(card);
        });
    },

    addToCart: function (id) {
        const item = menuItems.find(i => i.id === id);
        if (!item) return;
        const existingItem = this.state.cart.find(i => i.id === id);
        if (existingItem) existingItem.qty++;
        else this.state.cart.push({ ...item, qty: 1 });
        this.saveCart();
        this.updateCartUI();
        this.showNotification(`${item.name} added!`, 'success');
        if (navigator.vibrate) navigator.vibrate(50);
    },

    changeQty: function (id, delta) {
        const item = this.state.cart.find(i => i.id === id);
        if (item) {
            item.qty += delta;
            if (item.qty <= 0) this.state.cart = this.state.cart.filter(i => i.id !== id);
            this.saveCart();
            this.updateCartUI();
        }
    },

    saveCart: function () {
        localStorage.setItem('greenhut_cart', JSON.stringify(this.state.cart));
    },

    applyCoupon: function() {
        const input = document.getElementById('coupon-code');
        const msg = document.getElementById('coupon-msg');
        if(!input) return;
        const code = input.value.trim().toUpperCase();
        if(code === 'WELCOME50') {
            this.state.discount = 50; 
            msg.innerHTML = '<i class="fas fa-check-circle"></i> Coupon Applied! ₹50 Off';
            msg.className = 'coupon-msg text-green';
            input.disabled = true; 
            document.querySelector('.btn-apply').innerText = "Applied";
        } else {
            this.state.discount = 0;
            msg.innerHTML = '<i class="fas fa-times-circle"></i> Invalid Coupon Code';
            msg.className = 'coupon-msg text-red';
        }
        this.updateCartUI();
    },

    updateCartUI: function () {
        const container = this.dom.cartContainer;
        if (!container || !this.dom.cartCount) return;

        let subtotal = 0;
        let totalQty = 0;
        container.innerHTML = '';

        if (this.state.cart.length === 0) {
            container.innerHTML = '<p class="empty-msg">Cart is empty.</p>';
            if(document.getElementById('coupon-box')) document.getElementById('coupon-box').style.display = 'none';
            if(document.getElementById('discount-row')) document.getElementById('discount-row').style.display = 'none';
            if(document.getElementById('recommendation-box')) document.getElementById('recommendation-box').style.display = 'none';
        } else {
            if(document.getElementById('coupon-box')) document.getElementById('coupon-box').style.display = 'flex';
            this.state.cart.forEach(item => {
                subtotal += item.price * item.qty;
                totalQty += item.qty;
                const div = document.createElement('div');
                div.className = 'cart-item';
                div.innerHTML = `
                    <div style="flex-grow:1;">
                        <strong>${item.name}</strong><br><small>₹${item.price} x ${item.qty}</small>
                    </div>
                    <div style="display:flex; gap:10px; align-items:center;">
                        <button onclick="app.changeQty(${item.id}, -1)" style="background:#eee; width:25px; height:25px; border-radius:50%; border:none;">-</button>
                        <span>${item.qty}</span>
                        <button onclick="app.changeQty(${item.id}, 1)" style="background:#2ecc71; color:white; width:25px; height:25px; border-radius:50%; border:none;">+</button>
                    </div>
                `;
                container.appendChild(div);
            });
            this.updateRecommendations();
        }

        let finalDiscount = this.state.discount;
        if (finalDiscount > subtotal) finalDiscount = subtotal; 
        let finalTotal = subtotal - finalDiscount;

        if (document.getElementById('cart-subtotal')) {
            document.getElementById('cart-subtotal').innerText = '₹' + subtotal;
            document.getElementById('cartTotal').innerText = '₹' + finalTotal;
            const discRow = document.getElementById('discount-row');
            if(finalDiscount > 0) {
                discRow.style.display = 'flex';
                document.getElementById('cart-discount').innerText = finalDiscount;
            } else {
                discRow.style.display = 'none';
            }
        } else {
            if (this.dom.cartTotal) this.dom.cartTotal.innerText = '₹' + finalTotal;
        }
        this.dom.cartCount.innerText = totalQty;
    },

    updateRecommendations: function() {
        const recBox = document.getElementById('recommendation-box');
        const recList = document.getElementById('rec-items');
        if (!recBox || !recList) return;
        if (this.state.cart.length === 0) { recBox.style.display = 'none'; return; }
        
        const hasBeverage = this.state.cart.some(i => i.category === 'beverages');
        const hasDessert = this.state.cart.some(i => i.category === 'desserts');
        let targetCategory = 'beverages';
        if (hasBeverage && !hasDessert) targetCategory = 'desserts';
        if (hasBeverage && hasDessert) { recBox.style.display = 'none'; return; }

        const suggestions = menuItems
            .filter(item => item.category === targetCategory)
            .filter(item => !this.state.cart.find(c => c.id === item.id))
            .slice(0, 2);

        if (suggestions.length === 0) { recBox.style.display = 'none'; return; }

        recBox.style.display = 'block';
        recList.innerHTML = '';
        suggestions.forEach(item => {
            const div = document.createElement('div');
            div.className = 'rec-card fade-in';
            div.innerHTML = `
                <img src="${item.image}" class="rec-img" alt="${item.name}">
                <div class="rec-info"><span class="rec-name">${item.name}</span><span class="rec-price">₹${item.price}</span></div>
                <button class="btn-add-rec" onclick="app.addToCart(${item.id})">ADD +</button>
            `;
            recList.appendChild(div);
        });
    },

    /* --- CHECKOUT MODAL LOGIC --- */
    openCheckoutModal: function() {
        if (this.state.cart.length === 0) {
            this.showNotification("Cart is empty!", "error");
            return;
        }
        document.getElementById('checkout-modal').style.display = 'flex';
        const subtotal = this.state.cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
        const finalTotal = subtotal - this.state.discount;
        document.getElementById('modal-total-price').innerText = '₹' + (finalTotal > 0 ? finalTotal : 0);
    },

    closeCheckoutModal: function() {
        document.getElementById('checkout-modal').style.display = 'none';
    },

    toggleDiningType: function(type) {
        this.state.diningType = type;
        document.querySelectorAll('.option-card').forEach(el => el.classList.remove('active'));
        const activeCard = document.querySelector(`input[value="${type}"]`).parentElement;
        activeCard.classList.add('active');
        const detailsForm = document.getElementById('dinein-details');
        if(type === 'dinein') detailsForm.style.display = 'block';
        else detailsForm.style.display = 'none';
    },

    /* ==========================================================
       UPDATED: FINALIZE ORDER (SAVES BOOKING DATA CORRECTLY)
       ========================================================== */
    finalizeOrder: function() {
        const subtotal = this.state.cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
        const finalTotal = subtotal - this.state.discount;
        
        let bookingData = null;

        if(this.state.diningType === 'dinein') {
            const name = document.getElementById('co-name').value;
            const phone = document.getElementById('co-phone').value;
            const date = document.getElementById('co-date').value;
            const time = document.getElementById('co-time').value;
            const guests = document.getElementById('co-guests').value;
            const type = document.getElementById('co-type') ? document.getElementById('co-type').value : "Standard Table";

            if(!name || !phone || !date || !time || !guests) {
                this.showNotification("Please fill all details!", "error");
                return;
            }
            bookingData = { name, phone, date, time, guests, type };
        }

        const order = {
            id: 'GH-' + Math.floor(Math.random() * 10000), 
            items: this.state.cart,
            total: finalTotal > 0 ? finalTotal : 0, 
            status: 'Cooking', // Default status
            diningType: this.state.diningType,
            booking: bookingData, // Saving Booking Data inside Order
            timestamp: new Date().getTime()
        };

        // SAVE TO LOCAL STORAGE
        const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
        myOrders.unshift(order);
        localStorage.setItem('greenhut_my_orders', JSON.stringify(myOrders));

        const allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
        allOrders.unshift(order);
        localStorage.setItem('greenhut_orders', JSON.stringify(allOrders));

        this.state.cart = [];
        this.saveCart();
        this.updateCartUI();
        this.updateNavNotification(); 
        this.closeCheckoutModal();

        this.showNotification("Order Confirmed!", "success");
        setTimeout(() => window.location.href = 'tracking.html', 1000);
    },

    /* ==========================================================
       UPDATED: STAFF DASHBOARD (Shows Food + Booking Info)
       ========================================================== */
    renderStaffDashboard: function() {
        if(!this.dom.staffOrdersList) return;
        
        const allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
        this.dom.staffOrdersList.innerHTML = '';
        
        if(allOrders.length === 0) {
            this.dom.staffOrdersList.innerHTML = '<p>No orders yet.</p>';
            return;
        } 
            
        allOrders.forEach(order => {
            if(order.status === 'Completed') return; 
            
            const itemSummary = order.items.map(i => `<b>${i.qty}x</b> ${i.name}`).join(', ');
            
            // Build Booking Info for Staff
            let bookingBadge = '';
            if(order.booking) {
                bookingBadge = `<div style="background:#e3f2fd; color:#0d47a1; padding:5px; border-radius:4px; margin-bottom:5px; font-size:0.85rem;">
                    <i class="fas fa-chair"></i> <b>${order.booking.type}</b> <br>
                    Guests: ${order.booking.guests} | Time: ${order.booking.time} <br>
                    Name: ${order.booking.name}
                </div>`;
            } else {
                bookingBadge = `<div style="background:#eee; color:#555; padding:5px; border-radius:4px; margin-bottom:5px; font-size:0.85rem;">
                    <i class="fas fa-bag-shopping"></i> Takeaway
                </div>`;
            }

            const card = document.createElement('div');
            card.className = 'staff-order-card fade-in';
            card.innerHTML = `
                <div class="staff-order-header">
                    <span style="font-weight:bold;">${order.id}</span>
                    <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span>
                </div>
                <div class="staff-order-items">
                    ${bookingBadge}
                    ${itemSummary}
                </div>
                <div class="staff-actions">
                    ${order.status === 'Cooking' ? `<button class="btn-status" style="background:#ffc107;" onclick="app.updateOrderStatus('${order.id}', 'Ready')">Mark Ready</button>` : ''}
                    ${order.status === 'Ready' ? `<button class="btn-status" style="background:#28a745; color:white;" onclick="app.updateOrderStatus('${order.id}', 'Completed')">Mark Served</button>` : ''}
                </div>
                <small style="color:#888; display:block; margin-top:10px;">Total: ₹${order.total}</small>
            `;
            this.dom.staffOrdersList.appendChild(card);
        });
    },

    updateOrderStatus: function(orderId, newStatus) {
        let allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
        const idx = allOrders.findIndex(o => o.id === orderId);
        if(idx > -1) {
            allOrders[idx].status = newStatus;
            localStorage.setItem('greenhut_orders', JSON.stringify(allOrders));
        }
        let myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
        const myIdx = myOrders.findIndex(o => o.id === orderId);
        if(myIdx > -1) {
            myOrders[myIdx].status = newStatus;
            localStorage.setItem('greenhut_my_orders', JSON.stringify(myOrders));
        }
        this.showNotification(`Order ${newStatus}`, "info");
        this.renderStaffDashboard();
        this.updateNavNotification();
    },

    // Is function ko script.js mein replace kar do
    startLiveTracking: function() {
        setInterval(() => {
            // FIX: Agar user Input box mein type kar raha hai, to refresh mat karo (Blinking ruk jayegi)
            if (document.activeElement && document.activeElement.tagName === 'INPUT') {
                return; 
            }

            if(this.dom.staffOrdersList) this.renderStaffDashboard();
            if(this.dom.activeOrdersList) this.renderTracking();
            this.updateNavNotification();
        }, 3000);
    },

    /* ==========================================================
       UPDATED: TRACKING PAGE (With Address & WhatsApp)
       ========================================================== */
    renderTracking: function() {
        if (!this.dom.activeOrdersList) return;
        
        const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
        this.dom.activeOrdersList.innerHTML = '';

        if(myOrders.length === 0) {
            this.dom.activeOrdersList.innerHTML = `<div style="text-align:center; padding:40px; color:#777;"><p>No active orders.</p></div>`;
            return;
        }

        myOrders.forEach(order => {
            const isPlaced = true;
            const isCooking = order.status === 'Cooking' || order.status === 'Ready' || order.status === 'Completed';
            const isReady = order.status === 'Ready' || order.status === 'Completed';
            
            // Build Item String
            const itemStr = order.items.map(i => `${i.name} x${i.qty}`).join(', ');
            
            // Booking Info
            let bookingInfo = '';
            if(order.booking) {
                bookingInfo = `<p style="font-size:0.9rem; color:#2e7d32; background:#e8f5e9; padding:5px; border-radius:5px; margin-top:5px;">
                    <i class="fas fa-clock"></i> Table for ${order.booking.guests} at ${order.booking.time}
                </p>`;
            }

            // DELIVERY ADDRESS BOX (Only shows when READY)
            let deliveryAction = '';
            if(order.status === 'Ready') {
                deliveryAction = `
                    <div style="margin-top: 15px; background: #f9f9f9; padding: 15px; border-radius: 8px; border: 1px dashed #2ecc71;">
                        <p style="font-weight:bold; color:#2ecc71; margin-bottom:5px;">Order is Ready!</p>
                        <p style="font-size:0.9rem; margin-bottom:10px;">Enter address for delivery:</p>
                        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                            <input type="text" id="addr-${order.id}" style="flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 5px;" placeholder="House No, Street Area, City...">
                            <button onclick="app.sendAddress('${order.id}')" style="background: #25D366; color: white; border: none; padding: 10px 15px; border-radius: 5px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 5px;">
                                <i class="fab fa-whatsapp"></i> Send
                            </button>
                        </div>
                    </div>
                `;
            }

            const card = document.createElement('div');
            card.className = 'order-card fade-in'; // Using existing styles
            // Inline style backup for order card just in case css misses
            card.style.cssText = "background: #fff; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); margin-bottom: 20px; padding: 20px; border-left: 5px solid #2ecc71;";
            
            card.innerHTML = `
                <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 10px; font-weight: bold;">
                    <span class="order-id">#${order.id}</span>
                    <span class="order-price">₹${order.total}</span>
                </div>
                <div class="order-body">
                    <p><b>Items:</b> ${itemStr}</p>
                    ${bookingInfo}
                    <div style="display: flex; justify-content: space-between; margin-top: 20px;">
                        <span style="color:${isPlaced ? '#2ecc71' : '#ccc'}"><i class="fas fa-check"></i> Placed</span>
                        <span style="color:${isCooking ? '#2ecc71' : '#ccc'}"><i class="fas fa-fire"></i> Cooking</span>
                        <span style="color:${isReady ? '#2ecc71' : '#ccc'}"><i class="fas fa-utensils"></i> Ready</span>
                    </div>
                </div>
                ${deliveryAction}
            `;
            this.dom.activeOrdersList.appendChild(card);
        });
    },

    updateNavNotification: function() {
        if (!this.dom.navOrderLink) return;
        let dot = this.dom.navOrderLink.querySelector('.nav-notification-dot');
        if (!dot) {
            dot = document.createElement('span');
            dot.className = 'nav-notification-dot';
            this.dom.navOrderLink.appendChild(dot);
        }
        const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
        const hasActiveOrder = myOrders.some(o => o.status === 'Cooking' || o.status === 'Ready');
        if (hasActiveOrder) dot.classList.add('active'); else dot.classList.remove('active');
    },

    showNotification: function(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if(!container) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        let icon = 'check-circle';
        if(type === 'error') icon = 'exclamation-circle';
        if(type === 'info') icon = 'bell';
        toast.innerHTML = `<div class="toast-content"><i class="fas fa-${icon} toast-icon"></i><span class="toast-msg">${message}</span></div>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease forwards';
            toast.addEventListener('animationend', () => toast.remove());
        }, 3000);
    },

    /* --- GLOBAL HELPERS (Send Address, Login) --- */
    sendAddress: function(orderId) {
        const input = document.getElementById(`addr-${orderId}`);
        if(input && input.value.trim() !== "") {
            const text = `Hello Green Hut! My Order ID is *${orderId}*. It is Ready. \n\nPlease deliver to: *${input.value}*`;
            const url = `https://wa.me/918467026599?text=${encodeURIComponent(text)}`;
            window.open(url, '_blank');
        } else {
            this.showNotification("Please enter address first!", "error");
            if(input) input.focus();
        }
    }
};

/* --- GLOBAL LOGIN FUNCTION --- */
function checkLogin() {
    const pinInput = document.getElementById('staff-pin');
    const errorMsg = document.getElementById('error-msg');
    const overlay = document.getElementById('login-overlay');
    if (pinInput.value === "1234") {
        sessionStorage.setItem('isStaffLoggedIn', 'true');
        overlay.classList.add('unlocked');
    } else {
        if(errorMsg) errorMsg.style.display = 'block';
        else alert("Wrong PIN");
        pinInput.value = ''; 
        pinInput.focus();
    }
}

// Make SendAddress available globally for onclick events in HTML
window.sendAddress = app.sendAddress;

document.addEventListener('DOMContentLoaded', () => app.init());



/* =======================================================
   UPDATE PATCH: PASTE THIS AT THE VERY BOTTOM OF SCRIPT.JS
   (Ye code Staff History aur WhatsApp Logic fix karega)
   ======================================================= */

// 1. UPDATED STAFF DASHBOARD (Active vs History)
app.renderStaffDashboard = function() {
    // Note: Hum seedha ID dhund rahe hain taaki agar cacheDOM update na bhi ho to bhi ye chale
    const activeContainer = document.getElementById('staff-orders-list');
    const historyContainer = document.getElementById('staff-history-list');

    if(!activeContainer) return;

    const allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
    
    // Clear lists
    activeContainer.innerHTML = '';
    if(historyContainer) historyContainer.innerHTML = '';

    let activeCount = 0;

    if(allOrders.length === 0) {
        activeContainer.innerHTML = '<p>No orders found.</p>';
        return;
    }

    allOrders.forEach(order => {
        const itemSummary = order.items.map(i => `<b>${i.qty}x</b> ${i.name}`).join(', ');
        
        // Badge Logic
        let typeBadge = '';
        if(order.diningType === 'dinein') {
            typeBadge = `<span style="background:#3498db; color:white; padding:2px 6px; border-radius:4px; font-size:0.8rem;">🍽️ Table (${order.booking ? order.booking.guests : '2'} Guests)</span>`;
        } else {
            typeBadge = `<span style="background:#e67e22; color:white; padding:2px 6px; border-radius:4px; font-size:0.8rem;">🥡 Takeaway</span>`;
        }

        const cardContent = `
            <div class="staff-order-header" style="display:flex; justify-content:space-between; margin-bottom:10px;">
                <span><b>#${order.id}</b> - ${order.customerName}</span>
                <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span>
            </div>
            <div style="margin-bottom:10px;">${typeBadge}</div>
            <p style="color:#555; font-size:0.9rem;">${itemSummary}</p>
            <div style="margin-top:5px; color:#888; font-size:0.8rem;">Total: ₹${order.total}</div>
        `;

        if(order.status === 'Completed') {
            // HISTORY SECTION
            if(historyContainer) {
                const card = document.createElement('div');
                card.className = 'history-card fade-in';
                card.style.cssText = "background: #f9f9f9; border: 1px solid #eee; padding: 15px; margin-bottom: 10px; border-radius: 8px; opacity: 0.8;";
                card.innerHTML = cardContent;
                historyContainer.appendChild(card);
            }
        } else {
            // ACTIVE SECTION
            activeCount++;
            const card = document.createElement('div');
            card.className = 'staff-order-card fade-in';
            
            let buttons = '';
            if(order.status === 'Cooking') {
                buttons = `<button class="btn-action btn-ready" style="background:#f39c12; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer;" onclick="app.updateOrderStatus('${order.id}', 'Ready')">Mark Ready</button>`;
            } else if(order.status === 'Ready') {
                buttons = `<button class="btn-action btn-served" style="background:#2ecc71; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer;" onclick="app.updateOrderStatus('${order.id}', 'Completed')">Mark Served/Gone</button>`;
            }

            card.innerHTML = cardContent + `<div style="margin-top:15px;">${buttons}</div>`;
            activeContainer.appendChild(card);
        }
    });

    // Update Counter
    const countSpan = document.getElementById('active-count');
    if(countSpan) countSpan.innerText = activeCount;
};

// 2. UPDATED TRACKING PAGE (Hide WhatsApp for Dine-in)
app.renderTracking = function() {
    const container = document.getElementById('active-orders');
    if (!container) return;
    
    const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
    container.innerHTML = '';

    if(myOrders.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:40px; color:#777;"><p>No active orders.</p></div>`;
        return;
    }

    myOrders.forEach(order => {
        const isCooking = order.status === 'Cooking' || order.status === 'Ready' || order.status === 'Completed';
        const isReady = order.status === 'Ready' || order.status === 'Completed';
        
        const itemStr = order.items.map(i => `${i.name} x${i.qty}`).join(', ');

        // --- NEW LOGIC: CONDITIONAL WHATSAPP ---
        let actionBox = '';
        
        if(order.status === 'Ready') {
            if (order.diningType === 'takeaway') {
                // TAKEAWAY: Dikhao Address aur WhatsApp Button
                actionBox = `
                    <div class="delivery-action-box fade-in" style="margin-top:15px; background:#f0fff4; padding:15px; border-radius:8px; border:1px dashed #2ecc71;">
                        <p style="font-weight:bold; color:#2ecc71; margin-bottom:5px;">Order Ready for Pickup/Delivery!</p>
                        <div class="input-group" style="display:flex; gap:10px; flex-wrap:wrap;">
                            <input type="text" id="addr-${order.id}" class="addr-input" style="flex:1; padding:10px; border:1px solid #ddd; border-radius:5px;" placeholder="Enter Delivery Address...">
                            <button class="btn-whatsapp" onclick="app.sendAddress('${order.id}', '${order.customerName}')" style="background:#25D366; color:white; border:none; padding:10px 15px; border-radius:5px; cursor:pointer; display:flex; align-items:center; gap:5px;">
                                <i class="fab fa-whatsapp"></i> Send Location
                            </button>
                        </div>
                    </div>
                `;
            } else {
                // DINE-IN: Sirf Message Dikhao (No WhatsApp)
                actionBox = `
                    <div style="margin-top:15px; background:#e3f2fd; padding:15px; border-radius:8px; border:1px solid #3498db; text-align:center;">
                        <p style="color:#2980b9; font-weight:bold; margin:0;">
                            <i class="fas fa-concierge-bell"></i> Food is Ready! Being served to your table.
                        </p>
                    </div>
                `;
            }
        }

        const card = document.createElement('div');
        card.className = 'order-card'; // Uses existing styles
        // Inline backup style just in case
        card.style.cssText = "background: #fff; border-radius: 12px; box-shadow: 0 5px 15px rgba(0,0,0,0.08); margin-bottom: 25px; padding: 20px; border-left: 5px solid #2ecc71;";
        
        card.innerHTML = `
            <div class="order-header" style="display:flex; justify-content:space-between; border-bottom:1px dashed #ddd; padding-bottom:10px; margin-bottom:15px; font-weight:bold;">
                <span>#${order.id}</span>
                <span style="color:${order.diningType === 'dinein' ? '#3498db' : '#e67e22'}">
                    ${order.diningType === 'dinein' ? 'Dine-in' : 'Takeaway'}
                </span>
            </div>
            <div class="order-body">
                <p><b>Name:</b> ${order.customerName}</p>
                <p><b>Items:</b> ${itemStr}</p>
                <div class="order-tracker" style="display:flex; justify-content:space-between; margin-top:25px;">
                    <div class="step completed" style="text-align:center;"><div class="step-icon" style="background:#2ecc71; color:white; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto;"><i class="fas fa-check"></i></div><p style="font-size:0.8rem; color:#2ecc71;">Placed</p></div>
                    
                    <div class="step ${isCooking ? 'active' : ''} ${isReady ? 'completed' : ''}" style="text-align:center;">
                        <div class="step-icon" style="background:${isCooking || isReady ? '#f39c12' : '#eee'}; color:${isCooking || isReady ? 'white' : '#ccc'}; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto;">
                            <i class="fas fa-fire"></i>
                        </div>
                        <p style="font-size:0.8rem; color:${isCooking || isReady ? '#f39c12' : '#999'};">Cooking</p>
                    </div>
                    
                    <div class="step ${isReady ? 'completed' : ''}" style="text-align:center;">
                        <div class="step-icon" style="background:${isReady ? '#2ecc71' : '#eee'}; color:${isReady ? 'white' : '#ccc'}; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto;">
                            <i class="fas fa-utensils"></i>
                        </div>
                        <p style="font-size:0.8rem; color:${isReady ? '#2ecc71' : '#999'};">Ready</p>
                    </div>
                </div>
            </div>
            ${actionBox}
        `;
        container.appendChild(card);
    });
};







/* =================================================================
   FINAL UPDATE: NAME, PHONE, AM/PM TIME (PASTE AT BOTTOM OF SCRIPT.JS)
   ================================================================= */

// 1. DATA SAVE KARNE WALA FUNCTION (Updated)
app.finalizeOrder = function() {
    // 1. Get Inputs
    const nameInput = document.getElementById('co-name');
    const phoneInput = document.getElementById('co-phone'); // New Phone Input

    // Validation
    if (!nameInput || nameInput.value.trim() === "") {
        alert("Please enter your Name (Naam zaroori hai!)");
        nameInput.focus();
        return;
    }

    // 2. Calculate Total
    const subtotal = this.state.cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const finalTotal = subtotal - this.state.discount;

    // 3. Booking Details (For Dine-in)
    let bookingDetails = null;
    if(this.state.diningType === 'dinein') {
        const guests = document.getElementById('co-guests').value || '2';
        const time = document.getElementById('co-time').value || 'Now';
        bookingDetails = { guests, time, type: 'Table Booking' };
    }

    // 4. GENERATE AM/PM TIME
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    // 5. Create Order Object
    const order = {
        id: 'GH-' + Math.floor(Math.random() * 10000),
        items: this.state.cart,
        total: finalTotal > 0 ? finalTotal : 0,
        status: 'Cooking',
        diningType: this.state.diningType,
        customerName: nameInput.value.trim(),
        customerPhone: phoneInput ? phoneInput.value.trim() : 'N/A', // Save Phone
        orderTime: timeString, // Save AM/PM Time
        booking: bookingDetails,
        timestamp: new Date().getTime()
    };

    // 6. Save to Local Storage
    const allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
    allOrders.unshift(order);
    localStorage.setItem('greenhut_orders', JSON.stringify(allOrders));

    const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
    myOrders.unshift(order);
    localStorage.setItem('greenhut_my_orders', JSON.stringify(myOrders));

    // Reset & Redirect
    this.state.cart = [];
    this.saveCart();
    this.updateCartUI();
    this.closeCheckoutModal();
    window.location.href = 'tracking.html';
};


// 2. STAFF DASHBOARD (Ab Phone aur Time dikhayega)
app.renderStaffDashboard = function() {
    const activeContainer = document.getElementById('staff-orders-list');
    const historyContainer = document.getElementById('staff-history-list');

    if(!activeContainer) return;

    const allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
    
    activeContainer.innerHTML = '';
    if(historyContainer) historyContainer.innerHTML = '';

    let activeCount = 0;

    if(allOrders.length === 0) {
        activeContainer.innerHTML = '<p>No orders found.</p>';
        return;
    }

    allOrders.forEach(order => {
        const itemSummary = order.items.map(i => `<b>${i.qty}x</b> ${i.name}`).join(', ');
        const phoneDisplay = order.customerPhone && order.customerPhone !== 'N/A' ? `<i class="fas fa-phone"></i> ${order.customerPhone}` : '';
        const timeDisplay = order.orderTime || 'Just now';

        // Badge Logic
        let typeBadge = '';
        if(order.diningType === 'dinein') {
            typeBadge = `<span style="background:#3498db; color:white; padding:2px 6px; border-radius:4px; font-size:0.8rem;">🍽️ Table (${order.booking ? order.booking.guests : '2'} Guests)</span>`;
        } else {
            typeBadge = `<span style="background:#e67e22; color:white; padding:2px 6px; border-radius:4px; font-size:0.8rem;">🥡 Takeaway</span>`;
        }

        const cardContent = `
            <div class="staff-order-header" style="display:flex; justify-content:space-between; margin-bottom:5px; border-bottom:1px solid #eee; padding-bottom:5px;">
                <div style="display:flex; flex-direction:column;">
                    <span style="font-size:1.1rem; color:#2c3e50;"><b>#${order.id}</b></span>
                    <span style="font-size:0.9rem; color:#555;">👤 ${order.customerName}</span>
                    <span style="font-size:0.85rem; color:#777;">${phoneDisplay}</span>
                </div>
                <div style="text-align:right;">
                    <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span>
                    <br><small style="color:#999; font-size:0.75rem;">🕒 ${timeDisplay}</small>
                </div>
            </div>
            <div style="margin-bottom:10px; margin-top:5px;">${typeBadge}</div>
            <p style="color:#444; font-size:0.95rem; background:#f1f1f1; padding:8px; border-radius:5px;">${itemSummary}</p>
            <div style="margin-top:5px; color:#27ae60; font-weight:bold; font-size:0.9rem;">Total Bill: ₹${order.total}</div>
        `;

        if(order.status === 'Completed') {
            if(historyContainer) {
                const card = document.createElement('div');
                card.className = 'history-card fade-in';
                card.style.cssText = "background: #f9f9f9; border: 1px solid #eee; padding: 15px; margin-bottom: 10px; border-radius: 8px; opacity: 0.8;";
                card.innerHTML = cardContent;
                historyContainer.appendChild(card);
            }
        } else {
            activeCount++;
            const card = document.createElement('div');
            card.className = 'staff-order-card fade-in';
            
            let buttons = '';
            if(order.status === 'Cooking') {
                buttons = `<button class="btn-action btn-ready" style="background:#f39c12; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer; width:100%; margin-top:10px;" onclick="app.updateOrderStatus('${order.id}', 'Ready')">Mark Ready</button>`;
            } else if(order.status === 'Ready') {
                buttons = `<button class="btn-action btn-served" style="background:#2ecc71; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer; width:100%; margin-top:10px;" onclick="app.updateOrderStatus('${order.id}', 'Completed')">Mark Served/Gone</button>`;
            }

            card.innerHTML = cardContent + buttons;
            activeContainer.appendChild(card);
        }
    });

    const countSpan = document.getElementById('active-count');
    if(countSpan) countSpan.innerText = activeCount;
};


// 3. TRACKING PAGE (User ko bhi apni Details dikhengi)
app.renderTracking = function() {
    const container = document.getElementById('active-orders');
    if (!container) return;
    
    const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
    container.innerHTML = '';

    if(myOrders.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:40px; color:#777;"><p>No active orders.</p></div>`;
        return;
    }

    myOrders.forEach(order => {
        const isCooking = order.status === 'Cooking' || order.status === 'Ready' || order.status === 'Completed';
        const isReady = order.status === 'Ready' || order.status === 'Completed';
        const itemStr = order.items.map(i => `${i.name} x${i.qty}`).join(', ');
        const timeDisplay = order.orderTime || 'Just now';
        const phoneDisplay = order.customerPhone && order.customerPhone !== 'N/A' ? order.customerPhone : '';

        // WhatsApp Logic
        let actionBox = '';
        if(order.status === 'Ready') {
            if (order.diningType === 'takeaway') {
                actionBox = `
                    <div class="delivery-action-box fade-in" style="margin-top:15px; background:#f0fff4; padding:15px; border-radius:8px; border:1px dashed #2ecc71;">
                        <p style="font-weight:bold; color:#2ecc71; margin-bottom:5px;">Order Ready!</p>
                        <div class="input-group" style="display:flex; gap:10px; flex-wrap:wrap;">
                            <input type="text" id="addr-${order.id}" class="addr-input" style="flex:1; padding:10px; border:1px solid #ddd; border-radius:5px;" placeholder="Delivery Address...">
                            <button class="btn-whatsapp" onclick="app.sendAddress('${order.id}', '${order.customerName}')" style="background:#25D366; color:white; border:none; padding:10px 15px; border-radius:5px; cursor:pointer; display:flex; align-items:center; gap:5px;">
                                <i class="fab fa-whatsapp"></i> Send
                            </button>
                        </div>
                    </div>
                `;
            } else {
                actionBox = `
                    <div style="margin-top:15px; background:#e3f2fd; padding:15px; border-radius:8px; border:1px solid #3498db; text-align:center;">
                        <p style="color:#2980b9; font-weight:bold; margin:0;"><i class="fas fa-concierge-bell"></i> Served to table.</p>
                    </div>
                `;
            }
        }

        const card = document.createElement('div');
        card.className = 'order-card';
        card.style.cssText = "background: #fff; border-radius: 12px; box-shadow: 0 5px 15px rgba(0,0,0,0.08); margin-bottom: 25px; padding: 20px; border-left: 5px solid #2ecc71;";
        
        card.innerHTML = `
            <div class="order-header" style="display:flex; justify-content:space-between; border-bottom:1px dashed #ddd; padding-bottom:10px; margin-bottom:15px; font-weight:bold;">
                <span>#${order.id} <span style="font-weight:normal; font-size:0.8rem; color:#888;">(${timeDisplay})</span></span>
                <span style="color:${order.diningType === 'dinein' ? '#3498db' : '#e67e22'}">
                    ${order.diningType === 'dinein' ? 'Dine-in' : 'Takeaway'}
                </span>
            </div>
            
            <div class="order-body">
                <div style="background:#f9f9f9; padding:10px; border-radius:5px; margin-bottom:15px; font-size:0.9rem;">
                    <p style="margin:0 0 5px 0;"><strong>Name:</strong> ${order.customerName}</p>
                    ${phoneDisplay ? `<p style="margin:0;"><strong>Phone:</strong> ${phoneDisplay}</p>` : ''}
                </div>

                <p style="margin-bottom:15px;"><b>Items:</b> ${itemStr}</p>
                
                <div class="order-tracker" style="display:flex; justify-content:space-between; margin-top:20px;">
                    <div class="step completed" style="text-align:center;">
                        <div class="step-icon" style="background:#2ecc71; color:white; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto;"><i class="fas fa-check"></i></div>
                        <p style="font-size:0.8rem; color:#2ecc71;">Placed</p>
                    </div>
                    <div class="step ${isCooking ? 'active' : ''} ${isReady ? 'completed' : ''}" style="text-align:center;">
                        <div class="step-icon" style="background:${isCooking || isReady ? '#f39c12' : '#eee'}; color:${isCooking || isReady ? 'white' : '#ccc'}; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto;"><i class="fas fa-fire"></i></div>
                        <p style="font-size:0.8rem; color:${isCooking || isReady ? '#f39c12' : '#999'};">Cooking</p>
                    </div>
                    <div class="step ${isReady ? 'completed' : ''}" style="text-align:center;">
                        <div class="step-icon" style="background:${isReady ? '#2ecc71' : '#eee'}; color:${isReady ? 'white' : '#ccc'}; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto;"><i class="fas fa-utensils"></i></div>
                        <p style="font-size:0.8rem; color:${isReady ? '#2ecc71' : '#999'};">Ready</p>
                    </div>
                </div>
            </div>
            ${actionBox}
        `;
        container.appendChild(card);
    });
};











/* =================================================================
   BUG FIXES: DATE, STAFF DETAILS, TRACKING STATUS (PASTE AT BOTTOM)
   ================================================================= */

// 1. FINALIZE ORDER (Fix: Capturing Date & Table Details properly)
app.finalizeOrder = function() {
    const nameInput = document.getElementById('co-name');
    const phoneInput = document.getElementById('co-phone');
    
    // Validation
    if (!nameInput || nameInput.value.trim() === "") {
        alert("Naam daalna zaroori hai!");
        nameInput.focus();
        return;
    }
    if (!phoneInput || phoneInput.value.trim() === "") {
        alert("Phone number daalna zaroori hai!");
        phoneInput.focus();
        return;
    }

    const subtotal = this.state.cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const finalTotal = subtotal - this.state.discount;

    // Booking Details Handling
    let bookingDetails = null;
    if(this.state.diningType === 'dinein') {
        const guests = document.getElementById('co-guests').value;
        const type = document.getElementById('co-type').value;
        
        // Date & Time Handling
        let date = document.getElementById('co-date').value;
        if(!date) { // Agar user ne date nahi dali to 'Today'
             const d = new Date();
             date = d.toISOString().split('T')[0];
        }
        
        let time = document.getElementById('co-time').value;
        if(!time) { // Agar user ne time nahi dala to 'Now'
             const d = new Date();
             time = d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        }

        bookingDetails = { guests, type, date, time };
    }

    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    const order = {
        id: 'GH-' + Math.floor(Math.random() * 10000),
        items: this.state.cart,
        total: finalTotal > 0 ? finalTotal : 0,
        status: 'Cooking', // Start status
        diningType: this.state.diningType,
        customerName: nameInput.value.trim(),
        customerPhone: phoneInput.value.trim(),
        orderTime: timeString,
        booking: bookingDetails, // Details Saved Here
        timestamp: new Date().getTime()
    };

    // Save to LocalStorage
    const allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
    allOrders.unshift(order);
    localStorage.setItem('greenhut_orders', JSON.stringify(allOrders));

    const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
    myOrders.unshift(order);
    localStorage.setItem('greenhut_my_orders', JSON.stringify(myOrders));

    this.state.cart = [];
    this.saveCart();
    this.updateCartUI();
    this.closeCheckoutModal();
    window.location.href = 'tracking.html';
};


// 2. STAFF DASHBOARD (Fix: Showing correct Table Details)
app.renderStaffDashboard = function() {
    const activeContainer = document.getElementById('staff-orders-list');
    const historyContainer = document.getElementById('staff-history-list');
    if(!activeContainer) return;

    const allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
    activeContainer.innerHTML = '';
    if(historyContainer) historyContainer.innerHTML = '';

    let activeCount = 0;
    if(allOrders.length === 0) { activeContainer.innerHTML = '<p>No orders found.</p>'; return; }

    allOrders.forEach(order => {
        const itemSummary = order.items.map(i => `<b>${i.qty}x</b> ${i.name}`).join(', ');
        
        // Dining Badge & Details Logic
        let infoBadge = '';
        if(order.diningType === 'dinein' && order.booking) {
            infoBadge = `
                <div style="background:#e3f2fd; color:#0d47a1; padding:8px; border-radius:5px; font-size:0.85rem; margin-bottom:10px; border-left:3px solid #3498db;">
                    <strong>🍽️ DINE-IN REQUEST</strong><br>
                    <span>📅 ${order.booking.date} | ⏰ ${order.booking.time}</span><br>
                    <span>👥 ${order.booking.guests} Guests | 🪑 ${order.booking.type}</span>
                </div>
            `;
        } else {
            infoBadge = `
                <div style="background:#fff3cd; color:#856404; padding:5px; border-radius:5px; font-size:0.85rem; margin-bottom:10px; border-left:3px solid #e67e22;">
                    <strong>🥡 TAKEAWAY ORDER</strong>
                </div>
            `;
        }

        const cardContent = `
            <div class="staff-order-header" style="display:flex; justify-content:space-between; margin-bottom:5px; border-bottom:1px solid #eee; padding-bottom:5px;">
                <div>
                    <span style="font-size:1.1rem; color:#2c3e50;"><b>#${order.id}</b></span><br>
                    <span style="font-size:0.9rem;">👤 ${order.customerName}</span><br>
                    <span style="font-size:0.85rem; color:#666;">📞 ${order.customerPhone}</span>
                </div>
                <div style="text-align:right;">
                    <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span>
                </div>
            </div>
            ${infoBadge} <p style="background:#f9f9f9; padding:5px; border-radius:4px; font-size:0.9rem;">${itemSummary}</p>
        `;

        if(order.status === 'Completed') {
            if(historyContainer) {
                const card = document.createElement('div');
                card.className = 'history-card fade-in';
                card.style.cssText = "background:#f9f9f9; padding:15px; margin-bottom:10px; border:1px solid #eee; opacity:0.7;";
                card.innerHTML = cardContent;
                historyContainer.appendChild(card);
            }
        } else {
            activeCount++;
            const card = document.createElement('div');
            card.className = 'staff-order-card fade-in';
            
            let buttons = '';
            if(order.status === 'Cooking') {
                buttons = `<button onclick="app.updateOrderStatus('${order.id}', 'Ready')" style="width:100%; background:#f39c12; color:white; border:none; padding:10px; border-radius:5px; cursor:pointer; margin-top:10px;">Mark Ready</button>`;
            } else if(order.status === 'Ready') {
                buttons = `<button onclick="app.updateOrderStatus('${order.id}', 'Completed')" style="width:100%; background:#2ecc71; color:white; border:none; padding:10px; border-radius:5px; cursor:pointer; margin-top:10px;">Mark Served (Complete)</button>`;
            }

            card.innerHTML = cardContent + buttons;
            activeContainer.appendChild(card);
        }
    });
    
    const countSpan = document.getElementById('active-count');
    if(countSpan) countSpan.innerText = activeCount;
};


// 3. TRACKING PAGE (Fix: Status Stuck Issue)
app.renderTracking = function() {
    const container = document.getElementById('active-orders');
    if (!container) return;
    
    const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
    container.innerHTML = '';
    if(myOrders.length === 0) { container.innerHTML = '<p style="text-align:center; padding:40px; color:#777;">No active orders.</p>'; return; }

    myOrders.forEach(order => {
        // LOGIC FIX: 'Completed' should also count as Ready/Cooking for visuals
        const isCooking = ['Cooking', 'Ready', 'Completed'].includes(order.status);
        const isReady = ['Ready', 'Completed'].includes(order.status);
        const isCompleted = order.status === 'Completed';

        const itemStr = order.items.map(i => `${i.name} x${i.qty}`).join(', ');

        let statusMessage = '';
        let actionBox = '';

        if(isCompleted) {
             statusMessage = `<span style="color:#2ecc71; font-weight:bold;">Order Served / Picked up</span>`;
        } else if(isReady) {
             statusMessage = `<span style="color:#2ecc71; font-weight:bold;">Order is Ready!</span>`;
             // WhatsApp Logic (Only if NOT completed yet)
             if(order.diningType === 'takeaway') {
                actionBox = `
                    <div style="margin-top:15px; background:#f0fff4; padding:15px; border-radius:8px; border:1px dashed #2ecc71;">
                        <p style="color:#2ecc71; font-weight:bold; margin-bottom:5px;">Ready for Pickup!</p>
                        <div style="display:flex; gap:5px;">
                            <input type="text" id="addr-${order.id}" style="flex:1; padding:8px;" placeholder="Address...">
                            <button onclick="app.sendAddress('${order.id}', '${order.customerName}')" style="background:#25D366; color:white; border:none; padding:8px 15px; cursor:pointer;">Send</button>
                        </div>
                    </div>`;
             } else {
                 actionBox = `<div style="margin-top:10px; background:#e3f2fd; padding:10px; text-align:center; color:#0d47a1;">Being served to your table.</div>`;
             }
        } else {
             statusMessage = `<span style="color:#f39c12; font-weight:bold;">Cooking in progress...</span>`;
        }

        const card = document.createElement('div');
        card.className = 'order-card';
        card.style.cssText = "background:#fff; padding:20px; border-radius:10px; margin-bottom:20px; box-shadow:0 5px 15px rgba(0,0,0,0.1); border-left:5px solid #2ecc71;";
        
        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid #eee; padding-bottom:10px; margin-bottom:10px;">
                <b>#${order.id}</b>
                <span style="text-transform:uppercase; font-size:0.8rem; font-weight:bold; color:#777;">${order.diningType}</span>
            </div>
            <p><b>Name:</b> ${order.customerName}</p>
            <p><b>Items:</b> ${itemStr}</p>
            <p style="margin-top:10px;">Status: ${statusMessage}</p>

            <div class="order-tracker" style="display:flex; justify-content:space-between; margin-top:20px; text-align:center;">
                <div style="flex:1; color:#2ecc71;">
                    <div style="width:30px; height:30px; background:#2ecc71; color:white; border-radius:50%; margin:0 auto; display:flex; align-items:center; justify-content:center;"><i class="fas fa-check"></i></div>
                    <small>Placed</small>
                </div>
                <div style="flex:1; color:${isCooking ? '#f39c12' : '#ccc'};">
                    <div style="width:30px; height:30px; background:${isCooking ? '#f39c12' : '#eee'}; color:${isCooking ? 'white' : '#999'}; border-radius:50%; margin:0 auto; display:flex; align-items:center; justify-content:center;"><i class="fas fa-fire"></i></div>
                    <small>Cooking</small>
                </div>
                <div style="flex:1; color:${isReady ? '#2ecc71' : '#ccc'};">
                    <div style="width:30px; height:30px; background:${isReady ? '#2ecc71' : '#eee'}; color:${isReady ? 'white' : '#999'}; border-radius:50%; margin:0 auto; display:flex; align-items:center; justify-content:center;"><i class="fas fa-utensils"></i></div>
                    <small>Ready</small>
                </div>
            </div>
            ${actionBox}
        `;
        container.appendChild(card);
    });
};












/* =========================================
   UI HELPERS FOR NEW CHECKOUT MODAL
   ========================================= */

// Guest Selection Logic
function selectGuest(element, value) {
    // 1. Update Hidden Input Value (Jo database me jayega)
    document.getElementById('co-guests').value = value;

    // 2. Remove 'selected' class from all chips
    const chips = document.querySelectorAll('#guest-chips .selection-chip');
    chips.forEach(chip => chip.classList.remove('selected'));

    // 3. Add 'selected' class to clicked chip
    element.classList.add('selected');
}

// Seating Selection Logic
function selectSeating(element, value) {
    // 1. Update Hidden Input Value
    document.getElementById('co-type').value = value;

    // 2. Visual Update
    const chips = document.querySelectorAll('#seating-chips .selection-chip');
    chips.forEach(chip => chip.classList.remove('selected'));
    
    element.classList.add('selected');
}







/* =========================================
   BOOKING PAGE LOGIC (Paste at bottom of script.js)
   ========================================= */

app.handleBooking = function(e) {
    e.preventDefault(); // Form reload rokta hai

    // 1. Get Values
    const name = document.getElementById('bk-name').value;
    const phone = document.getElementById('bk-phone').value;
    const date = document.getElementById('bk-date').value;
    const time = document.getElementById('bk-time').value;
    const guests = document.getElementById('bk-guests').value;
    const type = document.getElementById('bk-type').value;

    if(!name || !phone || !date || !time) {
        alert("Please fill all details");
        return;
    }

    // 2. Create Order Object (Booking Only)
    // Hum isse 'greenhut_orders' me save karenge taki Staff dekh sake
    const order = {
        id: 'BK-' + Math.floor(Math.random() * 10000), // BK for Booking
        items: [], // Abhi food nahi hai, empty list
        total: 0,
        status: 'Booked', // New Status for Staff
        diningType: 'dinein', // Important for Staff Layout
        customerName: name,
        customerPhone: phone,
        orderTime: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
        booking: { 
            guests: guests, 
            time: time, 
            date: date, 
            type: type 
        },
        timestamp: new Date().getTime()
    };

    // 3. Save to Local Storage (Same logic as Checkout)
    const allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
    allOrders.unshift(order);
    localStorage.setItem('greenhut_orders', JSON.stringify(allOrders));

    const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
    myOrders.unshift(order);
    localStorage.setItem('greenhut_my_orders', JSON.stringify(myOrders));

    // 4. Show Success Modal
    document.getElementById('booking-success-modal').style.display = 'flex';
};







/* =================================================================
   FINAL NOTIFICATION SYSTEM (Staff Sound + User Enjoy Popup)
   Paste this at the very bottom of script.js
   ================================================================= */

// 1. GLOBAL STATE FOR NOTIFICATIONS
app.state.lastOrderCount = 0; // To track new orders
app.state.servedPopupShown = false; // To show 'Enjoy' popup only once

// Sound File (Simple Bell)
const notificationSound = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");

// 2. UPDATED STAFF DASHBOARD (With Sound Alert)
app.renderStaffDashboard = function() {
    const activeContainer = document.getElementById('staff-orders-list');
    const historyContainer = document.getElementById('staff-history-list');
    if(!activeContainer) return;

    const allOrders = JSON.parse(localStorage.getItem('greenhut_orders') || '[]');
    
    // --- NEW ORDER ALERT LOGIC ---
    // Agar pehle se zyada orders hain, matlab naya order aya hai!
    if (allOrders.length > app.state.lastOrderCount) {
        if(app.state.lastOrderCount !== 0) { // Page load hone par awaz na kare
            notificationSound.play().catch(e => console.log("Audio permission needed"));
            app.showNotification("🔔 New Order Received!", "info");
        }
        app.state.lastOrderCount = allOrders.length; // Count update karo
    }
    // -----------------------------

    activeContainer.innerHTML = '';
    if(historyContainer) historyContainer.innerHTML = '';

    let activeCount = 0;
    if(allOrders.length === 0) { activeContainer.innerHTML = '<p>No orders found.</p>'; return; }

    allOrders.forEach(order => {
        const itemSummary = order.items.length > 0 ? order.items.map(i => `<b>${i.qty}x</b> ${i.name}`).join(', ') : 'Table Booking Only';
        
        // Badge Logic
        let infoBadge = '';
        if(order.diningType === 'dinein') {
            const guestInfo = order.booking ? `${order.booking.guests} Guests` : 'Dine-in';
            infoBadge = `<span style="background:#3498db; color:white; padding:2px 8px; border-radius:4px; font-size:0.8rem;">🍽️ Table (${guestInfo})</span>`;
        } else {
            infoBadge = `<span style="background:#e67e22; color:white; padding:2px 8px; border-radius:4px; font-size:0.8rem;">🥡 Takeaway</span>`;
        }

        const cardContent = `
            <div class="staff-order-header" style="display:flex; justify-content:space-between; margin-bottom:5px; border-bottom:1px solid #eee; padding-bottom:5px;">
                <div>
                    <span style="font-size:1.1rem; color:#2c3e50;"><b>#${order.id}</b></span><br>
                    <span style="font-size:0.9rem;">👤 ${order.customerName}</span>
                </div>
                <div style="text-align:right;">
                    <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span>
                </div>
            </div>
            <div style="margin-bottom:10px;">${infoBadge}</div>
            <p style="background:#f9f9f9; padding:8px; border-radius:5px; font-size:0.9rem; color:#444;">${itemSummary}</p>
        `;

        if(order.status === 'Completed') {
            if(historyContainer) {
                const card = document.createElement('div');
                card.className = 'history-card fade-in';
                card.style.cssText = "background:#f9f9f9; padding:15px; margin-bottom:10px; border:1px solid #eee; opacity:0.7;";
                card.innerHTML = cardContent + `<small style="color:green;">✔ Served</small>`;
                historyContainer.appendChild(card);
            }
        } else {
            activeCount++;
            const card = document.createElement('div');
            card.className = 'staff-order-card fade-in';
            
            let buttons = '';
            // Buttons logic based on status
            if(order.status === 'Booked') {
                buttons = `<button onclick="app.updateOrderStatus('${order.id}', 'Cooking')" style="width:100%; background:#3498db; color:white; border:none; padding:10px; border-radius:5px; cursor:pointer; margin-top:10px;">Confirm & Start Order</button>`;
            } else if(order.status === 'Cooking') {
                buttons = `<button onclick="app.updateOrderStatus('${order.id}', 'Ready')" style="width:100%; background:#f39c12; color:white; border:none; padding:10px; border-radius:5px; cursor:pointer; margin-top:10px;">Mark Ready</button>`;
            } else if(order.status === 'Ready') {
                buttons = `<button onclick="app.updateOrderStatus('${order.id}', 'Completed')" style="width:100%; background:#2ecc71; color:white; border:none; padding:10px; border-radius:5px; cursor:pointer; margin-top:10px;">Mark Served (Complete)</button>`;
            }

            card.innerHTML = cardContent + buttons;
            activeContainer.appendChild(card);
        }
    });
    
    const countSpan = document.getElementById('active-count');
    if(countSpan) countSpan.innerText = activeCount;
};

// 3. UPDATED TRACKING (With 'Enjoy Meal' Popup)
app.renderTracking = function() {
    const container = document.getElementById('active-orders');
    if (!container) return;
    
    const myOrders = JSON.parse(localStorage.getItem('greenhut_my_orders') || '[]');
    container.innerHTML = '';
    if(myOrders.length === 0) { container.innerHTML = '<p style="text-align:center; padding:40px; color:#777;">No active orders.</p>'; return; }

    myOrders.forEach(order => {
        const isCooking = ['Cooking', 'Ready', 'Completed'].includes(order.status);
        const isReady = ['Ready', 'Completed'].includes(order.status);
        const isCompleted = order.status === 'Completed';

        // --- NEW: SERVED POPUP LOGIC ---
        if(isCompleted && !app.state.servedPopupShown) {
            // Create a temporary Modal for Enjoy Meal
            const enjoyModal = document.createElement('div');
            enjoyModal.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.8); z-index:9999; display:flex; justify-content:center; align-items:center; animation:fadeIn 0.5s;";
            enjoyModal.innerHTML = `
                <div style="background:white; padding:30px; border-radius:20px; text-align:center; width:90%; max-width:350px;">
                    <i class="fas fa-smile-beam" style="font-size:4rem; color:#2ecc71; margin-bottom:20px;"></i>
                    <h2 style="color:#2c3e50;">Enjoy Your Meal!</h2>
                    <p style="color:#666; margin-bottom:20px;">Your food has been served. Have a great time at Green Hut!</p>
                    <button onclick="this.parentElement.parentElement.remove()" style="background:#2ecc71; color:white; padding:10px 20px; border:none; border-radius:50px; font-weight:bold; cursor:pointer;">Thank You</button>
                </div>
            `;
            document.body.appendChild(enjoyModal);
            app.state.servedPopupShown = true; // Taaki bar bar popup na aaye
        }
        // ---------------------------------

        const itemStr = order.items.length > 0 ? order.items.map(i => `${i.name} x${i.qty}`).join(', ') : 'Table Reservation';
        
        // Status Message Logic
        let statusMsg = '';
        if(order.status === 'Booked') statusMsg = '<span style="color:#3498db;">Reservation Confirmed</span>';
        else if(order.status === 'Cooking') statusMsg = '<span style="color:#e67e22;">Preparing your food...</span>';
        else if(order.status === 'Ready') statusMsg = '<span style="color:#2ecc71;">Order is Ready!</span>';
        else if(order.status === 'Completed') statusMsg = '<span style="color:#27ae60;"><b>Served / Completed</b></span>';

        // WhatsApp Logic (Only for Takeaway & Ready)
        let actionBox = '';
        if(order.status === 'Ready' && order.diningType === 'takeaway') {
            actionBox = `
                <div style="margin-top:15px; background:#f0fff4; padding:15px; border-radius:8px; border:1px dashed #2ecc71;">
                    <p style="color:#2ecc71; font-weight:bold; margin-bottom:5px;">Ready for Pickup!</p>
                    <div style="display:flex; gap:5px;">
                        <input type="text" id="addr-${order.id}" style="flex:1; padding:8px; border:1px solid #ddd; border-radius:4px;" placeholder="Address...">
                        <button onclick="app.sendAddress('${order.id}', '${order.customerName}')" style="background:#25D366; color:white; border:none; padding:8px 12px; border-radius:4px; cursor:pointer;">Send</button>
                    </div>
                </div>`;
        }

        const card = document.createElement('div');
        card.className = 'order-card';
        card.style.cssText = "background:#fff; padding:20px; border-radius:10px; margin-bottom:20px; box-shadow:0 5px 15px rgba(0,0,0,0.1); border-left:5px solid #2ecc71;";
        
        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; border-bottom:1px solid #eee; padding-bottom:10px; margin-bottom:10px;">
                <b>#${order.id}</b>
                <span style="text-transform:uppercase; font-size:0.8rem; font-weight:bold; color:#777;">${order.diningType}</span>
            </div>
            <p><b>Name:</b> ${order.customerName}</p>
            <p><b>Details:</b> ${itemStr}</p>
            <p style="margin-top:10px;">Status: ${statusMsg}</p>

            <div class="order-tracker" style="display:flex; justify-content:space-between; margin-top:20px; text-align:center;">
                <div style="flex:1; color:#2ecc71;">
                    <div style="width:30px; height:30px; background:#2ecc71; color:white; border-radius:50%; margin:0 auto; display:flex; align-items:center; justify-content:center;"><i class="fas fa-check"></i></div>
                    <small>Placed</small>
                </div>
                <div style="flex:1; color:${isCooking ? '#e67e22' : '#ccc'};">
                    <div style="width:30px; height:30px; background:${isCooking ? '#e67e22' : '#eee'}; color:${isCooking ? 'white' : '#999'}; border-radius:50%; margin:0 auto; display:flex; align-items:center; justify-content:center;"><i class="fas fa-fire"></i></div>
                    <small>Cooking</small>
                </div>
                <div style="flex:1; color:${isReady ? '#2ecc71' : '#ccc'};">
                    <div style="width:30px; height:30px; background:${isReady ? '#2ecc71' : '#eee'}; color:${isReady ? 'white' : '#999'}; border-radius:50%; margin:0 auto; display:flex; align-items:center; justify-content:center;"><i class="fas fa-utensils"></i></div>
                    <small>${isCompleted ? 'Served' : 'Ready'}</small>
                </div>
            </div>
            ${actionBox}
        `;
        container.appendChild(card);
    });
};