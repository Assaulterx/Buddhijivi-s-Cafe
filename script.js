/**
 * BUDDIHIJIVI'S CAFE - FRONTEND LOGIC
 * Static menu and cart behavior. PHP backend can be added separately.
 */

let cart = [];
let allProducts = [];
let activeFilter = 'all';

const menuProducts = [
    {
        id: 101,
        name: 'Velvet Latte',
        description: 'Double espresso folded into silky steamed milk with a cocoa finish.',
        price: 149,
        category: 'coffee',
        image_url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=700&auto=format&fit=crop'
    },
    {
        id: 102,
        name: 'Monsoon Cold Brew',
        description: 'Slow-steeped coffee served over ice with orange peel and jaggery notes.',
        price: 179,
        category: 'cold',
        image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=700&auto=format&fit=crop'
    },
    {
        id: 103,
        name: 'Classic Cappuccino',
        description: 'A balanced cup with bold espresso, tight foam, and toasted aromatics.',
        price: 139,
        category: 'coffee',
        image_url: 'https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=700&auto=format&fit=crop'
    },
    {
        id: 104,
        name: 'Butter Croissant',
        description: 'Flaky, golden layers baked fresh for a soft morning bite.',
        price: 119,
        category: 'bakery',
        image_url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=700&auto=format&fit=crop'
    },
    {
        id: 105,
        name: 'Mocha Frappe',
        description: 'Cold espresso, dark chocolate, and milk blended into a creamy finish.',
        price: 189,
        category: 'cold',
        image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=700&auto=format&fit=crop'
    },
    {
        id: 106,
        name: 'Cinnamon Roll',
        description: 'Warm spiral pastry with cinnamon sugar and a light vanilla glaze.',
        price: 129,
        category: 'bakery',
        image_url: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?q=80&w=700&auto=format&fit=crop'
    }
];

const moodSuggestions = {
    focus: 'For deep work, try the Classic Cappuccino: bold espresso, clean foam, and no distractions.',
    chill: 'For a slow break, pick the Monsoon Cold Brew: cool, citrusy, and easy to sip.',
    sweet: 'For a treat, pair the Mocha Frappe with a Cinnamon Roll.'
};

document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initScrollAnimations();
    initSearch();
    initCart();
    initMenuFilters();
    initBrewMood();
    initContactForm();
    await loadProducts();
});

/**
 * 1. PRODUCT DATA
 */
async function loadProducts() {
    try {
        const response = await fetch('php/get-products.php');
        const result = await response.json();

        if (!response.ok || !result.success || !Array.isArray(result.products)) {
            throw new Error(result.message || 'Unable to load products');
        }

        allProducts = result.products;
    } catch (error) {
        console.warn('Using local menu data:', error.message);
        allProducts = menuProducts;
    }

    renderMenu(allProducts);
}

/**
 * 2. THEME MANAGEMENT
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
 * 3. MENU RENDERING
 */
function renderMenu(items) {
    const container = document.getElementById('menu-container');
    if (!container) return;

    const visibleItems = activeFilter === 'all'
        ? items
        : items.filter(item => (item.category || '').toLowerCase() === activeFilter);

    if (visibleItems.length === 0) {
        container.innerHTML = '<div class="empty-state menu-empty">No items found in this category yet.</div>';
        return;
    }

    container.innerHTML = visibleItems.map(item => `
        <div class="menu-card reveal">
            <div class="menu-img">
                <img src="${item.image_url}" alt="${item.name}">
            </div>
            <div class="menu-info">
                <span class="menu-category">${item.category || 'special'}</span>
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <span class="price">₹${parseFloat(item.price).toFixed(0)}</span>
                <button class="btn-add" onclick="addToCart(${item.id})">Add to Order</button>
            </div>
        </div>
    `).join('');

    initScrollAnimations();
}

function initMenuFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            activeFilter = button.dataset.filter;
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            renderMenu(allProducts);
        });
    });
}

function initBrewMood() {
    const moodButtons = document.querySelectorAll('.mood-btn');
    const moodCopy = document.getElementById('mood-copy');

    moodButtons.forEach(button => {
        button.addEventListener('click', () => {
            moodButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            moodCopy.textContent = moodSuggestions[button.dataset.mood];
        });
    });
}

/**
 * 4. SEARCH ENGINE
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
 * 5. CART & CHECKOUT LOGIC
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
        cartTotalAmount.textContent = '₹0';
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image_url}" class="cart-item-img" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${item.quantity} x ₹${parseFloat(item.price).toFixed(0)}</p>
            </div>
            <button class="remove-item-btn" onclick="removeFromCart(${item.id})">&times;</button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalAmount.textContent = `₹${total.toFixed(0)}`;
}

window.removeFromCart = (productId) => {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
};

async function handleCheckout() {
    if (cart.length === 0) return alert("Cart is empty!");

    const customerName = document.getElementById('customer-name').value.trim();
    const customerPhone = document.getElementById('customer-phone').value.trim();
    const customerEmail = document.getElementById('customer-email').value.trim();

    if (!customerName || !customerPhone) {
        alert('Please enter your name and phone number.');
        return;
    }

    try {
        const response = await fetch('php/place-order.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customer_name: customerName,
                customer_phone: customerPhone,
                customer_email: customerEmail,
                items: cart.map(item => ({
                    id: item.id,
                    quantity: item.quantity,
                })),
            }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Unable to place order');
        }

        alert(`Order placed successfully! Your order number is #${result.order_id}.`);
        cart = [];
        updateCartUI();
        document.getElementById('checkout-form').reset();
        document.getElementById('cart-drawer').classList.remove('active');
    } catch (error) {
        alert(error.message);
    }
}

/**
 * 6. CONTACT FORM
 */
function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    const status = document.getElementById('contact-status');

    if (!contactForm || !status) return;

    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const message = document.getElementById('contact-message').value.trim();

        status.textContent = 'Sending...';
        status.className = 'form-status';

        try {
            const response = await fetch('php/contact.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, message }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Unable to send message');
            }

            status.textContent = 'Message sent. We will get back to you soon.';
            status.classList.add('success');
            contactForm.reset();
        } catch (error) {
            status.textContent = error.message;
            status.classList.add('error');
        }
    });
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
