class Card {
    constructor(data) {
        this.id = data.id;
        this.brand = data.brand;
        this.title = data.title;
        this.price = data.price;
        this.oldPrice = data.oldPrice ?? null;
        this.discount = data.discount ?? "";
        this.tag = data.tag ?? "";
        this.rating = data.rating ?? 5;
        this.delivery = data.delivery ?? "Доставка";
        this.stock = data.stock ?? "В наявності";
        this.image = data.image;
        this.featured = Boolean(data.featured);
        this.favorite = Boolean(data.favorite);
    }
}

const STORAGE_KEY = "catalog_cards_v2";
const ADMIN_SESSION_KEY = "catalog_admin_active";
const ADMIN_USER = "admin228";
const ADMIN_PASSWORD = "1234567890";

const INITIAL_ITEMS = [
    {
        id: 1, brand: "BISTRUP", title: "Стілець обідній BISTRUP оливковий дуб", price: 60, oldPrice: 100, discount: "-40%", tag: "Новинка", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image.png", featured: false, favorite: false
    },
    {
        id: 2, brand: "NYRESTAAR", title: "Килим NYRESTAAR 80x150 см чорний", price: 60, oldPrice: 100, discount: "-40%", tag: "Чудова пропозиція", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-1.png", featured: false, favorite: false
    },
    {
        id: 3, brand: "BISTRUP", title: "Стілець обідній BISTRUP коричневий дуб", price: 60, oldPrice: 100, discount: "", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-2.png", featured: false, favorite: false
    },
    {
        id: 4, brand: "THORUP", title: "Комод THORUP дуб", price: 60, oldPrice: 100, discount: "-40%", tag: "Новинка", rating: 4, delivery: "Доставка", stock: "В наявності", image: "image/image-3.png", featured: false, favorite: false
    },
    {
        id: 5, brand: "FLAIS", title: "Лампа настільна ALL-IN-ONE біла тепле світло", price: 60, oldPrice: 100, discount: "-40%", tag: "Новинка", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-4.png", featured: false, favorite: false
    },
    {
        id: 6, brand: "FLAEDSTJERNE", title: "Подушка FLAEDSTJERNE 50x50 см пісочний", price: 60, oldPrice: 100, discount: "", tag: "", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-5.png", featured: true, favorite: false
    },
    {
        id: 7, brand: "VILSBY", title: "Диван-ліжко VILSBY 2-місний світлий", price: 60, oldPrice: 100, discount: "-40%", tag: "Новинка", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-6.png", featured: false, favorite: false
    },
    {
        id: 8, brand: "BISTRUP", title: "Стілець обідній BISTRUP оливковий дуб", price: 60, oldPrice: 100, discount: "-40%", tag: "Новинка", rating: 5, delivery: "Доставка", stock: "В наявності", image: "image/image-7.png", featured: false, favorite: false
    }
];

let items = [];
let isAdminMode = sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";

function persistItems() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
        console.error(error);
        alert("Не удалось сохранить: фото слишком большое. Положи его в папку image и укажи путь.");
    }
}

function initItems() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
        items = INITIAL_ITEMS.map(obj => new Card(obj));
        persistItems();
        return;
    }
    const parsed = JSON.parse(saved);
    items = parsed.map(obj => new Card(obj));
}

