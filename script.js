/**
 * BUDDIHIJIVI'S CAFE - PRODUCTION LOGIC
 * Full Integration: Supabase + Razorpay + Vercel
 */

// 1. SUPABASE CONFIGURATION
const SUPABASE_URL = 'https://ifkxkkltuxennwrcuucb.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlma3hra2x0dXhlbm53cmN1cbIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5Mjc1NDEsImV4cCI6MjA5MjUwMzU0MX0.PYFoSgSkblX5k8WIWMzHoP0BzSor14wVnpSPlrW3qoU';

let supabaseClient = null;
let cart = [];
let allProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initScrollAnimations();
    initSearch();
    initCart();
    await initSupabase();
});

/**
 * 2. SUPABASE & DATA FETCHING
 */
async function initSupabase() {
    try {
        supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log("Connected to Supabase.");

        const { data: products, error } = await supabaseClient
            .from('products')
            .select('*')
            .eq('is_available', true);

        if (error) throw error;
        allProducts = products;
        renderMenu(allProducts);
    } catch (err) {
        console.error("Supabase failed:", err.message);
    }
}

/**
 * 3. THEME MANAGEMENT
 */
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const icon = themeToggle.querySelector('.icon');

    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    let currentTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');

    setTheme(currentTheme);

    themeToggle.addEventListener('click', () => {
        const newTheme = htmlElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });

    function setTheme(theme) {
        htmlElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

/**
 * 4. MENU RENDERING
 */
function renderMenu(items) {
    const container = document.getElementById('menu-container');
    if (!container) return;

    container.innerHTML = items.map(item => `
        <div class="menu-card reveal">
            <div class="menu-img">
                <img src="${item.image_url || item.image}" alt="${item.name}">
            </div>
            <div class="menu-info">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <span class="price">$${parseFloat(item.price).toFixed(2)}</span>
                <button class="btn-add" onclick="addToCart(${item.id})">Add to Order</button>
            </div>
        </div>
    `).join('');

    initScrollAnimations();
}

/**
 * 5. SEARCH ENGINE
 */
function initSearch() {
    const searchInput = document.getElementById('product-search');
    const dropdown = document.getElementById('search-dropdown');

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.menu-card');

        if (!query) {
            cards.forEach(card => card.style.display = 'block');
            dropdown.classList.add('hidden');
            return;
        }

        dropdown.innerHTML = '';
        let foundAny = false;

        cards.forEach(card => {
            const name = card.querySelector('h3').textContent.toLowerCase();
            const desc = card.querySelector('p').textContent.toLowerCase();

            if (name.includes(query) || desc.includes(query)) {
                card.style.display = 'block';
                const li = document.createElement('li');
                li.textContent = card.querySelector('h3').textContent;
                li.onclick = () => {
                    searchInput.value = card.querySelector('h3').textContent;
                    dropdown.classList.add('hidden');
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                };
                dropdown.appendChild(li);
                foundAny = true;
            } else {
                card.style.display = 'none';
            }
        });

        if (foundAny) {
            dropdown.classList.remove('hidden');
        } else {
            dropdown.classList.add('hidden');
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            dropdown.classList.add('hidden');
        }
    });
}

/**
 * 6. CART & CHECKOUT LOGIC
 */
function initCart() {
    const cartToggle = document.getElementById('cart-toggle');
    const closeCart = document.getElementById('close-cart');
    const cartDrawer = document.getElementById('cart-drawer');
    const checkoutBtn = document.getElementById('checkout-btn');

    cartToggle.addEventListener('click', () => cartDrawer.classList.add('active'));
    closeCart.addEventListener('click', () => cartDrawer.classList.remove('active'));
    checkoutBtn.addEventListener('click', handleCheckout);
}

window.addToCart = (productId) => {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    document.getElementById('cart-drawer').classList.add('active');
};

function updateCartUI() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotalAmount = document.getElementById('cart-total-amount');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty.</p>';
        cartTotalAmount.textContent = '$0.00';
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image_url || item.image}" class="cart-item-img" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${item.quantity} x $${parseFloat(item.price).toFixed(2)}</p>
            </div>
            <button class="remove-item-btn" onclick="removeFromCart(${item.id})">&times;</button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalAmount.textContent = `$${total.toFixed(2)}`;
}

window.removeFromCart = (productId) => {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
};

async function handleCheckout() {
    if (cart.length === 0) return alert("Cart is empty!");

    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    try {
        // 1. Call our backend to create a Razorpay Order
        const response = await fetch('/api/create-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: totalAmount })
        });

        const order = await response.json();
        if (order.error) throw new Error(order.error);

        // 2. Open Razorpay Checkout
        const options = {
            "key": "RxXJwjSmNuvhIDvREzOLZpCB", // ⚠️ REPLACE WITH YOUR TEST KEY
            "amount": order.amount,
            "currency": "INR",
            "name": "Buddihijivi's Cafe",
            "description": "Order Payment",
            "order_id": order.id,
            "handler": async function (response) {
                // 3. Verify Payment with our backend
                const verifyRes = await fetch('/api/verify-payment', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                        amount: totalAmount,
                        items: cart
                    })
                });

                const verifyData = await verifyRes.json();

                if (verifyData.status === 'success') {
                    alert("Payment Successful! Your order is being prepared.");
                    cart = [];
                    updateCartUI();
                    document.getElementById('cart-drawer').classList.remove('active');
                } else {
                    alert("Payment verification failed. Please contact support.");
                }
            },
            "prefill": {
                "name": "Customer",
                "email": "customer@example.com"
            },
            "theme": { "color": "#8B5E3C" }
        };

        const rzp = new Razorpay(options);
        rzp.open();

    } catch (error) {
        console.error("Checkout error:", error);
        alert("Checkout failed. Please check your connection.");
    }
}

/**
 * 7. SCROLL REVEAL
 */
function initScrollAnimations() {
    const observerOptions = { threshold: 0.15 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => observer.observe(el));
}
