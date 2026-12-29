const WHATSAPP_NUMBER = "201201846335";
let CATEGORIES = ["الكل"];
let PRODUCTS = [];
let activeCategory = "الكل";
let cart = {};
let cartToastTimer = null;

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
    <div class="product-photo">${p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy">` : ""}</div>
    <span class="product-category">${p.category}</span>
    <h3>${p.name}</h3>
    ${p.description ? `<p class="card-desc">${p.description}</p>` : `<div class="card-desc"></div>`}
    <div class="price">${p.price === null || p.price === undefined ? "السعر عند الطلب" : money(p.price)}</div>
    <div class="card-actions">
      <button type="button" class="add" data-add="${p.id}">أضف للسلة</button>
      <button type="button" class="buy-now" data-buy="${p.id}">اطلب الآن</button>
    </div>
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

function openCart() {
  $("#order").classList.add("open");
  $("#cartBackdrop").classList.add("open");
  $("#order").setAttribute("aria-hidden", "false");
  $("#cartToggle").setAttribute("aria-expanded", "true");
  document.body.classList.add("no-scroll");
}

function closeCart() {
  $("#order").classList.remove("open");
  $("#cartBackdrop").classList.remove("open");
  $("#order").setAttribute("aria-hidden", "true");
  $("#cartToggle").setAttribute("aria-expanded", "false");
  document.body.classList.remove("no-scroll");
}

function showCartToast() {
  const toast = $("#cartToast");
  toast.classList.add("visible");
  clearTimeout(cartToastTimer);
  cartToastTimer = setTimeout(() => toast.classList.remove("visible"), 3000);
}

function renderCart() {
  const entries = Object.entries(cart).filter(([, q]) => q > 0);
  $("#cartItems").innerHTML = entries.length ? entries.map(([id, q]) => {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return "";
    return `<div class="cart-row">
      <div><strong>${p.name}</strong><br><small class="muted">${p.price === null ? "عند الطلب" : money(p.price)}</small></div>
      <div class="qty-box">
        <button type="button" data-dec="${id}">-</button>
        <span>${q}</span>
        <button type="button" data-inc="${id}">+</button>
      </div>
      <strong>${p.price === null ? "—" : money(p.price * q)}</strong>
      <button type="button" class="remove" data-remove="${id}">حذف</button>
    </div>`;
  }).join("") : `<p class="muted">السلة فارغة حالياً.</p>`;

  const total = entries.reduce((sum, [id, q]) => {
    const p = PRODUCTS.find(x => x.id === id);
    return sum + ((p && p.price !== null) ? p.price * q : 0);
  }, 0);
  const count = entries.reduce((sum, [, q]) => sum + q, 0);
  $("#cartCount").textContent = String(count);
  $("#cartCountDrawer").textContent = count + " صنف";
  $("#total").textContent = entries.length ? "الإجمالي: " + money(total) : "الإجمالي: —";
  $("#sendOrder").disabled = !entries.length;
}

document.addEventListener("click", e => {
  const cat = e.target.closest("[data-cat]");
  if (cat) { activeCategory = cat.dataset.cat; renderCategories(); renderProducts(); return; }
  const add = e.target.closest("[data-add]");
  if (add) { const id = add.dataset.add; cart[id] = (cart[id] || 0) + 1; renderCart(); showCartToast(); return; }
  const buy = e.target.closest("[data-buy]");
  if (buy) { const id = buy.dataset.buy; cart[id] = (cart[id] || 0) + 1; renderCart(); openCart(); return; }
  const inc = e.target.closest("[data-inc]");
  if (inc) { const id = inc.dataset.inc; cart[id] = (cart[id] || 0) + 1; renderCart(); return; }
  const dec = e.target.closest("[data-dec]");
  if (dec) { const id = dec.dataset.dec; cart[id] = Math.max(0, (cart[id] || 0) - 1); if (!cart[id]) delete cart[id]; renderCart(); return; }
  const rem = e.target.closest("[data-remove]");
  if (rem) { delete cart[rem.dataset.remove]; renderCart(); return; }
});

$("#search").addEventListener("input", renderProducts);
$("#cartToggle").addEventListener("click", openCart);
$("#cartClose").addEventListener("click", closeCart);
$("#cartBackdrop").addEventListener("click", closeCart);
$("#openCartFromToast").addEventListener("click", () => { openCart(); $("#cartToast").classList.remove("visible"); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

$("#sendOrder").addEventListener("click", () => {
  const entries = Object.entries(cart).filter(([, q]) => q > 0);
  if (!entries.length) return;
  const name = $("#customerName").value.trim();
  const address = $("#customerAddress").value.trim();
  const phone = $("#customerPhone").value.trim();
  if (!name || !address || !phone) { alert("من فضلك اكتب الاسم والعنوان ورقم الموبايل."); return; }
  const code = Math.random().toString(36).slice(2, 8).toUpperCase();
  const total = entries.reduce((sum, [id, q]) => {
    const p = PRODUCTS.find(x => x.id === id);
    return sum + ((p && p.price !== null) ? p.price * q : 0);
  }, 0);
  const lines = entries.map(([id, q], i) => {
    const p = PRODUCTS.find(x => x.id === id);
    return `${i + 1}. ${p.name} × ${q} — ${p.price === null ? "السعر عند الطلب" : money(p.price * q)}`;
  });
  const msg = [
    "🔥 طلب جديد — مطعم وكافيه TIFA",
    "رقم الطلب: " + code,
    "",
    "المنتجات:",
    ...lines,
    "",
    "الإجمالي: " + money(total),
    "",
    "الاسم: " + name,
    "العنوان: " + address,
    "الموبايل: " + phone,
    "ملاحظات: " + ($("#customerNotes").value.trim() || "لا يوجد")
  ].join("\n");
  window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
});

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
    renderCart();
  } catch (e) {
    $("#products").innerHTML = `<div class="empty">تعذر تحميل المنيو حالياً.</div>`;
  }
})();
