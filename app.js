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

function formatPrice(val) {
  return val === null || val === undefined ? "عند الطلب" : money(val);
}

function getPricesList(p) {
  if (Array.isArray(p.prices) && p.prices.length) return p.prices;
  return [{ label: "", price: p.price ?? null }];
}

function productCard(p) {
  const list = getPricesList(p);
  const isMulti = list.length > 1;
  const priceBadge = isMulti
    ? `<span class="price-badge">من ${formatPrice(list[0].price)}</span>`
    : `<span class="price-badge">${formatPrice(list[0].price)}</span>`;
  const variantsHtml = isMulti
    ? `<div class="variant-list">${list.map(v =>
        `<div class="variant-row"><span>${v.label || "سعر"}</span><b>${formatPrice(v.price)}</b></div>`
      ).join("")}</div>`
    : "";
  return `<article class="card is-clickable" data-detail="${p.id}" role="button" tabindex="0">
    <div class="card-top">
      <span class="product-category">${p.category}</span>
      ${priceBadge}
    </div>
    <h3>${p.name}</h3>
    ${p.description ? `<p class="card-desc">${p.description}</p>` : ""}
    ${variantsHtml}
    <span class="card-more">اضغط للتفاصيل &larr;</span>
  </article>`;
}

function openDetail(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const list = getPricesList(p);
  const isMulti = list.length > 1;
  $("#detailCategory").textContent = p.category;
  $("#detailPrice").textContent = isMulti ? `${list.length} أحجام/خيارات` : formatPrice(list[0].price);
  $("#detailName").textContent = p.name;
  const descEl = $("#detailDesc");
  descEl.innerHTML = (p.description ? `<p style="margin:0 0 10px">${p.description}</p>` : "") +
    (isMulti
      ? `<div class="variant-list detail-variants">${list.map(v =>
          `<div class="variant-row"><span>${v.label || "سعر"}</span><b>${formatPrice(v.price)}</b></div>`
        ).join("")}</div>`
      : (!p.description ? "لا توجد تفاصيل إضافية لهذا الصنف حالياً." : ""));
  const waMsg = `مرحباً مطعم TIFA، حابب أستفسر عن: ${p.name}`;
  $("#detailWa").href = "https://wa.me/201201846335?text=" + encodeURIComponent(waMsg);
  $("#detailModal").hidden = false;
  document.body.classList.add("no-scroll");
}

function closeDetail() {
  $("#detailModal").hidden = true;
  document.body.classList.remove("no-scroll");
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
  if (cat) { activeCategory = cat.dataset.cat; renderCategories(); renderProducts(); return; }
  const card = e.target.closest("[data-detail]");
  if (card) { openDetail(card.dataset.detail); return; }
  if (e.target.closest("#detailClose") || e.target === $("#detailModal")) closeDetail();
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("#detailModal").hidden) closeDetail();
  if ((e.key === "Enter" || e.key === " ") && e.target.closest("[data-detail]")) {
    e.preventDefault();
    openDetail(e.target.closest("[data-detail]").dataset.detail);
  }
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
