import { reduced, whileVisible } from './motion';

interface View { id: string; label: string; flows: string[]; nodes?: string[]; text: string }

for (const root of document.querySelectorAll<HTMLElement>('[data-arch]')) {
  const views: View[] = JSON.parse(root.dataset.views!);
  const frame = root.querySelector<HTMLElement>('.arch-view')!, svg = frame.querySelector<SVGSVGElement>('svg')!;
  const title = root.querySelector<HTMLElement>('[data-title]')!, text = root.querySelector<HTMLElement>('[data-text]')!;
  const flows = [...root.querySelectorAll<SVGGElement>('[data-flow]')], parts = [...root.querySelectorAll<SVGGElement>('[data-part]')];
  const play = root.querySelector<HTMLButtonElement>('[data-tool=play]')!;
  let view = views[0], zoom = 1;

  root.querySelector<HTMLElement>('.arch-bar')!.hidden = false;
  root.querySelector<HTMLElement>('.arch-hint')!.hidden = false;

  const setPlaying = (on: boolean) => {
    root.classList.toggle('playing', on);
    play.setAttribute('aria-label', on ? 'Pause the animation' : 'Play the animation');
  };
  setPlaying(!reduced.matches);
  whileVisible(root, () => root.classList.remove('offscreen'), () => root.classList.add('offscreen'), 0.05);

  function paint(selected?: string) {
    const lit = new Set(view.nodes ?? []);
    for (const f of flows) {
      const ends = f.dataset.ends!.split(' ');
      const on = view.flows.includes(f.dataset.flow!) && (!selected || ends.includes(selected));
      f.classList.toggle('dim', !on);
      if (on) ends.forEach((e) => lit.add(e));
    }
    if (selected) lit.add(selected);
    for (const p of parts) {
      p.classList.toggle('dim', !lit.has(p.dataset.part!));
      p.classList.toggle('picked', p.dataset.part === selected);
    }
  }
  function show(id: string) {
    view = views.find((v) => v.id === id)!;
    root.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.view === id)));
    title.textContent = view.label;
    text.textContent = view.text;
    paint();
  }
  const pick = (p: SVGGElement) => {
    if (p.classList.contains('picked')) return show(view.id);
    title.textContent = p.dataset.name!;
    text.textContent = p.dataset.info!;
    paint(p.dataset.part);
  };
  const setZoom = (z: number) => {
    zoom = Math.min(2.4, Math.max(1, z));
    const x = (frame.scrollLeft + frame.clientWidth / 2) / frame.scrollWidth, y = (frame.scrollTop + frame.clientHeight / 2) / frame.scrollHeight;
    svg.style.width = zoom === 1 ? '' : `${zoom * 100}%`;
    frame.scrollLeft = x * frame.scrollWidth - frame.clientWidth / 2;
    frame.scrollTop = y * frame.scrollHeight - frame.clientHeight / 2;
  };

  root.addEventListener('click', (e) => {
    const t = e.target as Element;
    const v = t.closest<HTMLElement>('[data-view]'), tool = t.closest<HTMLElement>('[data-tool]')?.dataset.tool, p = t.closest<SVGGElement>('[data-part]');
    if (v) show(v.dataset.view!);
    else if (p && !dragged) pick(p);
    else if (tool === 'play') setPlaying(!root.classList.contains('playing'));
    else if (tool === 'replay') { root.classList.remove('playing'); root.getBoundingClientRect(); setPlaying(true); }
    else if (tool === 'in') setZoom(zoom + 0.35);
    else if (tool === 'out') setZoom(zoom - 0.35);
    else if (tool === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen?.().catch(() => {}); }
  });
  root.addEventListener('keydown', (e) => {
    const p = (e.target as Element).closest<SVGGElement>('[data-part]');
    if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(p); }
    if (e.key === 'Escape' && root.querySelector('.picked')) show(view.id);
  });
  for (const p of parts) {
    p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !root.querySelector('.picked')) { title.textContent = p.dataset.name!; text.textContent = p.dataset.info!; } });
    p.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !root.querySelector('.picked')) { title.textContent = view.label; text.textContent = view.text; } });
  }
  document.addEventListener('fullscreenchange', () => {
    root.querySelector('[data-tool=full]')!.setAttribute('aria-label', document.fullscreenElement === root ? 'Leave full screen' : 'Full screen');
  });

  // Mouse users can drag; touch and keyboard already scroll the region natively.
  let dragged = false, from: { x: number; y: number; l: number; t: number } | undefined;
  frame.addEventListener('pointerdown', (e) => { dragged = false; if (e.pointerType === 'mouse' && e.button === 0) from = { x: e.clientX, y: e.clientY, l: frame.scrollLeft, t: frame.scrollTop }; });
  addEventListener('pointermove', (e) => {
    if (!from) return;
    if (Math.abs(e.clientX - from.x) + Math.abs(e.clientY - from.y) > 5) { dragged = true; frame.classList.add('dragging'); }
    frame.scrollLeft = from.l - (e.clientX - from.x); frame.scrollTop = from.t - (e.clientY - from.y);
  }, { passive: true });
  addEventListener('pointerup', () => { from = undefined; frame.classList.remove('dragging'); });
}
