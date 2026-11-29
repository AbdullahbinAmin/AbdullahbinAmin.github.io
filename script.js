// Small progressive enhancements. The page works fully without this file.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header style once the page is scrolled
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", scrollY > 10);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  // Reveal sections as they scroll into view, with a small stagger
  const targets = document.querySelectorAll(
    "main section:not(.hero) :is(.kicker, h2, .sub, .note, .card, .timeline li, .contact-card, .pipe-wrap, .about > div:first-child p)"
  );
  if (!reduce && "IntersectionObserver" in window) {
    const seen = new Map();
    targets.forEach((el) => {
      const parent = el.parentElement;
      const i = seen.get(parent) || 0;
      seen.set(parent, i + 1);
      el.style.setProperty("--d", `${Math.min(i, 5) * 0.08}s`);
      el.classList.add("reveal");
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    targets.forEach((el) => io.observe(el));
  }

  // Highlight the menu link for the section on screen
  const links = [...document.querySelectorAll("nav a")];
  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const navIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((a) => a.classList.remove("active"));
          byId.get(e.target.id)?.classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach((s) => navIo.observe(s));
  }

  // Spotlight that follows the pointer on cards
  if (!reduce && matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }
})();
