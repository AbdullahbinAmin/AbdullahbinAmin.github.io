// Loaded on every page: theme, menu, scroll progress, section highlighting and the search dialog.
import { onceVisible } from './motion';

const root = document.documentElement;

// Theme
const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]')!;
toggle.hidden = false;
export function switchTheme() {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private mode: applies to this page only */ }
}
toggle.addEventListener('click', switchTheme);

// Mobile menu: Escape, a click outside or a choice closes it.
const menu = document.querySelector<HTMLDetailsElement>('.nav-small')!;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary')?.focus(); }
});
document.addEventListener('click', (e) => { if (!menu.contains(e.target as Node) || (e.target as Element).closest('nav a')) menu.open = false; });
menu.addEventListener('toggle', () => root.classList.toggle('menu-open', menu.open));

// Scroll progress. Browsers with scroll-driven animations do this in CSS.
const bar = document.querySelector<HTMLElement>('.progress span')!;
if (!CSS.supports('animation-timeline: scroll()')) {
  let queued = false;
  const paint = () => { queued = false; bar.style.transform = `scaleX(${scrollY / Math.max(1, root.scrollHeight - innerHeight)})`; };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
}

// Homepage: light up the nav link and the stage marker of the section being read.
const stages = [...document.querySelectorAll<HTMLElement>('[data-stage]')];
if (stages.length) {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav-wide [data-spy]')];
  // On the homepage the links scroll to the section instead of leaving the page.
  for (const l of links) if (document.getElementById(l.dataset.spy!)) l.href = `#${l.dataset.spy}`;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((l) => (l.dataset.spy === e.target.id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  stages.forEach((s) => { io.observe(s); onceVisible(s, () => s.classList.add('reached'), '0px 0px -35% 0px'); });
}

// Small diagrams play their flow a few times when they come into view, and again on request.
for (const fig of document.querySelectorAll<HTMLElement>('[data-replay]')) {
  const run = () => { fig.classList.remove('run'); fig.getBoundingClientRect(); fig.classList.add('run'); };
  onceVisible(fig, run, '0px 0px -20% 0px');
  const again = fig.querySelector<HTMLButtonElement>('button[data-again]');
  if (again) { again.hidden = false; again.addEventListener('click', run); }
}

// Copy buttons for code blocks.
for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre')) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
  b.addEventListener('click', async () => (await import('./motion')).copyFrom(b, pre.querySelector('code')?.textContent ?? ''));
  const box = document.createElement('div');
  box.className = 'code';
  pre.replaceWith(box); box.append(pre, b);
  pre.tabIndex = 0;
}

// Search dialog, loaded when first opened.
const opener = document.querySelector<HTMLButtonElement>('[data-palette]')!;
opener.hidden = false;
const open = async () => (await import('./palette')).openPalette(switchTheme);
opener.addEventListener('click', open);
document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } });
