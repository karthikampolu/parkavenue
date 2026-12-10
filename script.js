/* =========================================================
   PARK AVENUE - interactions & spray intro
   ========================================================= */

/* ---------------------------------------------------------
   1. PRODUCT DATA
   Photos: retailer product shots (Tira, Apollo Pharmacy) with
   the background removed. Notes come from those listings.
   Samurai's notes were not listed anywhere, so its copy is
   a placeholder - confirm with the brand before launch.
   Set `link` to the real store page for each product.
   --------------------------------------------------------- */
const PERFUMES = [
  {
    key: "conquer", name: "Conquer", family: "Citrus Spicy Woody", cats: ["woody"],
    desc: "Bold and confident. Bright citrus and exotic spice over a warm woody vanilla base.",
    notes: ["Citrus", "Exotic Spice", "Woody Vanilla"],
    mood: "#d0473a", img: "images/conquer.png", link: "#",
  },
  {
    key: "euphoria", name: "Euphoria", family: "Citrus Musky Amber", cats: ["fresh"],
    desc: "An uplifting blend of citrus and soft musk, wrapped in glowing amber.",
    notes: ["Citrus", "Musk", "Amber"],
    mood: "#a64fd0", img: "images/euphoria.png", link: "#",
  },
  {
    key: "harmony", name: "Harmony", family: "Earthy Woody", cats: ["woody"],
    desc: "Calm, grounded and refined. Vetiver and patchouli balanced with clean musk.",
    notes: ["Vetiver", "Musk", "Patchouli"],
    mood: "#3f63d8", img: "images/harmony.png", link: "#",
  },
  {
    key: "knight", name: "Knight", family: "Woody Musky", cats: ["woody"],
    desc: "Sophisticated and mysterious. Made for the office, evening gatherings and formal events.",
    notes: ["Woody", "Musky"],
    mood: "#d9822b", img: "images/knight.png", link: "#",
  },
  {
    key: "samurai", name: "Samurai", family: "Eau de Parfum", cats: ["fresh"],
    desc: "Sharp, disciplined and modern. A clean signature for the man who leads with focus.",
    notes: [],
    mood: "#2f8fb0", img: "images/samurai.png", link: "#",
  },
  {
    key: "giftset", name: "Luxury Gift Set", family: "4 x 20 ml", cats: ["gift"],
    desc: "Harmony, Euphoria, Conquer and Discoverer in one signature box.",
    notes: ["Harmony", "Euphoria", "Conquer", "Discoverer"],
    mood: "#3a4fd6", img: "images/giftset.png", link: "#",
  },
];

/* ---------------------------------------------------------
   2. PRODUCT GRID
   --------------------------------------------------------- */
const grid = document.getElementById("productGrid");
grid.innerHTML = PERFUMES.map((p, i) => `
  <article class="card reveal" data-cats="${p.cats.join(" ")}" style="--mood:${p.mood}; transition-delay:${(i % 3) * 0.12}s">
    <div class="card-visual">
      <img src="${p.img}" alt="Park Avenue ${p.name}" loading="lazy" />
    </div>
    <div class="card-body">
      <span class="card-family">${p.family}</span>
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      ${p.notes.length ? `<div class="card-notes">${p.notes.map((n) => `<span>${n}</span>`).join("")}</div>` : ""}
      <div class="card-actions">
        <a class="btn btn-gold" href="${p.link}">Shop Now</a>
      </div>
    </div>
  </article>`).join("");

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
