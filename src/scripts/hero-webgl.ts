// The 3D version of the hero scene. Same shapes and projection as the SVG in HeroScene.astro.
// Built for integrated graphics: no shadow maps, no post-processing, shared geometry,
// capped pixel ratio, and it steps down (then switches itself off) when frames run slow.
import {
  AmbientLight, BoxGeometry, Color, CylinderGeometry, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, Scene, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { NODES, SHAPES, STEPS, VIEW, WIRES, type Step, type Tone } from '../data/scene';

export interface HeroGL { setStep(s: Step, i: number): void; setPlaying(on: boolean): void; setVisible(on: boolean): void }

const WIRE_TONE = { deploy: 'blue', request: 'cyan', data: 'cyan', metrics: 'green' } as const;

export function createHero(root: HTMLElement, force: boolean, onLost: () => void): HeroGL | undefined {
  const canvas = root.querySelector('canvas')!;
  const probe = document.createElement('canvas').getContext('webgl2');
  if (!probe) return;
  const info = probe.getExtension('WEBGL_debug_renderer_info');
  const gpu = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER));
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  // Software rendering would burn the CPU for a decoration.
  if (!force && /swiftshader|llvmpipe|software|basic render/i.test(gpu)) return;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace;
  let ratio = Math.min(devicePixelRatio, 1.5);

  const scene = new Scene();
  // World units per SVG unit: a true isometric camera shrinks horizontal axes by sqrt(2/3).
  const scale = Math.sqrt(2 / 3) / VIEW.unit;
  const camera = new OrthographicCamera((-VIEW.w / 2) * scale, (VIEW.w / 2) * scale, (VIEW.h / 2) * scale, (-VIEW.h / 2) * scale, 0.1, 100);
  const target = new Vector3(VIEW.cx, 0, VIEW.cz);
  const aim = (turn: number, lift: number) => {
    const a = Math.PI / 4 + turn, e = Math.atan(Math.SQRT1_2) + lift;
    camera.position.set(target.x + 30 * Math.cos(e) * Math.cos(a), 30 * Math.sin(e), target.z + 30 * Math.cos(e) * Math.sin(a));
    camera.lookAt(target);
    camera.updateMatrixWorld();
  };
  aim(0, 0);

  const key = new DirectionalLight(0xffffff, 2.1);
  key.position.set(6, 12, 9);
  const rim = new DirectionalLight(0x4f8dff, 0.9);
  rim.position.set(-8, 5, -6);
  const ambient = new AmbientLight(0xbfd4ff, 1.1);
  scene.add(key, rim, ambient);

  const tones: Tone[] = ['ground', 'base', 'blue', 'cyan', 'green', 'orange', 'violet'];
  const colors = Object.fromEntries(tones.map((t) => [t, new Color()])) as Record<Tone, Color>;
  const readTheme = () => {
    const css = getComputedStyle(root);
    for (const t of tones) colors[t].set(css.getPropertyValue(`--iso-${t}`).trim());
    ambient.intensity = document.documentElement.dataset.theme === 'light' ? 2.2 : 1.1;
  };
  readTheme();

  const unitBox = new BoxGeometry(1, 1, 1), unitCyl = new CylinderGeometry(0.5, 0.5, 1, 40), ball = new SphereGeometry(0.1, 12, 8);
  const group = new Group();
  scene.add(group);

  interface Part { mesh: Mesh<BoxGeometry | CylinderGeometry, MeshStandardMaterial>; node: string; role: string; tone: Tone; h: number; y: number; grow: number; goal: number; glow: number; glowGoal: number }
  const parts: Part[] = SHAPES.map((s) => {
    const mesh = new Mesh(s.kind === 'box' ? unitBox : unitCyl, new MeshStandardMaterial({ color: colors[s.tone], roughness: 0.62, metalness: 0.12 }));
    mesh.position.set(s.at[0], s.at[1] + s.size[1] / 2, s.at[2]);
    mesh.scale.set(...s.size);
    group.add(mesh);
    return { mesh, node: s.node, role: s.role ?? '', tone: s.tone, h: s.size[1], y: s.at[1], grow: 1, goal: 1, glow: 0, glowGoal: 0 };
  });

  // Wires are thin flat boxes on the ground, with packets travelling along them.
  const wires = WIRES.map((w) => {
    const mat = new MeshBasicMaterial({ color: colors[WIRE_TONE[w.kind]], transparent: true, opacity: 0.25 });
    const legs: { a: Vector3; b: Vector3; len: number }[] = [];
    for (let i = 1; i < w.points.length; i++) {
      const [ax, az] = w.points[i - 1], [bx, bz] = w.points[i];
      const a = new Vector3(ax, 0.05, az), b = new Vector3(bx, 0.05, bz), len = a.distanceTo(b);
      const m = new Mesh(unitBox, mat);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.position.y = 0.02;
      m.scale.set(ax === bx ? 0.05 : len + 0.05, 0.02, ax === bx ? len + 0.05 : 0.05);
      group.add(m);
      legs.push({ a, b, len });
    }
    const total = legs.reduce((n, l) => n + l.len, 0);
    const packets = Array.from({ length: total > 2 ? 3 : 2 }, () => {
      const p = new Mesh(ball, new MeshBasicMaterial({ color: colors[WIRE_TONE[w.kind]] }));
      p.visible = false;
      group.add(p);
      return p;
    });
    return { ...w, mat, legs, total, packets, on: false };
  });

  const tags = NODES.map((n) => ({ el: root.querySelector<SVGGElement>(`[data-node="${n.id}"]`)!, pos: new Vector3(...n.label) }));
  const v = new Vector3();
  const placeTags = () => {
    for (const t of tags) {
      v.copy(t.pos).project(camera);
      t.el.setAttribute('transform', `translate(${((v.x + 1) / 2 * VIEW.w).toFixed(1)} ${((1 - v.y) / 2 * VIEW.h).toFixed(1)})`);
    }
  };

  let step: Step = STEPS.at(-1)!, playing = true, visible = false, raf = 0, last = 0, time = 0, dead = false;
  let turn = 0, lift = 0, wantTurn = 0, wantLift = 0, slow = 0, frames = 0, sum = 0;

  const paint = (p: Part, dt: number) => {
    const k = Math.min(1, dt * 6);
    p.grow += (p.goal - p.grow) * k;
    p.glow += (p.glowGoal - p.glow) * k;
    p.mesh.visible = p.grow > 0.02;
    p.mesh.scale.y = Math.max(0.001, p.h * p.grow);
    p.mesh.position.y = p.y + (p.h * p.grow) / 2;
    p.mesh.material.emissiveIntensity = p.glow;
  };

  function render(now: number) {
    raf = 0;
    if (!visible || dead) return;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    if (playing) time += dt;
    turn += (wantTurn - turn) * Math.min(1, dt * 4);
    lift += (wantLift - lift) * Math.min(1, dt * 4);
    aim(turn, lift);
    placeTags();
    for (const p of parts) paint(p, dt);
    for (const w of wires) {
      w.mat.opacity += ((w.on ? 0.9 : 0.25) - w.mat.opacity) * Math.min(1, dt * 6);
      w.packets.forEach((p, i) => {
        p.visible = w.on;
        if (!w.on) return;
        let d = ((time * 1.5) / w.total + i / w.packets.length) % 1 * w.total;
        const leg = w.legs.find((l) => (d <= l.len ? true : ((d -= l.len), false))) ?? w.legs.at(-1)!;
        p.position.lerpVectors(leg.a, leg.b, Math.min(1, d / leg.len));
      });
    }
    renderer.render(scene, camera);

    // Adaptive quality: average 40 frames, lower the resolution once, then give up on 3D.
    if (!force && dt < 0.1 && ++frames > 10) {
      sum += dt;
      if (frames === 50) {
        if (sum / 40 > 0.03) { if (++slow === 1) { ratio = 1; resize(); } else return dispose(); }
        frames = 10; sum = 0;
      }
    }
    const settled = Math.abs(turn - wantTurn) + Math.abs(lift - wantLift) < 0.0005 && parts.every((p) => Math.abs(p.grow - p.goal) + Math.abs(p.glow - p.glowGoal) < 0.004);
    if (playing || !settled) request();
  }
  const request = () => { if (!raf && visible && !dead) raf = requestAnimationFrame(render); };
  const wake = () => { if (!raf) last = performance.now(); request(); };

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    wake();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const hover = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    wantTurn = ((e.clientX - r.left) / r.width - 0.5) * -0.14;
    wantLift = ((e.clientY - r.top) / r.height - 0.5) * 0.07;
    wake();
  };
  const leave = () => { wantTurn = wantLift = 0; wake(); };
  root.addEventListener('pointermove', hover, { passive: true });
  root.addEventListener('pointerleave', leave);
  const themeWatch = new MutationObserver(() => {
    readTheme();
    wires.forEach((w) => { w.mat.color.copy(colors[WIRE_TONE[w.kind]]); w.packets.forEach((p) => (p.material as MeshBasicMaterial).color.copy(w.mat.color)); });
    applyStep();
  });
  themeWatch.observe(document.documentElement, { attributeFilter: ['data-theme'] });

  function applyStep() {
    for (const p of parts) {
      const n = Number(p.role.split('-').pop());
      let tone: Tone = p.tone;
      const active = step.nodes.includes(p.node);
      p.goal = 1;
      if (p.role.startsWith('stage-')) { tone = n < step.stages ? 'green' : active && n === step.stages ? 'blue' : 'base'; p.goal = tone === 'base' ? 0.6 : 1; }
      if (p.role === 'image') p.goal = step.image ? 1 : 0;
      if (p.role.startsWith('pod-')) tone = step.pods === 'new' || (step.pods === 'half' && n < 2) ? 'green' : 'blue';
      if (p.role.startsWith('bar-')) p.goal = step.metrics ? 1 : 0.25;
      p.mesh.material.color.copy(colors[tone]);
      p.mesh.material.emissive.copy(colors[tone]);
      p.glowGoal = active && tone !== 'base' && tone !== 'ground' ? 0.45 : active ? 0.12 : 0;
    }
    for (const w of wires) w.on = step.wires.includes(w.id);
    wake();
  }

  function dispose() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    themeWatch.disconnect();
    root.removeEventListener('pointermove', hover);
    root.removeEventListener('pointerleave', leave);
    [unitBox, unitCyl, ball].forEach((g) => g.dispose());
    parts.forEach((p) => p.mesh.material.dispose());
    wires.forEach((w) => { w.mat.dispose(); w.packets.forEach((p) => (p.material as MeshBasicMaterial).dispose()); });
    renderer.dispose();
    aim(0, 0);
    placeTags();
    onLost();
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dispose(); });
  addEventListener('pagehide', (e) => { if (!e.persisted) dispose(); });

  resize();
  return {
    setStep(s) { step = s; applyStep(); },
    setPlaying(on) { playing = on; wake(); },
    setVisible(on) { visible = on; if (on) wake(); },
  };
}
