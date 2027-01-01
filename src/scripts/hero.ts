import { STEPS } from '../data/scene';
import { reduced, whileVisible } from './motion';
import type { HeroGL } from './hero-webgl';

const root = document.querySelector<HTMLElement>('[data-hero]');
if (root) {
  const all = <T extends Element>(s: string) => [...root.querySelectorAll<T>(s)];
  const title = root.querySelector<HTMLElement>('[data-step-title]')!;
  const text = root.querySelector<HTMLElement>('[data-step-text]')!;
  const live = root.querySelector<HTMLElement>('.scene-text')!;
  const play = root.querySelector<HTMLButtonElement>('[data-act=play]')!;
  const wires = all<SVGPathElement>('[data-wire]'), tags = all<SVGGElement>('[data-node]');
  const parts = all<SVGGElement>('[data-of]'), ticks = all<HTMLElement>('.scene-ticks li');
  let at = STEPS.length - 1, playing = !reduced.matches, visible = false, timer = 0;
  let gl: HeroGL | undefined;

  function show(i: number) {
    at = (i + STEPS.length) % STEPS.length;
    const s = STEPS[at];
    title.textContent = `${at + 1}. ${s.title}`;
    text.textContent = s.text;
    ticks.forEach((t, k) => t.classList.toggle('done', k <= at));
    wires.forEach((w) => w.classList.toggle('on', s.wires.includes(w.dataset.wire!)));
    tags.forEach((t) => t.classList.toggle('on', s.nodes.includes(t.dataset.node!)));
    for (const p of parts) {
      const role = p.dataset.role ?? '';
      p.classList.toggle('active', s.nodes.includes(p.dataset.of!));
      const n = Number(role.split('-').pop());
      if (role.startsWith('stage-')) { p.classList.toggle('lit', n < s.stages); p.classList.toggle('busy', n === s.stages && s.nodes.includes('pipeline') && at > 1); }
      if (role === 'image') p.classList.toggle('gone', !s.image);
      if (role.startsWith('pod-')) p.classList.toggle('fresh', s.pods === 'new' || (s.pods === 'half' && n < 2));
      if (role.startsWith('bar-')) p.classList.toggle('dim', !s.metrics);
    }
    gl?.setStep(s, at);
  }
  const tick = () => { clearTimeout(timer); if (playing && visible) timer = window.setTimeout(() => { show(at + 1); tick(); }, at === STEPS.length - 1 ? 5200 : 2600); };
  const setPlaying = (on: boolean) => {
    playing = on;
    root.classList.toggle('paused', !on);
    play.setAttribute('aria-label', on ? 'Pause the animation' : 'Play the animation');
    // Announce steps only when the visitor is driving.
    live.setAttribute('aria-live', on ? 'off' : 'polite');
    gl?.setPlaying(on);
    tick();
  };

  root.querySelector<HTMLElement>('.scene-controls')!.hidden = false;
  root.addEventListener('click', (e) => {
    const act = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'play') setPlaying(!playing);
    if (act === 'prev' || act === 'next') { setPlaying(false); show(at + (act === 'next' ? 1 : -1)); }
  });

  // Parts explain themselves on hover, focus and tap.
  const describe = (tag: SVGGElement) => { title.textContent = tag.getAttribute('aria-label'); text.textContent = tag.dataset.info!; tags.forEach((t) => t.classList.toggle('picked', t === tag)); };
  const restore = () => { tags.forEach((t) => t.classList.remove('picked')); if (visible) show(at); };
  for (const tag of tags) {
    const pick = () => { setPlaying(false); describe(tag); };
    tag.addEventListener('click', pick);
    tag.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    tag.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(timer); describe(tag); } });
    tag.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && playing) { restore(); tick(); } });
  }

  if (!reduced.matches) show(0);
  setPlaying(playing);
  whileVisible(root, () => { visible = true; root.classList.remove('offscreen'); gl?.setVisible(true); tick(); },
    () => { visible = false; root.classList.add('offscreen'); gl?.setVisible(false); clearTimeout(timer); });

  // WebGL is an upgrade, never a requirement. ?webgl=1 and ?webgl=0 force it on or off for testing.
  const force = new URLSearchParams(location.search).get('webgl');
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const worthIt = !reduced.matches && matchMedia('(min-width: 1024px) and (pointer: fine)').matches
    && !nav.connection?.saveData && navigator.hardwareConcurrency >= 4 && (nav.deviceMemory ?? 8) >= 4;
  if (force !== '0' && (worthIt || force === '1')) {
    const load = async () => {
      try {
        const { createHero } = await import('./hero-webgl');
        gl = createHero(root, force === '1', () => { gl = undefined; root.classList.remove('has-gl'); });
        if (!gl) return;
        root.classList.add('has-gl');
        gl.setStep(STEPS[at], at); gl.setPlaying(playing); gl.setVisible(visible);
      } catch (e) { console.warn('3D scene unavailable, keeping the drawing.', e); }
    };
    const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 4000 }) : setTimeout(load, 800));
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
  }
}
