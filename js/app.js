// ==========================================
// BAZAARNEST - MAIN JAVASCRIPT
// ==========================================

"use strict";

const CART_KEY = "bazaarNestCart";
const FAV_KEY = "bazaarNestFavourites";
const ADS_KEY = "bazaarNestAds";

function loadJSON(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error("Storage loading error:", error);
        return fallback;
    }
}

let cart = loadJSON(CART_KEY, []);
let favourites = loadJSON(FAV_KEY, []);

if (!Array.isArray(cart)) cart = [];
if (!Array.isArray(favourites)) favourites = [];

let currentCategory = "All";
let currentSearch = "";
let toastTimer;

const $ = id => document.getElementById(id);

const productsGrid = $("productGrid") || $("productsGrid");
const productsTotal = $("productsTotal");
const emptyState = $("emptyState");
const searchForm = $("searchForm");
const searchInput = $("searchInput");
const sortSelect = $("sortSelect");

const cartCount = $("cartCount");
const favouriteCount = $("favouriteCount");

const sideDrawer = $("sideDrawer") || $("drawer");
const drawerOverlay = $("drawerOverlay") || $("drawerBackdrop");
const drawerTitle = $("drawerTitle");
const drawerContent = $("drawerContent");
const drawerFooter = $("drawerFooter");

const toast = $("toast");
const toastMessage = $("toastMessage");

let allProducts = getProducts();
let currentBrand = "All";

// ==========================================
// PRICE FORMAT
// ==========================================

function formatPrice(price) {
    return "Rs. " + Number(price || 0).toLocaleString("en-PK");
}

// ==========================================
// SAFE HTML
// ==========================================

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function safeLink(value) {
    const link = String(value || "#products").trim();

    if (
        link.startsWith("#") ||
        link.startsWith("/") ||
        /^https?:\/\//i.test(link)
    ) {
        return link;
    }

    return "#products";
}

// ==========================================
// SAVE DATA
// ==========================================

function saveData() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(FAV_KEY, JSON.stringify(favourites));
    updateCounters();
}

function updateCounters() {
    const total = cart.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
    );

    if (cartCount) cartCount.textContent = total;
    if (favouriteCount) favouriteCount.textContent = favourites.length;
}

// ==========================================
// TOAST
// ==========================================

