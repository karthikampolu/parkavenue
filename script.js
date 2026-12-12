/* =========================================================
   PARK AVENUE - interactions
   ========================================================= */

/* ---------------------------------------------------------
   0. WHATSAPP ORDERING
   Put your WhatsApp number here: country code + number, digits
   only, no "+" or spaces. Example for India: "919876543210".
   Every Buy button opens a chat with this number with the order
   already typed in; the customer just taps Send.
   --------------------------------------------------------- */
const WHATSAPP_NUMBER = "917997621439";

function orderLink(p, qty) {
  const total = p.price * qty;
  const text =
    `Hi, I would like to order:\n` +
    `Park Avenue ${p.name} (${p.size})\n` +
    `Quantity: ${qty}\n` +
    `Price: Rs ${p.price} each, Total: Rs ${total}\n\n` +
    `Please share payment and delivery details.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/* ---------------------------------------------------------
   1. PRODUCT DATA
   The four products in the range we carry. Photos are retailer
   product shots with the background removed (sources listed in
   images/README.txt). Notes come from the retailer listings.
   Cool Blue's notes are not listed anywhere, so none are shown.
   Prices are in rupees.
   --------------------------------------------------------- */
const PERFUMES = [
  {
    key: "oud-legacy", name: "Oud Legacy", family: "Eau de Parfum · 20 ml", size: "Eau de Parfum, 20 ml", price: 150, cats: ["edp"],
    desc: "Bergamot, citrus and spicy accords open into rose, jasmine and warm spices, settling on oud, patchouli and sandalwood.",
    notes: ["Bergamot", "Rose", "Jasmine", "Oud"],
    mood: "#b5652b", img: "images/oud-legacy.png",
  },
  {
    key: "amazon-woods", name: "Amazon Woods", family: "4X Perfume · 120 ml", size: "4X Premium Perfume, 120 ml", price: 160, cats: ["perfume"],
    desc: "A fresh citrus opening, a spicy heart and a long-lasting sandalwood base. Made for every day.",
    notes: ["Citrus", "Spicy", "Sandalwood"],
    mood: "#c9a45c", img: "images/amazon-woods.png",
  },
  {
    key: "storm", name: "Storm", family: "Body Spray · 150 ml", size: "Premium Body Spray, 150 ml", price: 200, cats: ["spray"],
    desc: "Create a stir. A musky opening with a fresh heart that settles into warm woods.",
    notes: ["Musk", "Fresh", "Woody"],
    mood: "#8a6fe0", img: "images/storm.png",
  },
  {
    key: "cool-blue", name: "Cool Blue", family: "Body Spray · 150 ml", size: "Premium Body Spray, 150 ml", price: 200, cats: ["spray"],
    desc: "Cool, clean and fresh. A breezy spray that brings beach-holiday freshness to every day.",
    notes: [],
    mood: "#4fa8ec", img: "images/cool-blue.png",
  },
];

/* ---------------------------------------------------------
   2. PRODUCT GRID
   --------------------------------------------------------- */
const grid = document.getElementById("productGrid");
grid.innerHTML = PERFUMES.map((p, i) => `
  <article class="card reveal" data-key="${p.key}" data-cats="${p.cats.join(" ")}" style="--mood:${p.mood}; transition-delay:${(i % 3) * 0.12}s">
    <div class="card-visual">
      <img src="${p.img}" alt="Park Avenue ${p.name}" loading="lazy" />
    </div>
    <div class="card-body">
      <span class="card-family">${p.family}</span>
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      ${p.notes.length ? `<div class="card-notes">${p.notes.map((n) => `<span>${n}</span>`).join("")}</div>` : ""}
      <div class="card-buy">
        <span class="price">&#8377;${p.price}</span>
        <div class="qty" aria-label="Quantity">
          <button type="button" class="qty-btn" data-step="-1" aria-label="Decrease quantity">&minus;</button>
          <span class="qty-val">1</span>
          <button type="button" class="qty-btn" data-step="1" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div class="card-actions">
        <a class="btn btn-whatsapp buy-btn" href="${orderLink(p, 1)}" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>
          Buy on WhatsApp
        </a>
      </div>
    </div>
  </article>`).join("");

// Quantity steppers keep the WhatsApp order message up to date
const byKey = Object.fromEntries(PERFUMES.map((p) => [p.key, p]));
grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".qty-btn");
  if (!btn) return;
  const card = btn.closest(".card"), p = byKey[card.dataset.key];
  const val = card.querySelector(".qty-val");
  const qty = Math.min(20, Math.max(1, +val.textContent + +btn.dataset.step));
  val.textContent = qty;
  card.querySelector(".price").innerHTML = `&#8377;${p.price * qty}`;
  card.querySelector(".buy-btn").href = orderLink(p, qty);
});

