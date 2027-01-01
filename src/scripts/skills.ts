import { SKILLS } from '../data/skills';
import { onceVisible, svg } from './motion';

const root = document.querySelector<HTMLElement>('[data-skills]');
if (root) onceVisible(root, () => {
  const names: Record<string, string> = JSON.parse(root.dataset.names!);
  const field = root.querySelector<HTMLElement>('.skill-field')!, links = root.querySelector<SVGSVGElement>('.skill-links')!;
  const buttons = new Map([...root.querySelectorAll<HTMLButtonElement>('[data-skill]')].map((b) => [b.dataset.skill!, b]));
  const f = (k: string) => root.querySelector<HTMLElement>(`[data-f=${k}]`)!;
  const byId = new Map(SKILLS.map((s) => [s.id, s]));
  let current = 'docker';

  /** Both directions: what this tool lists, and what lists it. */
  const related = (id: string) => [...new Set([...byId.get(id)!.with, ...SKILLS.filter((s) => s.with.includes(id)).map((s) => s.id)])];

  function draw() {
    const box = field.getBoundingClientRect();
    links.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const mid = (id: string) => { const r = buttons.get(id)!.getBoundingClientRect(); return r.width ? { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, h: r.height / 2 } : undefined; };
    const a = mid(current);
    links.replaceChildren(...(a ? related(current).flatMap((id) => {
      const b = mid(id);
      if (!b) return [];
      const same = Math.abs(a.y - b.y) < 8, dir = Math.sign(b.y - a.y);
      const y1 = a.y + (same ? -a.h : dir * a.h), y2 = b.y - (same ? b.h : dir * b.h), bend = same ? -26 : (y2 - y1) / 2;
      return [svg('path', { d: `M${a.x} ${y1}C${a.x} ${y1 + bend} ${b.x} ${same ? y2 + bend : y2 - bend} ${b.x} ${y2}`, pathLength: 1 })];
    }) : []));
  }
  function show(id: string) {
    current = id;
    const s = byId.get(id)!, near = related(id);
    for (const [k, b] of buttons) { b.setAttribute('aria-pressed', String(k === id)); b.classList.toggle('near', near.includes(k)); }
    f('level').textContent = s.level === 'production' ? 'Used in production' : 'Labs, teaching or in progress';
    f('level').className = `sd-level ${s.level}`;
    f('name').textContent = s.name; f('purpose').textContent = `${s.purpose}. Part of ${s.groupName}.`; f('used').textContent = s.used;
    f('with').hidden = !near.length;
    f('with').querySelector('ul')!.replaceChildren(...near.map((n) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = byId.get(n)!.name; b.addEventListener('click', () => { show(n); buttons.get(n)!.focus({ preventScroll: true }); });
      li.append(b); return li;
    }));
    f('work').hidden = !s.work?.length;
    f('work').querySelector('ul')!.replaceChildren(...(s.work ?? []).map((w) => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = `/work/${w}/`; a.textContent = names[w]; li.append(a); return li;
    }));
    draw();
  }
  root.addEventListener('click', (e) => {
    const t = e.target as Element, tech = t.closest<HTMLElement>('[data-skill]'), level = t.closest<HTMLElement>('[data-level]');
    if (tech) show(tech.dataset.skill!);
    if (level) {
      root.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', String(b === level)));
      for (const [id, b] of buttons) b.parentElement!.hidden = level.dataset.level !== 'all' && byId.get(id)!.level !== level.dataset.level;
      root.querySelectorAll<HTMLElement>('.skill-row').forEach((r) => (r.hidden = !r.querySelector('li:not([hidden])')));
      draw();
    }
  });
  root.querySelector<HTMLElement>('.skill-filter')!.hidden = false;
  show(current);
  new ResizeObserver(draw).observe(field);
}, '400px');
