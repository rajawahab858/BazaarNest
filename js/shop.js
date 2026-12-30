// Checkout, tracking, account, product details and info pages (frontend demo)
"use strict";

const ORDERS_KEY = "bazaarNestOrders";
const USER_KEY = "bazaarNestUser";
const MESSAGES_KEY = "bazaarNestMessages";
const STATUSES = ["Placed", "Confirmed", "Shipped", "Delivered"];
const modal = $("modal");

const list = key => { const data = loadJSON(key, []); return Array.isArray(data) ? data : []; };
const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const user = () => loadJSON(USER_KEY, null);
const deliveryFee = subtotal => subtotal >= 5000 ? 0 : 250;
const PHONE = 'type="tel" name="phone" required pattern="03[0-9]{9}" placeholder="03001234567" title="11 digits, starting with 03"';

function openModal(html) {
    closeDrawer();
    $("modalBody").innerHTML = html;
    if (!modal.open) modal.showModal();
}
modal.querySelector(".modal-close").addEventListener("click", () => modal.close());
modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });

function onSubmit(handler) {
    const form = $("modalBody").querySelector("form");
    form.addEventListener("submit", event => {
        event.preventDefault();
        const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
        const empty = [...form.elements].find(el => el.required && !el.value.trim());
        if (empty) return showToast("Please fill in all required fields");
        handler(data);
    });
}

/* Product details */
function openProduct(id) {
    const p = allProducts.find(item => item.id === id);
    if (!p) return;
    openModal(`<div class="detail">
        <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}">
        <div>
            <small>${escapeHTML(p.brand)} · ${escapeHTML(p.category)}</small>
            <h2>${escapeHTML(p.name)}</h2>
            <p class="product-price">${formatPrice(p.price)}</p>
            <p>${p.price >= 5000 ? "Free delivery" : "Delivery: " + formatPrice(250)} · Cash on delivery</p>
            <button type="button" class="primary-btn" data-cart="${p.id}">Add to Cart</button>
        </div>
    </div>`);
}

/* Checkout */
function openCheckout() {
    const items = cart.map(c => {
        const p = allProducts.find(item => item.id === c.id);
        return { name: p.name, price: p.price, quantity: c.quantity };
    });
    if (!items.length) return showToast("Your cart is empty");
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const fee = deliveryFee(subtotal);
    const me = user() || {};
    openModal(`<h2>Checkout</h2>
        <p class="note">Demo store: no real order is placed and nothing is charged.</p>
        <form>
            <label>Full name<input name="name" required value="${escapeHTML(me.name || "")}"></label>
            <label>Mobile number<input ${PHONE} value="${escapeHTML(me.phone || "")}"></label>
            <label>City<input name="city" required></label>
            <label>Address<textarea name="address" required></textarea></label>
            <div class="summary">
                <p><span>Subtotal</span><span>${formatPrice(subtotal)}</span></p>
                <p><span>Delivery</span><span>${fee ? formatPrice(fee) : "Free"}</span></p>
                <p><strong>Total</strong><strong>${formatPrice(subtotal + fee)}</strong></p>
                <p><span>Payment</span><span>Cash on delivery</span></p>
            </div>
            <button class="primary-btn">Place Order</button>
        </form>`);
    onSubmit(data => {
        const order = { ...data, id: "BN-" + Date.now().toString(36).toUpperCase(), items, total: subtotal + fee, status: STATUSES[0], date: new Date().toISOString() };
        store(ORDERS_KEY, [order, ...list(ORDERS_KEY)]);
        cart = [];
        saveData();
        openModal(`<h2>Order placed</h2><p>Your order number is <strong>${order.id}</strong>.</p>
            <p class="note">Keep it to track your order.</p>${orderCard(order)}`);
    });
}

function orderCard(order) {
    const step = STATUSES.indexOf(order.status);
    return `<div class="order">
        <p><strong>${escapeHTML(order.id)}</strong> · ${new Date(order.date).toLocaleDateString("en-PK")} · ${formatPrice(order.total)}</p>
        <ul>${order.items.map(i => `<li>${escapeHTML(i.name)} × ${Number(i.quantity)}</li>`).join("")}</ul>
        ${order.status === "Cancelled" ? "<p><strong>Cancelled</strong></p>" :
            `<ol class="timeline">${STATUSES.map((s, i) => `<li class="${i <= step ? "done" : ""}">${s}</li>`).join("")}</ol>`}
    </div>`;
}