// Other "buy" buttons on the page (data-buy="product-key")
document.querySelectorAll("[data-buy]").forEach((a) => {
  a.href = orderLink(byKey[a.dataset.buy], 1);
  a.target = "_blank"; a.rel = "noopener";
});

if (!WHATSAPP_NUMBER) console.warn("Set WHATSAPP_NUMBER in script.js so orders go to your WhatsApp.");

// Filters
document.getElementById("filters").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === chip));
  const f = chip.dataset.filter;
  grid.querySelectorAll(".card").forEach((card) => {
    card.classList.toggle("hide", f !== "all" && !card.dataset.cats.includes(f));
  });
});

/* ---------------------------------------------------------
   4. HERO INTRO
   The bottle rises in, then the title letters fade in one by
   one. A light gold dust drifts in the background.
   --------------------------------------------------------- */
const hero = document.querySelector(".hero");
const titleEl = document.getElementById("heroTitle");
const canvas = document.getElementById("sprayCanvas");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

// Split title into letters for the staggered reveal
titleEl.innerHTML = [...titleEl.textContent].map((c, i) =>
  c === " " ? `<span class="ch sp" style="--i:${i}">&nbsp;</span>` : `<span class="ch" style="--i:${i}">${c}</span>`
).join("");

// Ambient gold dust
let W = 0, H = 0, motes = [], running = false;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = hero.clientWidth; H = hero.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  motes = Array.from({ length: Math.round(W / 22) }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vy: -(0.15 + Math.random() * 0.35), vx: (Math.random() - 0.5) * 0.15,
    r: Math.random() * 1.4 + 0.3, ph: Math.random() * 6.28,
  }));
}
function loop(now) {
  ctx.clearRect(0, 0, W, H);
  for (const m of motes) {
    m.x += m.vx; m.y += m.vy;
    if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
    ctx.fillStyle = `rgba(243,217,139,${0.25 + 0.25 * Math.sin(now * 0.002 + m.ph)})`;
    ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.28); ctx.fill();
  }
  if (running) requestAnimationFrame(loop);
}

// Only animate while the hero is on screen
new IntersectionObserver(([entry]) => {
  if (reduceMotion) return;
  if (entry.isIntersecting && !running) { running = true; requestAnimationFrame(loop); }
  else if (!entry.isIntersecting) running = false;
}).observe(hero);

let resizeT;
window.addEventListener("resize", () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(resizeCanvas, 150);
});

resizeCanvas();
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
  setTimeout(() => hero.classList.add("title-in"), reduceMotion ? 0 : 900);
});

/* ---------------------------------------------------------
   5. SCROLL EFFECTS
   --------------------------------------------------------- */
const nav = document.getElementById("nav");
document.getElementById("burger").addEventListener("click", () => nav.classList.toggle("open"));
document.querySelectorAll("#navLinks a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));

// Reveal on scroll + count-up stats
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    en.target.querySelectorAll("[data-count]").forEach(countUp);
    io.unobserve(en.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

function countUp(el) {
  const end = +el.dataset.count, t0 = performance.now(), dur = 1600;
  const tick = (now) => {
    const t = Math.min(1, (now - t0) / dur);
    el.textContent = Math.round(easeOut(t) * end);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Story quote: words light up as you scroll
const quote = document.getElementById("storyQuote");
const goldWords = ["remember", "left", "room."];
quote.innerHTML = quote.textContent.trim().split(/\s+/)
  .map((w) => `<span class="w${goldWords.includes(w) ? " gold" : ""}">${w}</span>`).join(" ");
const words = [...quote.querySelectorAll(".w")];

const spotBottle = document.getElementById("spotlightBottle");
const spotSection = document.getElementById("spotlight");
const bgWord = document.querySelector(".spotlight-bg-word");

function onScroll() {
  const y = window.scrollY, vh = window.innerHeight;
  nav.classList.toggle("scrolled", y > 40);

  // spotlight parallax
  const sr = spotSection.getBoundingClientRect();
  const sp = Math.max(-1, Math.min(1, (vh / 2 - (sr.top + sr.height / 2)) / vh));
  spotBottle.style.transform = `translateY(${sp * -60}px) rotate(${sp * 8}deg)`;
  bgWord.style.transform = `translate(calc(-50% + ${sp * 120}px), -50%)`;

  // quote words
  const qr = quote.getBoundingClientRect();
  const qp = Math.max(0, Math.min(1, (vh * 0.85 - qr.top) / (qr.height + vh * 0.35)));
  const lit = Math.floor(qp * words.length * 1.05);
  words.forEach((w, i) => w.classList.toggle("lit", i < lit));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------------------------------------------------------
   6. NEWSLETTER (front-end only - connect to your email provider)
   --------------------------------------------------------- */
document.getElementById("newsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("formMsg").textContent = "Thank you. You are on the list.";
  e.target.reset();
});

document.getElementById("year").textContent = new Date().getFullYear();