const catalogGrid = document.getElementById("catalogGrid");
const openLoginBtn = document.getElementById("openLoginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const adminPanel = document.getElementById("adminPanel");
const addCardBtn = document.getElementById("addCardBtn");
const resetCardsBtn = document.getElementById("resetCardsBtn");

const loginModal = document.getElementById("loginModal");
const loginForm = document.getElementById("loginForm");
const loginInput = document.getElementById("loginInput");
const passInput = document.getElementById("passInput");
const loginError = document.getElementById("loginError");
const cancelLoginBtn = document.getElementById("cancelLoginBtn");

const editModal = document.getElementById("editModal");
const editForm = document.getElementById("editForm");
const editModalTitle = document.getElementById("editModalTitle");
const editId = document.getElementById("editId");
const editBrand = document.getElementById("editBrand");
const editTitle = document.getElementById("editTitle");
const editPrice = document.getElementById("editPrice");
const editOldPrice = document.getElementById("editOldPrice");
const editDiscount = document.getElementById("editDiscount");
const editTag = document.getElementById("editTag");
const editRating = document.getElementById("editRating");
const editDelivery = document.getElementById("editDelivery");
const editStock = document.getElementById("editStock");
const editImgPath = document.getElementById("editImgPath");
const editImgFile = document.getElementById("editImgFile");
const editFeatured = document.getElementById("editFeatured");
const cancelEditBtn = document.getElementById("cancelEditBtn");

function normalizeRating(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return 0;
    const clamped = Math.max(0, Math.min(5, num));
    return Math.round(clamped * 2) / 2;
}

function getStarFillPercent(rating, starIndex) {
    const diff = rating - (starIndex - 1);
    if (diff >= 1) return 100;
    if (diff >= 0.5) return 50;
    return 0;
}

function renderStars(item) {
    const wrap = document.createElement("div");
    wrap.className = "rating-stars";

    const currentRating = normalizeRating(item.rating);

    for (let starIndex = 1; starIndex <= 5; starIndex++) {
        const starBox = document.createElement("div");
        starBox.className = "star-slot";

        const baseSymbol = document.createElement("span");
        baseSymbol.className = "star-base";
        baseSymbol.textContent = "★";

        const fillLayer = document.createElement("span");
        fillLayer.className = "star-fill";
        fillLayer.style.width = `${getStarFillPercent(currentRating, starIndex)}%`;
        fillLayer.textContent = "★";

        const halfBtn = document.createElement("button");
        halfBtn.type = "button";
        halfBtn.className = "star-hit star-hit-half";
        const halfValue = starIndex - 0.5;
        halfBtn.title = `Поставить ${halfValue}`;
        halfBtn.setAttribute("aria-label", `Поставить ${halfValue}`);

        const fullBtn = document.createElement("button");
        fullBtn.type = "button";
        fullBtn.className = "star-hit star-hit-full";
        const fullValue = starIndex;
        fullBtn.title = `Поставить ${fullValue}`;
        fullBtn.setAttribute("aria-label", `Поставить ${fullValue}`);

        const applyNewRating = (newValue, e) => {
            e.stopPropagation();
            item.rating = normalizeRating(newValue);
            persistItems();
            renderCatalog();
        };

        halfBtn.addEventListener("click", e => applyNewRating(halfValue, e));
        fullBtn.addEventListener("click", e => applyNewRating(fullValue, e));

        starBox.appendChild(baseSymbol);
        starBox.appendChild(fillLayer);
        starBox.appendChild(halfBtn);
        starBox.appendChild(fullBtn);
        wrap.appendChild(starBox);
    }

    const valueLabel = document.createElement("span");
    valueLabel.className = "rating-value";
    valueLabel.textContent = `${currentRating.toFixed(1)}`;
    wrap.appendChild(valueLabel);

    return wrap;
}

function syncAdminState() {
     document.body.classList.toggle("admin-mode", isAdminMode);
    if (isAdminMode) {
        openLoginBtn.classList.add("hidden");
        logoutBtn.classList.remove("hidden");
        adminPanel.classList.remove("hidden");
    } else {
        openLoginBtn.classList.remove("hidden");
        logoutBtn.classList.add("hidden");
        adminPanel.classList.add("hidden");
    }
}

function renderCatalog() {
    catalogGrid.innerHTML = "";

    items.forEach(item => {
        const cardEl = document.createElement("article");
        cardEl.className = item.featured ? "product-card featured" : "product-card";

        const favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = item.favorite ? "fav-btn active" : "fav-btn";
        favBtn.textContent = item.favorite ? "♥" : "♡";
        favBtn.addEventListener("click", e => {
            e.stopPropagation();
            item.favorite = !item.favorite;
            persistItems();
            renderCatalog();
        });

        const imgBox = document.createElement("div");
        imgBox.className = "img-box";

        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        imgBox.appendChild(img);

        const badgesRow = document.createElement("div");
        badgesRow.className = "badges-row";

        if (item.discount) {
            const disc = document.createElement("span");
            disc.className = "badge badge-discount";
            disc.textContent = item.discount;
            badgesRow.appendChild(disc);
        }

        if (item.tag) {
            const tagEl = document.createElement("span");
            tagEl.className = item.tag === "Чудова пропозиція" ? "badge badge-offer" : "badge badge-new";
            tagEl.textContent = item.tag;
            badgesRow.appendChild(tagEl);
        }

        const brandEl = document.createElement("div");
        brandEl.className = "brand-text";
        brandEl.textContent = item.brand;

        const titleEl = document.createElement("div");
        titleEl.className = "title-text";
        titleEl.textContent = item.title;

        const ratingEl = document.createElement("div");
        ratingEl.className = "rating-row";
        ratingEl.appendChild(renderStars(item));

        const priceBlock = document.createElement("div");
        priceBlock.className = "price-block";

        const priceEl = document.createElement("div");
        priceEl.className = "price-current";
        priceEl.textContent = `${item.price}$`;
        priceBlock.appendChild(priceEl);

        if (item.oldPrice) {
            const oldEl = document.createElement("div");
            oldEl.className = "price-old";
            oldEl.textContent = `${item.oldPrice}$`;
            priceBlock.appendChild(oldEl);
        }

        const metaList = document.createElement("div");
        metaList.className = "meta-list";

        const delivRow = document.createElement("div");
        delivRow.className = "meta-item";
        const delivDot = document.createElement("span");
        delivDot.className = "dot dot-red";
        const delivText = document.createElement("span");
        delivText.textContent = item.delivery;
        delivRow.appendChild(delivDot);
        delivRow.appendChild(delivText);

        const stockRow = document.createElement("div");
        stockRow.className = "meta-item";
        const stockDot = document.createElement("span");
        stockDot.className = "dot dot-green";
        const stockText = document.createElement("span");
        stockText.textContent = item.stock;
        stockRow.appendChild(stockDot);
        stockRow.appendChild(stockText);

        metaList.appendChild(delivRow);
        metaList.appendChild(stockRow);

        cardEl.appendChild(favBtn);
        cardEl.appendChild(imgBox);
        cardEl.appendChild(badgesRow);
        cardEl.appendChild(brandEl);
        cardEl.appendChild(titleEl);
        cardEl.appendChild(ratingEl);
        cardEl.appendChild(priceBlock);
        cardEl.appendChild(metaList);

        if (isAdminMode) {
            const actions = document.createElement("div");
            actions.className = "admin-card-actions";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "btn";
            editBtn.textContent = "Ред.";
            editBtn.addEventListener("click", () => startEditCard(item));

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "btn btn-red";
            removeBtn.textContent = "Удалить";
            removeBtn.addEventListener("click", () => removeCard(item.id));

            actions.appendChild(editBtn);
            actions.appendChild(removeBtn);
            cardEl.appendChild(actions);
        }

        catalogGrid.appendChild(cardEl);
    });
}

function removeCard(id) {
    items = items.filter(c => c.id !== id);
    persistItems();
    renderCatalog();
}

function startAddCard() {
    editModalTitle.textContent = "Новая карточка";
    editId.value = "";
    editBrand.value = "";
    editTitle.value = "";
    editPrice.value = "60";
    editOldPrice.value = "100";
    editDiscount.value = "-40%";
    editTag.value = "Новинка";
    editRating.value = "5";
    editDelivery.value = "Доставка";
    editStock.value = "В наявності";
    editImgPath.value = "image/image.png";
    editImgFile.value = "";
    editFeatured.checked = false;
    editModal.classList.remove("hidden");
}

function startEditCard(item) {
    editModalTitle.textContent = "Редактировать карточку";
    editId.value = String(item.id);
    editBrand.value = item.brand;
    editTitle.value = item.title;
    editPrice.value = String(item.price);
    editOldPrice.value = item.oldPrice ? String(item.oldPrice) : "";
    editDiscount.value = item.discount || "";
    editTag.value = item.tag || "";
    editRating.value = String(item.rating ?? 5);
    editDelivery.value = item.delivery || "Доставка";
    editStock.value = item.stock || "В наявності";
    editImgPath.value = item.image || "";
    editImgFile.value = "";
    editFeatured.checked = Boolean(item.featured);
    editModal.classList.remove("hidden");
}

function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

openLoginBtn.addEventListener("click", () => {
    loginError.classList.add("hidden");
    loginInput.value = "";
    passInput.value = "";
    loginModal.classList.remove("hidden");
});

cancelLoginBtn.addEventListener("click", () => {
    loginModal.classList.add("hidden");
});

loginForm.addEventListener("submit", e => {
    e.preventDefault();
    if (loginInput.value.trim() === ADMIN_USER && passInput.value === ADMIN_PASSWORD) {
        isAdminMode = true;
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
        loginModal.classList.add("hidden");
        syncAdminState();
        renderCatalog();
    } else {
        loginError.classList.remove("hidden");
    }
});

logoutBtn.addEventListener("click", () => {
    isAdminMode = false;
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    syncAdminState();
    renderCatalog();
});

addCardBtn.addEventListener("click", startAddCard);

resetCardsBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    initItems();
    renderCatalog();
});

