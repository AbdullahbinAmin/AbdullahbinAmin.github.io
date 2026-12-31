// Shared helpers for anything that moves. Every loop on the site goes through `whileVisible`,
// so nothing runs off screen, in a background tab or against the visitor's motion setting.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/** Calls `start` when the element is on screen and the tab is visible, `stop` when either ends. */
export function whileVisible(el: Element, start: () => void, stop: () => void, threshold = 0.15) {
  let seen = false, running = false;
  const update = () => {
    const should = seen && !document.hidden;
    if (should === running) return;
    running = should;
    (should ? start : stop)();
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; update(); }, { threshold }).observe(el);
  document.addEventListener('visibilitychange', update);
}

/** Runs once, the first time the element comes into view. */
export function onceVisible(el: Element, run: () => void, margin = '0px') {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(); }
  }, { rootMargin: margin });
  io.observe(el);
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** createElementNS with attributes. */
export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, text?: string) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}

/** Copies text and reports the result on the button itself. */
export async function copyFrom(button: HTMLButtonElement, text: string, done = 'Copied') {
  const label = button.querySelector<HTMLElement>('[data-label]') ?? button;
  const before = label.dataset.before ??= label.textContent ?? '';
  try { await navigator.clipboard.writeText(text); label.textContent = done; }
  catch { label.textContent = 'Copy failed'; }
  setTimeout(() => (label.textContent = before), 2500);
}