/* Tracking */
function openTracking() {
    openModal(`<h2>Track your order</h2>
        <form>
            <label>Order number<input name="id" required placeholder="BN-XXXXXXXX"></label>
            <label>Mobile number<input ${PHONE}></label>
            <button class="primary-btn">Track</button>
        </form><div id="trackResult"></div>`);
    onSubmit(data => {
        const order = list(ORDERS_KEY).find(o => o.id === data.id.toUpperCase() && o.phone === data.phone);
        $("trackResult").innerHTML = order ? orderCard(order) : "<p class='note'>No order found with these details.</p>";
    });
}

/* Account: a local profile only, so no password is collected */
function openAccount() {
    const me = user();
    if (!me) {
        openModal(`<h2>Sign in</h2><p class="note">Demo profile, saved only in this browser.</p>
            <form>
                <label>Full name<input name="name" required></label>
                <label>Mobile number<input ${PHONE}></label>
                <button class="primary-btn">Continue</button>
            </form>`);
        return onSubmit(data => { store(USER_KEY, data); updateLoginButton(); openAccount(); });
    }
    const mine = list(ORDERS_KEY).filter(o => o.phone === me.phone);
    openModal(`<h2>Hello, ${escapeHTML(me.name)}</h2><h3>My orders</h3>
        ${mine.map(orderCard).join("") || "<p class='note'>No orders yet.</p>"}
        <button type="button" class="primary-btn" id="logoutBtn">Log out</button>`);
    $("logoutBtn").addEventListener("click", () => {
        localStorage.removeItem(USER_KEY);
        updateLoginButton();
        modal.close();
        showToast("Logged out");
    });
}
function updateLoginButton() {
    const me = user();
    $("loginBtn").innerHTML = `<i class="fa-regular fa-user"></i> ${me ? escapeHTML(me.name.split(" ")[0]) : "Login"}`;
}

/* Info pages */
const INFO = {
    about: "<h2>About BazaarNest</h2><p>A demo online store for mobiles and accessories, built as a frontend project. Products and prices are samples.</p>",
    faq: `<h2>FAQs</h2>
        <details><summary>How do I pay?</summary><p>Cash on delivery.</p></details>
        <details><summary>How do I track an order?</summary><p>Use Track Orders with your order number and mobile number.</p></details>
        <details><summary>Are orders real?</summary><p>No. This is a demo, and data stays in your browser.</p></details>`,
    delivery: "<h2>Delivery and Returns</h2><p>Delivery is Rs. 250, and free on orders of Rs. 5,000 or more. This is a demo store, so nothing is shipped or returned.</p>",
    contact: `<h2>Contact Us</h2><p class="note">Demo: messages are saved in this browser and shown in the admin panel.</p>
        <form>
            <label>Name<input name="name" required></label>
            <label>Email<input type="email" name="email" required></label>
            <label>Message<textarea name="message" required></textarea></label>
            <button class="primary-btn">Send</button>
        </form>`
};
function openInfo(type) {
    openModal(INFO[type]);
    if (type === "contact") onSubmit(data => {
        store(MESSAGES_KEY, [data, ...list(MESSAGES_KEY)]);
        modal.close();
        showToast("Message saved");
    });
}

/* Brand filter */
function fillBrands() {
    const brands = [...new Set(allProducts.map(p => p.brand))].sort();
    $("brandSelect").innerHTML = `<option value="All">All Brands</option>` +
        brands.map(b => `<option>${escapeHTML(b)}</option>`).join("");
    $("brandSelect").value = currentBrand;
}
$("brandSelect").addEventListener("change", event => { currentBrand = event.target.value; filterProducts(); });

document.addEventListener("click", event => {
    const view = event.target.closest("[data-view]");
    const info = event.target.closest("[data-info]");
    if (view && !event.target.closest("button")) openProduct(Number(view.dataset.view));
    if (info) { event.preventDefault(); openInfo(info.dataset.info); }
});
document.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.dataset?.view) openProduct(Number(event.target.dataset.view));
});
$("loginBtn").addEventListener("click", openAccount);
$("trackBtn").addEventListener("click", openTracking);

fillBrands();
updateLoginButton();