cancelEditBtn.addEventListener("click", () => {
    editModal.classList.add("hidden");
});

editForm.addEventListener("submit", async e => {
    e.preventDefault();

    let imgValue = editImgPath.value.trim() || "image/image.png";
    const uploadedFile = editImgFile.files[0];
    if (uploadedFile) {
        imgValue = await fileToDataUrl(uploadedFile);
    }

    const payload = {
        brand: editBrand.value.trim(),
        title: editTitle.value.trim(),
        price: Number(editPrice.value),
        oldPrice: editOldPrice.value ? Number(editOldPrice.value) : null,
        discount: editDiscount.value.trim(),
        tag: editTag.value,
        rating: normalizeRating(editRating.value),
        delivery: editDelivery.value.trim() || "Доставка",
        stock: editStock.value.trim() || "В наявності",
        image: imgValue,
        featured: editFeatured.checked
    };

    const targetId = editId.value ? Number(editId.value) : null;
    if (targetId !== null) {
        const found = items.find(c => c.id === targetId);
        if (found) {
            Object.assign(found, payload);
        }
    } else {
        const nextId = items.length > 0 ? Math.max(...items.map(c => c.id)) + 1 : 1;
        items.push(new Card({ id: nextId, ...payload, favorite: false }));
    }

    persistItems();
    editModal.classList.add("hidden");
    renderCatalog();
});

initItems();
syncAdminState();
renderCatalog();