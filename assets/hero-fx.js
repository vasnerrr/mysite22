(() => { const f = () => document.documentElement.classList.toggle("is-scrolled", scrollY > 40); addEventListener("scroll", f, { passive: true }); f(); })();
(() => {
  const mode = document.documentElement.dataset.hero;
  if (mode !== "scroll") return;
  const hero = document.querySelector(".hero-cut");
  const art = hero && hero.querySelector(".hero-artist");
  const title = hero && hero.querySelector(".hero-title");
  if (!hero) return;
  title.classList.add("slide");
  let raf = 0;
  const upd = () => { raf = 0; const p = Math.min(1, Math.max(0, scrollY / hero.offsetHeight)); hero.style.setProperty("--p", p.toFixed(4)); };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  upd();
})();
