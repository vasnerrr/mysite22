const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const ease = "cubic-bezier(.16,1,.3,1)";

if (motion.matches && "IntersectionObserver" in window && Element.prototype.animate) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches) continue;
      entry.target.animate(
        [{ opacity: .2, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 640, easing: ease },
      );
    }
  }, { threshold: .12 });
  for (const element of document.querySelectorAll("[data-reveal]")) reveal.observe(element);
}

/* Merch: front / back */
for (const button of document.querySelectorAll("[data-side]")) {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    const back = button.dataset.side === "back";
    const shirt = document.querySelector("#shirt");
    shirt.src = back ? "assets/merch-back-cut.webp" : "assets/merch-front-cut.webp";
    shirt.alt = back ? "Чёрная футболка UNREAL26 сзади" : "Чёрная футболка UNREAL26 спереди";
    for (const item of document.querySelectorAll("[data-side]")) {
      item.setAttribute("aria-pressed", String(item === button));
    }
    if (motion.matches) shirt.animate?.([{ opacity: .5 }, { opacity: 1 }], { duration: 240 });
  });
}

/* Tour: past / upcoming / next, in each city's own time zone */
const localToday = (timeZone) => {
  const formatter = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const parts = Object.fromEntries(formatter.formatToParts().map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
const plural = (n) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "день";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "дня";
  return "дней";
};
const whenText = (days) => days === 0 ? "Сегодня" : days === 1 ? "Завтра" : `Через ${days} ${plural(days)}`;

let next = null;
for (const event of document.querySelectorAll("[data-event-date]")) {
  const today = localToday(event.dataset.timezone);
  const date = event.dataset.eventDate;
  const past = today > date;
  for (const element of event.querySelectorAll("[data-upcoming]")) element.hidden = past;
  for (const element of event.querySelectorAll("[data-past]")) element.hidden = !past;
  event.classList.toggle("is-past", past);
  const status = event.querySelector("[data-status]");
  if (past) {
    if (status) status.textContent = "Состоялся";
    continue;
  }
  if (!next && event.classList.contains("tour-row")) {
    next = event;
    event.classList.add("is-next");
    if (status) status.textContent = `Ближайший концерт, ${whenText(daysBetween(today, date)).toLowerCase()}`;
    event.dataset.when = whenText(daysBetween(today, date));
  }
}

const card = document.querySelector("[data-next]");
if (card && next) {
  const city = next.querySelector(".tour-city").textContent;
  const venue = next.querySelector(".venue").textContent;
  const day = next.querySelector(".tour-date b").textContent;
  const wd = next.querySelector(".tour-wd").textContent;
  card.querySelector("[data-next-city]").textContent = city;
  card.querySelector("[data-next-meta]").textContent = `${venue} · ${wd}`;
  card.querySelector("[data-next-day]").textContent = day;
  card.querySelector("[data-next-when]").textContent = next.dataset.when.toLowerCase();
  card.href = next.querySelector("[data-upcoming]").href;
  card.setAttribute("aria-label", `Ближайший концерт: ${city}, ${Number(day)} декабря, ${venue}. Купить билеты`);
  card.hidden = false;
}

/* Event page: copy link */
const copy = document.querySelector("[data-copy]");
if (copy) {
  copy.addEventListener("click", async () => {
    const status = document.querySelector("#copy-status");
    try {
      await navigator.clipboard.writeText(location.href.split("#")[0]);
      status.textContent = "Ссылка скопирована.";
    } catch {
      status.textContent = "Скопируйте адрес из строки браузера.";
    }
  });
}

/* Mobile menu */
const menuBtn = document.querySelector(".menu-btn");
const siteNav = document.querySelector("#site-nav");
if (menuBtn && siteNav) {
  const setMenu = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    document.documentElement.classList.toggle("menu-open", open);
  };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  siteNav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.matchMedia("(min-width: 621px)").addEventListener("change", () => setMenu(false));
}

/* v4.1 motion */
const split = document.querySelector("[data-split]");
if (split && motion.matches) {
  let i = 0;
  const wrapChars = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/( )/).forEach((word) => {
          if (!word) return;
          if (word === " ") { frag.append(" "); return; }
          const w = document.createElement("span");
          w.className = "word"; w.setAttribute("aria-hidden", "true");
          for (const ch of word) {
            const s = document.createElement("span");
            s.className = "ch"; s.textContent = ch; s.style.setProperty("--i", i++);
            w.append(s);
          }
          frag.append(w);
        });
        child.replaceWith(frag);
      } else wrapChars(child);
    }
  };
  split.setAttribute("aria-label", split.textContent.trim());
  wrapChars(split);
}

const inView = new IntersectionObserver((entries, obs) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add("in");
    obs.unobserve(e.target);
  }
}, { threshold: .15 });
for (const list of document.querySelectorAll("[data-stagger]")) {
  [...list.children].forEach((child, n) => child.style.setProperty("--i", n));
  inView.observe(list);
}
for (const el of document.querySelectorAll(".merch-visual")) inView.observe(el);

const hero = document.querySelector(".hero");
const heroImg = document.querySelector(".hero-photo");
if (hero && motion.matches) {
  if (window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", `${e.clientX - r.left}px`);
      hero.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  }
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = Math.min(window.scrollY, window.innerHeight);
      if (heroImg) heroImg.style.transform = `translate3d(0, ${y * 0.3}px, 0)`;
      ticking = false;
    });
  }, { passive: true });
}

