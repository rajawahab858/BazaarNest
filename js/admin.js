// ==========================================
// BAZAARNEST - ADMIN DASHBOARD
// ==========================================

"use strict";

const STORAGE_KEY = "bazaarNestAds";

// ==========================================
// DEFAULT ADVERTISEMENTS
// ==========================================

const defaultAds = DEFAULT_ADS;

// ==========================================
// GET ELEMENTS
// ==========================================

const adsList = document.getElementById("adsList");
const totalAds = document.getElementById("totalAds");
const activeAds = document.getElementById("activeAds");

const editorSection = document.getElementById("editorSection");
const adForm = document.getElementById("adForm");

const addAdBtn = document.getElementById("addAdBtn");
const closeEditor = document.getElementById("closeEditor");
const cancelBtn = document.getElementById("cancelBtn");

const formHeading = document.getElementById("formHeading");

const adId = document.getElementById("adId");
const adTitle = document.getElementById("adTitle");
const adDescription = document.getElementById("adDescription");
const adImage = document.getElementById("adImage");
const adPlacement = document.getElementById("adPlacement");
const adButton = document.getElementById("adButton");
const adLink = document.getElementById("adLink");
const adActive = document.getElementById("adActive");
const adPreview = document.getElementById("adPreview");

// ==========================================
// LOAD ADS
// ==========================================

function loadAds() {
    try {
        const savedAds = localStorage.getItem(STORAGE_KEY);

        if (savedAds === null) {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(defaultAds)
            );

            return [...defaultAds];
        }

        const parsedAds = JSON.parse(savedAds);

        if (!Array.isArray(parsedAds)) {
            throw new Error("Invalid advertisements data");
        }

        return parsedAds;

    } catch (error) {
        console.error("Could not load advertisements:", error);

        return [...defaultAds];
    }
}

let ads = loadAds();

// ==========================================
// SAVE ADS
// ==========================================

function saveAds() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(ads)
        );

        renderAds();

    } catch (error) {
        console.error("Could not save advertisements:", error);
        alert("Unable to save advertisements. Check browser storage.");
    }
}

// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ==========================================
// PLACEMENT NAME
// ==========================================

function getPlacementName(placement) {
    const names = {
        hero: "Main Hero Banner",
        middle: "Middle Banner",
        small1: "Small Advertisement 1",
        small2: "Small Advertisement 2"
    };

    return names[placement] || "Unknown Placement";
}

// ==========================================
// RENDER ADS
// ==========================================

function renderAds() {
    if (!adsList) return;

    if (totalAds) {
        totalAds.textContent = ads.length;
    }

    if (activeAds) {
        activeAds.textContent = ads.filter(ad => ad.active).length;
    }

    if (ads.length === 0) {
        adsList.innerHTML = `
            <div class="empty-ads">
                <i class="fa-solid fa-rectangle-ad"></i>
                <h3>No advertisements found</h3>
                <p>Click Add Advertisement to create your first banner.</p>
            </div>
        `;

        return;
    }

    adsList.innerHTML = ads.map(ad => `
        <div class="ad-card">

            <div class="ad-image"
                style="background-image: url('${escapeHTML(ad.image)}')">
            </div>

            <div class="ad-details">

                <h3>${escapeHTML(ad.title)}</h3>

                <p>${escapeHTML(ad.description)}</p>

                <span class="ad-placement">
                    ${escapeHTML(getPlacementName(ad.placement))}
                </span>

                <span class="ad-status ${ad.active ? "status-active" : "status-inactive"}">
                    ${ad.active ? "Active" : "Inactive"}
                </span>

            </div>

            <div class="ad-actions">

                <button type="button"
                    data-action="toggle"
                    data-id="${escapeHTML(ad.id)}">

                    <i class="fa-solid fa-power-off"></i>
                    ${ad.active ? "Deactivate" : "Activate"}

                </button>

                <button type="button"
                    data-action="edit"
                    data-id="${escapeHTML(ad.id)}">

                    <i class="fa-solid fa-pen"></i>
                    Edit

                </button>

                <button type="button"
                    class="delete-btn"
                    data-action="delete"
                    data-id="${escapeHTML(ad.id)}">

                    <i class="fa-solid fa-trash"></i>
                    Delete

                </button>

            </div>

        </div>
    `).join("");
}

// ==========================================
// OPEN FORM
// ==========================================