function showToast(message) {
    if (!toast) return;

    const messageElement = toastMessage || toast;
    messageElement.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// ==========================================
// ADVERTISEMENTS + HERO SLIDER
// ==========================================

function getAdvertisements() {
    const ads = loadJSON(ADS_KEY, DEFAULT_ADS);
    return Array.isArray(ads) ? ads : [];
}

function createAdMarkup(ad, type) {
    if (!ad) return "";

    const title = escapeHTML(ad.title);
    const description = escapeHTML(ad.description);
    const button = escapeHTML(ad.button || "Explore");
    const image = escapeHTML(ad.image || "");
    const link = escapeHTML(safeLink(ad.link));

    return `
        <div class="bazaarnest-ad bazaarnest-${type}"
             style="background-image: linear-gradient(90deg, rgba(10,15,30,.88), rgba(10,15,30,.15)), url('${image}')">

            <div class="bazaarnest-ad-content">
                <span class="bazaarnest-ad-label">SPECIAL OFFER</span>
                <h2>${title}</h2>
                <p>${description}</p>

                <a href="${link}" class="bazaarnest-ad-button">
                    ${button}
                    <i class="fa-solid fa-arrow-right"></i>
                </a>
            </div>
        </div>
    `;
}

// HERO SLIDER SETTINGS

let heroAds = [];
let heroSlideIndex = 0;
let heroSliderTimer = null;

const HERO_SLIDE_INTERVAL = 5000;

// RENDER CURRENT HERO SLIDE

function renderHeroSlide() {
    const container = $("heroAd");

    if (!container) return;

    if (heroAds.length === 0) {
        container.innerHTML = "";
        container.hidden = true;
        return;
    }

    heroSlideIndex =
        (heroSlideIndex + heroAds.length) % heroAds.length;

    const controls = heroAds.length > 1 ? `
        <button type="button"
                class="bazaarnest-slider-arrow prev"
                data-slider-action="previous"
                aria-label="Previous advertisement">

            <i class="fa-solid fa-chevron-left"></i>
        </button>

        <button type="button"
                class="bazaarnest-slider-arrow next"
                data-slider-action="next"
                aria-label="Next advertisement">

            <i class="fa-solid fa-chevron-right"></i>
        </button>

        <div class="bazaarnest-slider-dots">

            ${heroAds.map((ad, index) => `
                <button type="button"
                        class="bazaarnest-slider-dot ${index === heroSlideIndex ? "active" : ""}"
                        data-slide-index="${index}"
                        aria-label="Show advertisement ${index + 1}"
                        aria-current="${index === heroSlideIndex ? "true" : "false"}">
                </button>
            `).join("")}

        </div>
    ` : "";

    container.innerHTML = `
        <div class="bazaarnest-hero-slider">

            ${createAdMarkup(heroAds[heroSlideIndex], "hero")}

            ${controls}

        </div>
    `;

    container.hidden = false;
}

// CHANGE SLIDE

function changeHeroSlide(index) {
    if (heroAds.length <= 1) return;

    heroSlideIndex =
        (index + heroAds.length) % heroAds.length;

    renderHeroSlide();
}

// STOP AUTOPLAY

function stopHeroSlider() {
    if (heroSliderTimer) {
        clearInterval(heroSliderTimer);
        heroSliderTimer = null;
    }
}

// START AUTOPLAY

function startHeroSlider() {
    stopHeroSlider();

    if (heroAds.length > 1) {
        heroSliderTimer = setInterval(() => {
            changeHeroSlide(heroSlideIndex + 1);
        }, HERO_SLIDE_INTERVAL);
    }
}

// SLIDER ARROWS AND DOTS

const heroSliderContainer = $("heroAd");

heroSliderContainer?.addEventListener("click", event => {

    const arrow = event.target.closest("[data-slider-action]");
    const dot = event.target.closest("[data-slide-index]");

    if (arrow) {
        event.preventDefault();

        const direction = arrow.dataset.sliderAction;

        changeHeroSlide(
            heroSlideIndex + (direction === "next" ? 1 : -1)
        );

        startHeroSlider();
        return;
    }

    if (dot) {
        event.preventDefault();

        changeHeroSlide(Number(dot.dataset.slideIndex));

        startHeroSlider();
    }
});

// RENDER ALL ADVERTISEMENTS

function renderAdvertisements() {

    const ads = getAdvertisements().filter(
        ad => ad && ad.active === true
    );

    const heroContainer = $("heroAd");
    const middleContainer = $("middleAd");
    const smallContainer = $("smallAds");

    // ALL ACTIVE HERO ADS

    heroAds = ads.filter(
        ad => ad.placement === "hero"
    );

    if (heroSlideIndex >= heroAds.length) {
        heroSlideIndex = 0;
    }

    if (heroContainer) {
        renderHeroSlide();
    }

    // MIDDLE AD

    const middle = ads.find(
        ad => ad.placement === "middle"
    );

    if (middleContainer) {
        middleContainer.innerHTML =
            createAdMarkup(middle, "middle");

        middleContainer.hidden = !middle;
    }

    // SMALL ADS

    const smallAds = [
        ads.find(ad => ad.placement === "small1"),
        ads.find(ad => ad.placement === "small2")
    ].filter(Boolean);

    if (smallContainer) {
        smallContainer.innerHTML = smallAds
            .map(ad => createAdMarkup(ad, "small"))
            .join("");

        smallContainer.hidden = smallAds.length === 0;
    }

    startHeroSlider();
}

// UPDATE WHEN ADMIN CHANGES ADS

window.addEventListener("storage", event => {
    if (event.key === ADS_KEY) {
        renderAdvertisements();
    }
});

// ==========================================
// PRODUCT DISPLAY
// ==========================================

function displayProducts(items = allProducts) {

    if (!productsGrid) return;

    if (productsTotal) {
        productsTotal.textContent = `${items.length} Products`;
    }

    if (items.length === 0) {

        productsGrid.innerHTML = "";

        if (emptyState) {
            emptyState.classList.remove("hidden");
            emptyState.hidden = false;
        }

        return;
    }

    if (emptyState) {
        emptyState.classList.add("hidden");
        emptyState.hidden = true;
    }

    productsGrid.innerHTML = items.map(product => {

        const isFavourite = favourites.includes(product.id);

        const discount = product.oldPrice > product.price
            ? Math.round(
                ((product.oldPrice - product.price) / product.oldPrice) * 100
            )
            : 0;

        return `
            <article class="product-card">

                <div class="product-image" data-view="${product.id}">

                    ${product.badge ? `
                        <span class="product-badge">
                            ${escapeHTML(product.badge)}
                        </span>
                    ` : ""}

                    <button
                        class="favourite-btn ${isFavourite ? "active" : ""}"
                        data-favourite="${product.id}"
                        aria-label="Add to favourites">

                        <i class="${isFavourite ? "fa-solid" : "fa-regular"} fa-heart"></i>

                    </button>

                    <img
                        src="${escapeHTML(product.image)}"
                        alt="${escapeHTML(product.name)}"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='https://placehold.co/400x400/f3f6fa/64748b?text=Product'">

                </div>

                <h3 class="product-name" data-view="${product.id}" tabindex="0">
                    ${escapeHTML(product.name)}
                </h3>

                <div class="product-rating">
                    ${product.reviews ? `<i class="fa-solid fa-star"></i>
                    <span>${escapeHTML(product.rating)}</span>
                    <span>(${escapeHTML(product.reviews)} reviews)</span>` : "<span>No reviews yet</span>"}
                </div>

                <div class="product-price">
                    ${formatPrice(product.price)}
                </div>

                <div class="price-details">

                    ${discount > 0 ? `
                        <span class="old-price">
                            ${formatPrice(product.oldPrice)}
                        </span>

                        <span class="discount">
                            ${discount}% OFF
                        </span>
                    ` : ""}

                </div>

                <button class="add-cart-btn" data-cart="${product.id}">
                    <i class="fa-solid fa-cart-plus"></i>
                    Add to Cart
                </button>

            </article>
        `;

    }).join("");
}

// ==========================================
// FILTER AND SEARCH
// ==========================================

function filterProducts() {

    let filtered = [...allProducts];

    if (currentCategory !== "All") {
        filtered = filtered.filter(product =>
            product.category === currentCategory
        );
    }

    if (currentSearch.trim()) {

        const term = currentSearch.toLowerCase();

        filtered = filtered.filter(product =>
            String(product.name || "").toLowerCase().includes(term) ||
            String(product.brand || "").toLowerCase().includes(term) ||
            String(product.category || "").toLowerCase().includes(term)
        );
    }

    if (currentBrand !== "All") {
        filtered = filtered.filter(product => product.brand === currentBrand);
    }

    const sortValue = sortSelect?.value;

    if (sortValue === "low") {
        filtered.sort((a, b) => a.price - b.price);

    } else if (sortValue === "high") {
        filtered.sort((a, b) => b.price - a.price);

    } else if (sortValue === "name") {
        filtered.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }

    displayProducts(filtered);
}

function scrollToProducts() {
    $("products")?.scrollIntoView({
        behavior: "smooth"
    });
}

if (searchForm) {

    searchForm.addEventListener("submit", event => {

        event.preventDefault();

        currentSearch = searchInput?.value.trim() || "";
        currentCategory = "All";

        updateActiveCategory();
        filterProducts();
        scrollToProducts();
    });
}

if (searchInput) {

    searchInput.addEventListener("input", () => {

        currentSearch = searchInput.value.trim();
        currentCategory = "All";

        updateActiveCategory();
        filterProducts();
    });
}

if (sortSelect) {
    sortSelect.addEventListener("change", filterProducts);
}

// ==========================================
// CATEGORY NAVIGATION
// ==========================================

function selectCategory(category) {

    currentCategory = category || "All";
    currentSearch = "";

    if (searchInput) {
        searchInput.value = "";
    }

    updateActiveCategory();
    filterProducts();
    scrollToProducts();
}

function updateActiveCategory() {

    document.querySelectorAll("[data-category]").forEach(element => {

        element.classList.toggle(
            "active",
            element.dataset.category === currentCategory
        );

    });
}

document.querySelectorAll("[data-category]").forEach(element => {

    element.addEventListener("click", () => {

        selectCategory(element.dataset.category);

        $("categoryNav")?.classList.remove("mobile-open");
    });

});

$("resetSearchBtn")?.addEventListener("click", () => {

    currentCategory = "All";
    currentSearch = "";

    if (searchInput) {
        searchInput.value = "";
    }

    updateActiveCategory();
    filterProducts();
});

// ==========================================
// CART
// ==========================================

function addToCart(productId) {

    const product = allProducts.find(
        item => item.id === productId
    );

    if (!product) return;

    const existing = cart.find(
        item => item.id === productId
    );

    if (existing) {
        existing.quantity++;

    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    saveData();

    showToast(`${product.name} added to cart`);
}

function removeFromCart(productId) {

    cart = cart.filter(
        item => item.id !== productId
    );

    saveData();

    renderDrawer("cart");

    showToast("Product removed from cart");
}

function changeQuantity(productId, change) {

    const item = cart.find(
        item => item.id === productId
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(
            cartItem => cartItem.id !== productId
        );
    }

    saveData();

    renderDrawer("cart");
}

// ==========================================
// FAVOURITES
// ==========================================

function toggleFavourite(productId) {

    const product = allProducts.find(
        item => item.id === productId
    );

    if (!product) return;

    if (favourites.includes(productId)) {

        favourites = favourites.filter(
            id => id !== productId
        );

        showToast("Removed from Favourite");

    } else {

        favourites.push(productId);

        showToast("Added to Favourite");
    }

    saveData();

    filterProducts();

    if (sideDrawer?.classList.contains("open")) {
        renderDrawer("favourites");
    }
}

// ==========================================
// DRAWER
// ==========================================

function openDrawer(type) {

    if (!sideDrawer || !drawerOverlay) return;

    if (drawerTitle) {
        drawerTitle.textContent = type === "cart"
            ? "Your Shopping Cart"
            : "Your Favourite Products";
    }

    sideDrawer.classList.add("open");
    drawerOverlay.classList.add("show");

    document.body.style.overflow = "hidden";

    renderDrawer(type);
}

function closeDrawer() {

    sideDrawer?.classList.remove("open");
    drawerOverlay?.classList.remove("show");

    document.body.style.overflow = "";
}

$("closeDrawerBtn")?.addEventListener("click", closeDrawer);
$("closeDrawer")?.addEventListener("click", closeDrawer);

drawerOverlay?.addEventListener("click", closeDrawer);

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeDrawer();
    }

});