/* Artist slideshow: auto, pauses on hover/hidden tab, dots to jump */
for (const box of document.querySelectorAll("[data-slides]")) {
  const imgs = [...box.querySelectorAll("img")];
  const dots = [...box.parentElement.querySelectorAll(".slide-dots button")];
  const dotBox = box.parentElement.querySelector(".slide-dots");
  const MS = 5000;
  let n = 0, timer = null;
  const show = (k) => {
    n = (k + imgs.length) % imgs.length;
    imgs.forEach((im, i) => { im.classList.toggle("is-active", i === n); if (i === n) im.loading = "eager"; });
    dots.forEach((d, i) => d.setAttribute("aria-pressed", String(i === n)));
    if (dotBox) { dotBox.classList.remove("run"); void dotBox.offsetWidth; dotBox.classList.add("run"); }
  };
  const start = () => { if (motion.matches) { stop(); timer = setInterval(() => show(n + 1), MS); dotBox?.classList.add("run"); } };
  const stop = () => { clearInterval(timer); timer = null; };
  dotBox?.style.setProperty("--slide-ms", MS + "ms");
  dots.forEach((d, i) => d.addEventListener("click", () => { show(i); start(); }));
  box.parentElement.addEventListener("pointerenter", stop);
  box.parentElement.addEventListener("pointerleave", start);
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
  start();
}

/* Hero FX switch: ?fx=beat|lights|wave for previews, otherwise the default on <html data-fx> */
const fxParam = new URLSearchParams(location.search).get("fx");
if (fxParam) document.documentElement.dataset.fx = fxParam;
const FX = document.documentElement.dataset.fx;
const heroEl = document.querySelector(".hero");

if (FX === "lights" && heroEl && motion.matches) {
  const cv = document.createElement("canvas");
  cv.className = "fx-canvas"; cv.setAttribute("aria-hidden", "true");
  heroEl.prepend(cv);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), mx = 0, my = 0;
  const fit = () => { W = heroEl.clientWidth; H = heroEl.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit(); addEventListener("resize", fit);
  const N = W < 700 ? 45 : 90;
  const dots = Array.from({ length: N }, () => ({
    x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.6 + .9, z: Math.random() * .8 + .2,
    vy: -(Math.random() * .35 + .08), ph: Math.random() * 6.28, red: Math.random() < .22,
  }));
  heroEl.addEventListener("pointermove", (e) => { const r = heroEl.getBoundingClientRect(); mx = (e.clientX - r.left) / W - .5; my = (e.clientY - r.top) / H - .5; });
  let t = 0, on = true;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(tick); }).observe(heroEl);
  function tick() {
    if (!on) return;
    t += .016; ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      d.y += d.vy * d.z * 2; d.x += Math.sin(t * .6 + d.ph) * .15 * d.z;
      if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W; }
      const x = d.x + mx * 40 * d.z, y = d.y + my * 24 * d.z;
      const a = (.35 + .65 * (Math.sin(t * 2 + d.ph) * .5 + .5)) * d.z;
      const R = d.r * (1 + d.z) * 5;
      const g = ctx.createRadialGradient(x, y, 0, x, y, R);
      const c = d.red ? "229,50,42" : "255,244,230";
      g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.35, `rgba(${c},${a * .35})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 6.29); ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

if (FX === "wave" && heroEl && motion.matches) {
  const chars = [...document.querySelectorAll(".hero-title .ch")];
  let px = null, py = null, last = 0;
  heroEl.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; last = performance.now(); });
  heroEl.addEventListener("pointerleave", () => { px = null; });
  setTimeout(function loop() {
    const now = performance.now();
    const idle = px === null || now - last > 2500;
    const boxes = chars.map((c) => c.getBoundingClientRect());
    chars.forEach((c, i) => {
      let k;
      if (idle) k = Math.sin(now / 420 - i * .55) * .5 + .5;
      else { const b = boxes[i]; const d = Math.hypot(b.left + b.width / 2 - px, b.top + b.height / 2 - py); k = Math.max(0, 1 - d / 260); }
      c.style.fontWeight = Math.round(300 + k * 600);
    });
    requestAnimationFrame(() => setTimeout(loop, 16));
  }, 1300);
}

/* Spotlight on the hero photo: follows the pointer, drifts on its own when idle or on touch */
(() => {
  const heroS = document.querySelector(".hero");
  const fig = document.querySelector(".hero-photo");
  if (!heroS || !fig) return;
  heroS.classList.add("has-spot");
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let tx = null, ty = null, x = 0, y = 0, r = 0, last = -1e9, on = true;
  const R = () => Math.max(170, Math.min(300, fig.clientWidth * .19));
  if (fine) heroS.addEventListener("pointermove", (e) => {
    const b = fig.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; last = performance.now();
  });
  heroS.addEventListener("pointerleave", () => { last = -1e9; });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(step); }).observe(heroS);
  const t0 = performance.now();
  x = fig.clientWidth * .5; y = fig.clientHeight * .35;
  function step(now) {
    if (!on) return;
    const W = fig.clientWidth, H = fig.clientHeight, t = (now - t0) / 1000;
    let gx, gy;
    if (now - last < 1800 && tx !== null) { gx = tx; gy = ty; }
    else { gx = W * (.5 + .22 * Math.sin(t * .45)); gy = H * (.36 + .12 * Math.sin(t * .7 + 1)); }
    x += (gx - x) * .08; y += (gy - y) * .08;
    const target = t < 1.2 ? 0 : R();
    r += (target - r) * .05;
    fig.style.setProperty("--sx", x + "px"); fig.style.setProperty("--sy", y + "px"); fig.style.setProperty("--sr", r + "px");
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
})();