function openForm() {
    adForm.reset();

    adId.value = "";
    adActive.checked = true;

    formHeading.textContent = "Add Advertisement";

    adPreview.textContent = "Your banner preview will appear here.";
    adPreview.style.backgroundImage = "none";

    editorSection.hidden = false;

    editorSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// CLOSE FORM
// ==========================================

function closeForm() {
    editorSection.hidden = true;
    adForm.reset();

    adId.value = "";
    adPreview.style.backgroundImage = "none";
    adPreview.textContent = "Your banner preview will appear here.";
}

// ==========================================
// FORM BUTTONS
// ==========================================

addAdBtn?.addEventListener("click", openForm);
closeEditor?.addEventListener("click", closeForm);
cancelBtn?.addEventListener("click", closeForm);

// ==========================================
// IMAGE PREVIEW
// ==========================================

function updateImagePreview() {
    const imageURL = adImage.value.trim();

    if (/^https?:\/\/\S+$/i.test(imageURL)) {
        adPreview.style.backgroundImage =
            `url("${imageURL.replace(/["\\]/g, "")}")`;

        adPreview.textContent = "";
    } else {
        adPreview.style.backgroundImage = "none";
        adPreview.textContent =
            "Enter a valid image URL to see preview.";
    }
}

adImage?.addEventListener("input", updateImagePreview);

// ==========================================
// EDIT AD
// ==========================================

function editAd(id) {
    const ad = ads.find(item => item.id === id);

    if (!ad) return;

    adId.value = ad.id;
    adTitle.value = ad.title;
    adDescription.value = ad.description;
    adImage.value = ad.image;
    adPlacement.value = ad.placement;
    adButton.value = ad.button || "";
    adLink.value = ad.link || "";
    adActive.checked = ad.active;

    formHeading.textContent = "Edit Advertisement";

    updateImagePreview();

    editorSection.hidden = false;

    editorSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// DELETE AD
// ==========================================

function deleteAd(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this advertisement?"
    );

    if (!confirmed) return;

    ads = ads.filter(ad => ad.id !== id);

    saveAds();
}

// ==========================================
// TOGGLE AD STATUS
// ==========================================

function toggleAd(id) {
    const selectedAd = ads.find(ad => ad.id === id);

    if (!selectedAd) return;

    const newStatus = !selectedAd.active;

    ads = ads.map(ad => {

        if (ad.id === id) {
            return {
                ...ad,
                active: newStatus
            };
        }

        // Multiple active advertisements are allowed
        // for the Hero Slider.

        // Other placements keep the original
        // single-active-ad rule.

        if (
            newStatus &&
            selectedAd.placement !== "hero" &&
            ad.placement === selectedAd.placement
        ) {
            return {
                ...ad,
                active: false
            };
        }

        return ad;
    });

    saveAds();
}

// ==========================================
// AD CARD BUTTONS
// ==========================================

adsList?.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        editAd(id);
    }

    if (action === "delete") {
        deleteAd(id);
    }

    if (action === "toggle") {
        toggleAd(id);
    }

});

// ==========================================
// SAVE FORM
// ==========================================

adForm?.addEventListener("submit", event => {

    event.preventDefault();

    const title = adTitle.value.trim();
    const description = adDescription.value.trim();
    const image = adImage.value.trim();
    const placement = adPlacement.value;
    const button = adButton.value.trim() || "Shop Now";
    const link = adLink.value.trim() || "#products";

    if (!title || !image) {
        alert("Please enter advertisement title and image URL.");
        return;
    }

    if (!/^https?:\/\/\S+$/i.test(image)) {
        alert("Please enter a valid image URL starting with http:// or https://");
        return;
    }

    const existingId = adId.value;
    const shouldActivate = adActive.checked;

    const newAd = {
        id: existingId || `ad-${Date.now()}`,
        title,
        description,
        image,
        placement,
        button,
        link,
        active: shouldActivate
    };

    if (existingId) {

        ads = ads.map(ad => {

            if (ad.id === existingId) {
                return newAd;
            }

            // Multiple active Hero Ads are allowed.
            // Other placements remain single-active.

            if (
                shouldActivate &&
                placement !== "hero" &&
                ad.placement === placement
            ) {
                return {
                    ...ad,
                    active: false
                };
            }

            return ad;
        });

    } else {

        // Only deactivate an existing ad for
        // non-hero placements.

        if (shouldActivate && placement !== "hero") {

            ads = ads.map(ad => {

                if (ad.placement === placement) {
                    return {
                        ...ad,
                        active: false
                    };
                }

                return ad;
            });

        }

        ads.push(newAd);
    }

    saveAds();

    closeForm();

    alert("Advertisement saved successfully!");

});

// ==========================================
// INITIALIZE ADMIN DASHBOARD
// ==========================================

renderAds();