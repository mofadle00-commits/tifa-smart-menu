let CATEGORIES = ["الكل"];
let PRODUCTS = [];
let activeCategory = "الكل";

const $ = s => document.querySelector(s);
const money = n => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n) + " ج.م";

function renderCategories() {
  const nav = $("#categories");
  nav.innerHTML = CATEGORIES.map(c =>
    `<button class="category ${c === activeCategory ? "active" : ""}" data-cat="${c}" aria-pressed="${c === activeCategory}">${c}</button>`
  ).join("");
}

function productCard(p) {
  return `<article class="card">
    <div class="card-top">
      <span class="product-category">${p.category}</span>
      <span class="price-badge">${p.price === null || p.price === undefined ? "عند الطلب" : money(p.price)}</span>
    </div>
    <h3>${p.name}</h3>
    ${p.description ? `<p class="card-desc">${p.description}</p>` : ""}
  </article>`;
}

function renderProducts() {
  const q = $("#search").value.trim().toLowerCase();
  const list = PRODUCTS.filter(p =>
    (activeCategory === CATEGORIES[0] || p.category === activeCategory) &&
    (p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q))
  );
  $("#products").innerHTML = list.length
    ? list.map(productCard).join("")
    : `<div class="empty">مفيش أصناف مطابقة لبحثك.</div>`;
}

document.addEventListener("click", e => {
  const cat = e.target.closest("[data-cat]");
  if (cat) { activeCategory = cat.dataset.cat; renderCategories(); renderProducts(); }
});

$("#search").addEventListener("input", renderProducts);

(async function loadMenu() {
  try {
    const res = await fetch("/products.json?t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.categories) && data.categories.length) CATEGORIES = data.categories;
    if (Array.isArray(data.products)) PRODUCTS = data.products;
    activeCategory = CATEGORIES[0];
    renderCategories();
    renderProducts();
  } catch (e) {
    $("#products").innerHTML = `<div class="empty">تعذر تحميل المنيو حالياً.</div>`;
  }
})();