// ==========================================
// DRAWER CONTENT
// ==========================================

function renderDrawer(type) {

    if (!drawerContent || !drawerFooter) return;

    const isCart = type === "cart";

    if (drawerTitle) {
        drawerTitle.textContent = isCart
            ? "Your Shopping Cart"
            : "Your Favourite Products";
    }

    const items = isCart

        ? cart.map(cartItem => {

            const product = allProducts.find(
                p => p.id === cartItem.id
            );

            return product
                ? { ...product, quantity: cartItem.quantity }
                : null;

        }).filter(Boolean)

        : favourites.map(id =>
            allProducts.find(p => p.id === id)
        ).filter(Boolean);

    if (items.length === 0) {

        drawerContent.innerHTML = `
            <div class="drawer-empty">

                <i class="fa-solid ${isCart ? "fa-cart-shopping" : "fa-heart"}"></i>

                <h3>
                    ${isCart ? "Your cart is empty" : "No favourite products"}
                </h3>

                <p>
                    ${isCart
                        ? "Add some products to your shopping cart."
                        : "Save products you love here."}
                </p>

            </div>
        `;

        drawerFooter.innerHTML = "";

        return;
    }

    drawerContent.innerHTML = items.map(product => `

        <div class="drawer-product">

            <img
                src="${escapeHTML(product.image)}"
                alt="${escapeHTML(product.name)}"
                onerror="this.onerror=null;this.src='https://placehold.co/100x100/f3f6fa/64748b?text=Product'">

            <div class="drawer-product-info">

                <h4>${escapeHTML(product.name)}</h4>

                <p>${formatPrice(product.price)}</p>

                ${isCart ? `
                    <div class="quantity-controls">

                        <button data-decrease="${product.id}">
                            −
                        </button>

                        <span>${product.quantity}</span>

                        <button data-increase="${product.id}">
                            +
                        </button>

                    </div>
                ` : ""}

            </div>

            <div class="drawer-product-actions">

                <button data-remove="${product.id}" data-from="${type}" aria-label="Remove">
                    <i class="fa-solid fa-trash"></i>
                </button>

                ${!isCart ? `
                    <button data-move-cart="${product.id}" aria-label="Add to cart">
                        <i class="fa-solid fa-cart-plus"></i>
                    </button>
                ` : ""}

            </div>

        </div>

    `).join("");

    if (isCart) {

        const total = items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        drawerFooter.innerHTML = `

            <div class="drawer-total">

                <span>Total</span>

                <span>${formatPrice(total)}</span>

            </div>

            <button class="primary-btn" id="checkoutBtn">

                Proceed to Checkout

                <i class="fa-solid fa-arrow-right"></i>

            </button>

        `;

        $("checkoutBtn")?.addEventListener("click", () => {

            openCheckout();

        });

    } else {

        drawerFooter.innerHTML = `

            <button class="primary-btn" id="continueShoppingBtn">
                Continue Shopping
            </button>

        `;

        $("continueShoppingBtn")?.addEventListener(
            "click",
            closeDrawer
        );
    }
}

