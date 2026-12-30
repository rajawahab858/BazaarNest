// ==========================================
// BAZAARNEST - ADMIN PRODUCTS, ORDERS & MESSAGES
// ==========================================

"use strict";

(() => {

    const $ = id => document.getElementById(id);

    // ==========================================
    // PRODUCT CATEGORIES
    // ==========================================

    const CATEGORIES = [
        "Mobiles",
        "Wireless Earbuds",
        "Smart Watches",
        "Trimmers",
        "Power Banks",
        "Chargers",
        "Bluetooth Speakers",
        "Laptops",
        "Accessories"
    ];

    const STATUSES = [
        "Placed",
        "Confirmed",
        "Shipped",
        "Delivered",
        "Cancelled"
    ];

    // ==========================================
    // STORAGE FUNCTIONS
    // ==========================================

    const read = key => {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Storage read error:", error);
            return [];
        }
    };

    const write = (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error("Storage write error:", error);
            alert("Unable to save data. Please check browser storage.");
            return false;
        }
    };

    // ==========================================
    // HTML ELEMENT HELPERS
    // ==========================================

    const make = (tag, text, className) => {

        const node = document.createElement(tag);

        if (text !== undefined) {
            node.textContent = text;
        }

        if (className) {
            node.className = className;
        }

        return node;
    };

    const action = (label, handler, className) => {

        const button = make("button", label, className);

        button.type = "button";
        button.addEventListener("click", handler);

        return button;
    };

    // ==========================================
    // PRODUCT FORM
    // ==========================================

    const form = $("productForm");

    if (!form) {
        console.error("Product form not found.");
        return;
    }

    const field = name => form.elements.namedItem(name);

    const categoryField = field("category");

    if (!categoryField) {
        console.error("Category dropdown not found.");
        return;
    }

    // ==========================================
    // LOAD PRODUCTS
    // ==========================================

    function loadProducts() {

        try {

            if (typeof getProducts === "function") {
                const data = getProducts();

                if (Array.isArray(data)) {
                    return data;
                }
            }

            console.error("getProducts() function not available.");

            return [];

        } catch (error) {

            console.error("Products loading error:", error);

            return [];

        }
    }

    let items = loadProducts();

    // ==========================================
    // CATEGORY DROPDOWN
    // ==========================================

    function renderCategories() {

        const existingCategories = items
            .map(product => product.category)
            .filter(Boolean);

        const allCategories = [
            ...new Set([
                ...CATEGORIES,
                ...existingCategories
            ])
        ];

        categoryField.replaceChildren();

        allCategories.forEach(category => {

            const option = make("option", category);

            option.value = category;

            categoryField.appendChild(option);

        });

    }

    renderCategories();

    // ==========================================
    // ADD / EDIT PRODUCT
    // ==========================================

    function edit(product = null) {

        form.reset();

        renderCategories();

        if (product) {

            [
                "id",
                "name",
                "brand",
                "category",
                "price",
                "oldPrice",
                "image",
                "badge"
            ].forEach(key => {

                const input = field(key);

                if (input) {
                    input.value = product[key] ?? "";
                }

            });

        } else {

            field("id").value = "";

            categoryField.value = "Mobiles";

        }

        form.hidden = false;

        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

    // ==========================================
    // RENDER PRODUCTS
    // ==========================================

    function renderProducts() {

        const table = $("productTable");

        if (!table) return;

        const head = make("tr");

        head.append(
            ...["Product", "Category", "Price", ""].map(title =>
                make("th", title)
            )
        );

        const rows = items.map(product => {

            const row = make("tr");

            const buttons = make("td");

            // EDIT BUTTON
            buttons.append(

                action("Edit", () => edit(product)),

                // DELETE BUTTON
                action("Delete", () => {

                    const confirmed = confirm(
                        `Delete "${product.name}"?`
                    );

                    if (!confirmed) return;

                    items = items.filter(item =>
                        item.id !== product.id
                    );

                    if (write("bazaarNestProducts", items)) {
                        renderProducts();
                    }

                }, "delete-btn")

            );

            row.append(

                make("td", product.name),

                make("td", product.category),

                make(
                    "td",
                    "Rs. " + Number(product.price || 0).toLocaleString("en-PK")
                ),

                buttons

            );

            return row;

        });

        table.replaceChildren(head, ...rows);

    }

    // ==========================================
    // SAVE PRODUCT
    // ==========================================

    form.addEventListener("submit", event => {

        event.preventDefault();

        const data = Object.fromEntries(
            new FormData(form)
        );

        const old = items.find(product =>
            product.id === Number(data.id)
        );

        const product = {

            rating: 0,
            reviews: 0,

            ...old,
            ...data,

            id: old ? old.id : Date.now(),

            name: data.name.trim(),

            brand: data.brand.trim(),

            category: data.category,

            price: Number(data.price),

            oldPrice: Number(data.oldPrice) || 0,

            image: data.image.trim() || "images/chg.svg",

            badge: data.badge?.trim() || ""

        };

        if (!product.name || !product.brand) {

            alert("Name and brand are required.");

            return;

        }

        if (!product.category) {

            alert("Please select a product category.");

            return;

        }

        items = old

            ? items.map(item =>
                item.id === old.id ? product : item
            )

            : [...items, product];

        if (write("bazaarNestProducts", items)) {

            form.hidden = true;

            renderCategories();

            renderProducts();

            alert("Product saved successfully!");

        }

    });

    // ==========================================
    // ADD PRODUCT BUTTON
    // ==========================================

    $("addProductBtn")?.addEventListener("click", () => {

        edit();

    });

    // ==========================================
    // CANCEL PRODUCT
    // ==========================================

    $("cancelProduct")?.addEventListener("click", () => {

        form.hidden = true;

        form.reset();

    });

    // ==========================================
    // RENDER ORDERS
    // ==========================================

    function renderOrders() {

        const orderList = $("orderList");

        if (!orderList) return;

        const orders = read("bazaarNestOrders");

        orderList.replaceChildren(

            ...orders.map(order => {

                const box = make("div", undefined, "order");

                const select = make("select");

                select.append(

                    ...STATUSES.map(status =>
                        make("option", status)
                    )

                );

                select.value = order.status || "Placed";

                select.addEventListener("change", () => {

                    const updatedOrders = read("bazaarNestOrders").map(item =>

                        item.id === order.id

                            ? { ...item, status: select.value }

                            : item

                    );

                    write("bazaarNestOrders", updatedOrders);

                });

                const orderItems = Array.isArray(order.items)
                    ? order.items
                    : [];

                box.append(

                    make(
                        "h3",
                        `${order.id} · Rs. ${Number(order.total || 0).toLocaleString("en-PK")}`
                    ),

                    make(
                        "p",
                        `${order.name || ""} · ${order.phone || ""} · ${order.address || ""}, ${order.city || ""}`
                    ),

                    make(
                        "p",
                        orderItems.map(item =>
                            `${item.name} × ${item.quantity}`
                        ).join(", ")
                    ),

                    select

                );

                return box;

            })

        );

        if (!orders.length) {

            orderList.append(
                make("p", "No orders yet.")
            );

        }

    }

    // ==========================================
    // RENDER MESSAGES
    // ==========================================

    function renderMessages() {

        const messageList = $("messageList");

        if (!messageList) return;

        const messages = read("bazaarNestMessages");

        messageList.replaceChildren(

            ...messages.map(message => {

                const box = make("div", undefined, "order");

                box.append(

                    make(
                        "h3",
                        `${message.name || ""} · ${message.email || ""}`
                    ),

                    make("p", message.message || "")

                );

                return box;

            })

        );

        if (!messages.length) {

            messageList.append(
                make("p", "No messages yet.")
            );

        }

    }

    // ==========================================
    // STORAGE CHANGE LISTENER
    // ==========================================

    window.addEventListener("storage", () => {

        items = loadProducts();

        renderCategories();

        renderProducts();

        renderOrders();

        renderMessages();

    });

    // ==========================================
    // INITIALIZE ADMIN PANEL
    // ==========================================

    renderCategories();

    renderProducts();

    renderOrders();

    renderMessages();

})();