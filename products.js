/* =========================================================
   PARK AVENUE - shared product data and WhatsApp ordering
   Used by the home page, the product pages, and
   tools/build-product-pages.js (which writes products/*.html).
   ========================================================= */

/* ---------------------------------------------------------
   SETTINGS
   WHATSAPP_NUMBER: country code + number, digits only.
   SITE_URL: the public web address once the site is online,
   e.g. "https://parkavenue-shop.netlify.app" (no trailing slash).
   While SITE_URL is empty, order messages contain no product link.
   After setting it, run:  node tools/build-product-pages.js
   so the product pages get the right WhatsApp preview picture.
   --------------------------------------------------------- */
const WHATSAPP_NUMBER = "917997621439";
const SITE_URL = "https://karthikampolu.github.io/parkavenue";

/* ---------------------------------------------------------
   PRODUCTS
   Photos are retailer product shots with the background removed
   (sources in images/README.txt). Notes come from the retailer
   listings; Cool Blue's notes are not listed anywhere, so none
   are shown. Prices are in rupees: `price` is the selling price,
   `mrp` the printed MRP shown struck through.
   --------------------------------------------------------- */
const PERFUMES = [
  {
    key: "oud-legacy", name: "Oud Legacy", family: "Eau de Parfum · 20 ml", size: "Eau de Parfum, 20 ml", price: 150, mrp: 175, cats: ["edp"],
    desc: "Bergamot, citrus and spicy accords open into rose, jasmine and warm spices, settling on oud, patchouli and sandalwood.",
    notes: ["Bergamot", "Rose", "Jasmine", "Oud"],
    noteLayers: { Top: ["Bergamot", "Citrus", "Spicy Accords"], Heart: ["Rose", "Jasmine", "Warm Spices"], Base: ["Oud (Agarwood)", "Patchouli", "Sandalwood"] },
    mood: "#b5652b", img: "images/oud-legacy.png",
  },
  {
    key: "amazon-woods", name: "Amazon Woods", family: "4X Perfume · 120 ml", size: "4X Premium Perfume, 120 ml", price: 160, mrp: 225, cats: ["perfume"],
    desc: "A fresh citrus opening, a spicy heart and a long-lasting sandalwood base. Made for every day.",
    notes: ["Citrus", "Spicy", "Sandalwood"],
    noteLayers: { Top: ["Citrus"], Heart: ["Spicy"], Base: ["Sandalwood"] },
    mood: "#c9a45c", img: "images/amazon-woods.png",
  },
  {
    key: "storm", name: "Storm", family: "Body Spray · 150 ml", size: "Premium Body Spray, 150 ml", price: 200, mrp: 225, cats: ["spray"],
    desc: "Create a stir. A musky opening with a fresh heart that settles into warm woods.",
    notes: ["Musk", "Fresh", "Woody"],
    noteLayers: { Top: ["Musk"], Heart: ["Fresh"], Base: ["Woody"] },
    mood: "#8a6fe0", img: "images/storm.png",
  },
  {
    key: "cool-blue", name: "Cool Blue", family: "Body Spray · 150 ml", size: "Premium Body Spray, 150 ml", price: 200, mrp: 225, cats: ["spray"],
    desc: "Cool, clean and fresh. A breezy spray that brings beach-holiday freshness to every day.",
    notes: [],
    noteLayers: null,
    mood: "#4fa8ec", img: "images/cool-blue.png",
  },
];

function percentOff(p) {
  return p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
}

function productUrl(p) {
  return SITE_URL ? `${SITE_URL}/products/${p.key}.html` : "";
}

function orderLink(p, qty) {
  const link = productUrl(p);
  const text =
    `Hi, I would like to order:\n` +
    `Park Avenue ${p.name} (${p.size})\n` +
    `Quantity: ${qty}\n` +
    `Price: Rs ${p.price} each (MRP Rs ${p.mrp}), Total: Rs ${p.price * qty}\n` +
    (link ? `\n${link}\n` : "") +
    `\nPlease share payment and delivery details.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>';

/* MRP struck through, % off badge and the selling price (animated in CSS) */
function priceBox(p, qty) {
  const off = percentOff(p);
  return `<div class="price-box">
          ${off ? `<div class="price-top"><span class="mrp">&#8377;${p.mrp * qty}</span><span class="off">${off}% OFF</span></div>` : ""}
          <span class="price">&#8377;${p.price * qty}</span>
        </div>`;
}

/* Price + quantity stepper + WhatsApp button markup */
function buyBlock(p) {
  return `
      <div class="card-buy">
        ${priceBox(p, 1)}
        <div class="qty" aria-label="Quantity">
          <button type="button" class="qty-btn" data-step="-1" aria-label="Decrease quantity">&minus;</button>
          <span class="qty-val">1</span>
          <button type="button" class="qty-btn" data-step="1" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div class="card-actions">
        <a class="btn btn-whatsapp buy-btn" href="${orderLink(p, 1)}" target="_blank" rel="noopener">${WA_ICON} Buy on WhatsApp</a>
      </div>`;
}

/* Wire up quantity steppers and [data-buy] links inside `root` (browser only) */
function bindBuyButtons(root) {
  const byKey = Object.fromEntries(PERFUMES.map((p) => [p.key, p]));
  root.addEventListener("click", (e) => {
    const btn = e.target.closest(".qty-btn");
    if (!btn) return;
    const box = btn.closest("[data-key]"), p = byKey[box.dataset.key];
    const val = box.querySelector(".qty-val");
    const qty = Math.min(20, Math.max(1, +val.textContent + +btn.dataset.step));
    val.textContent = qty;
    box.querySelector(".price").innerHTML = `&#8377;${p.price * qty}`;
    const mrp = box.querySelector(".mrp");
    if (mrp) mrp.innerHTML = `&#8377;${p.mrp * qty}`;
    box.querySelector(".buy-btn").href = orderLink(p, qty);
  });
  root.querySelectorAll("[data-buy]").forEach((a) => {
    a.href = orderLink(byKey[a.dataset.buy], 1);
    a.target = "_blank"; a.rel = "noopener";
  });
}

if (typeof module !== "undefined") {
  module.exports = { WHATSAPP_NUMBER, SITE_URL, PERFUMES, productUrl, orderLink, buyBlock, priceBox, percentOff, WA_ICON };
}