// ==========================================
// PRODUCT BUTTON EVENTS
// ==========================================

document.addEventListener("click", event => {

    const cartButton = event.target.closest("[data-cart]");
    const favouriteButton = event.target.closest("[data-favourite]");
    const removeButton = event.target.closest("[data-remove]");
    const increaseButton = event.target.closest("[data-increase]");
    const decreaseButton = event.target.closest("[data-decrease]");
    const moveCartButton = event.target.closest("[data-move-cart]");

    if (cartButton) {
        addToCart(Number(cartButton.dataset.cart));
    }

    if (favouriteButton) {
        toggleFavourite(Number(favouriteButton.dataset.favourite));
    }

    if (removeButton) {

        const id = Number(removeButton.dataset.remove);

        if (removeButton.dataset.from === "cart") {

            removeFromCart(id);

        } else {

            favourites = favourites.filter(
                item => item !== id
            );

            saveData();

            renderDrawer("favourites");
            filterProducts();

            showToast("Removed from Favourite");
        }
    }

    if (increaseButton) {
        changeQuantity(
            Number(increaseButton.dataset.increase),
            1
        );
    }

    if (decreaseButton) {
        changeQuantity(
            Number(decreaseButton.dataset.decrease),
            -1
        );
    }

    if (moveCartButton) {

        const id = Number(moveCartButton.dataset.moveCart);

        addToCart(id);

        favourites = favourites.filter(
            item => item !== id
        );

        saveData();

        renderDrawer("favourites");
        filterProducts();
    }

});

// ==========================================
// HEADER BUTTONS
// ==========================================

$("cartBtn")?.addEventListener("click", () => {
    openDrawer("cart");
});

$("favouriteBtn")?.addEventListener("click", () => {
    openDrawer("favourites");
});



// ==========================================
// MOBILE MENU
// ==========================================

$("mobileMenuBtn")?.addEventListener("click", function() {

    $("categoryNav")?.classList.toggle("mobile-open");

    const icon = this.querySelector("i");

    icon?.classList.toggle("fa-bars");
    icon?.classList.toggle("fa-xmark");

});

// ==========================================
// FOOTER BUTTONS
// ==========================================

$("footerTrackBtn")?.addEventListener("click", event => {

    event.preventDefault();

    showToast("Order tracking feature is coming soon");

});

$("footerSupportBtn")?.addEventListener("click", event => {

    event.preventDefault();

    showToast("Contact: support@example.com");

});

$("footerFaqBtn")?.addEventListener("click", event => {

    event.preventDefault();

    showToast("FAQs section will be added soon");

});

// ==========================================
// INITIALIZE WEBSITE
// ==========================================

// Drop saved items whose product no longer exists
cart = cart.filter(item => allProducts.some(p => p.id === item.id));
favourites = favourites.filter(id => allProducts.some(p => p.id === id));
renderAdvertisements();
saveData();
displayProducts();