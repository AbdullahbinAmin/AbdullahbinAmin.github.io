// A small dashboard fed by a random generator. One `severity` value between 0 and 1 drives every
// metric during the incident, so the charts, health, containers and logs always agree.
import { onceVisible, reduced, wait, whileVisible } from './motion';

const root = document.querySelector<HTMLElement>('[data-mon]');
if (root) onceVisible(root, () => {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  type Id = 'latency' | 'errors' | 'requests' | 'cpu' | 'memory' | 'disk' | 'network';
  /** base, noise, how much a full incident adds, chart maximum, alert limit */
  type Spec = [number, number, number, number, number?];
  const unit: Record<Id, (v: number) => string> = {
    latency: (v) => `${Math.round(v)} ms`, errors: (v) => `${v.toFixed(1)}%`, requests: (v) => `${Math.round(v)}/s`,
    cpu: (v) => `${Math.round(v)}%`, memory: (v) => `${Math.round(v)}%`, disk: (v) => `${v.toFixed(1)}%`, network: (v) => `${v.toFixed(1)} MB/s`,
  };
  const SPECS: Record<string, Record<Id, Spec>> = {
    api: { latency: [180, 26, 1350, 1800, 800], errors: [0.2, 0.15, 7, 10, 2], requests: [140, 18, -45, 220], cpu: [34, 6, 38, 100, 80], memory: [58, 1.5, 14, 100, 80], disk: [46, 0.1, 0, 100, 80], network: [6.2, 0.9, -1.8, 12] },
    web: { latency: [95, 14, 900, 1800, 800], errors: [0.1, 0.1, 4, 10, 2], requests: [210, 26, -60, 320], cpu: [22, 5, 8, 100, 80], memory: [41, 1.2, 3, 100, 80], disk: [38, 0.1, 0, 100, 80], network: [9.4, 1.2, -2.6, 16] },
    db: { latency: [14, 4, 1150, 1800, 800], errors: [0, 0.05, 1.5, 10, 2], requests: [320, 34, -110, 480], cpu: [28, 5, 66, 100, 80], memory: [66, 1, 10, 100, 80], disk: [57, 0.1, 0, 100, 80], network: [3.1, 0.5, 1.2, 8] },
  };
  const N = 60;
  const ids = Object.keys(unit) as Id[];
  let service = 'api', range = 15, severity = 0, goal = 0, playing = !reduced.matches, timer = 0, busy = false, deployAt = -1;
  let series = {} as Record<Id, number[]>;
  let wave = 0;

  const sample = (id: Id, s = severity) => {
    const [base, noise, add] = SPECS[service][id];
    const drift = Math.sin(wave / 7 + id.length) * noise * 0.6;
    return Math.max(0, base + drift + (Math.random() - 0.5) * noise * 1.6 + add * s * (0.9 + Math.random() * 0.2));
  };
  const seed = () => { series = Object.fromEntries(ids.map((id) => [id, Array.from({ length: N }, () => { wave++; return sample(id, 0); })])) as typeof series; deployAt = -1; };

  const X = 300, Y = 90;
  function draw() {
    for (const id of ids) {
      const p = $(`[data-panel=${id}]`), data = series[id], [, , , max, limit] = SPECS[service][id];
      const pt = (v: number, i: number) => `${((i / (N - 1)) * X).toFixed(1)} ${(Y - (Math.min(v, max) / max) * Y).toFixed(1)}`;
      const line = data.map((v, i) => `${i ? 'L' : 'M'}${pt(v, i)}`).join('');
      p.querySelector('.line')!.setAttribute('d', line);
      p.querySelector('.area')!.setAttribute('d', `${line}L${X} ${Y}L0 ${Y}Z`);
      p.querySelector('.limit')!.setAttribute('d', limit ? `M0 ${Y - (limit / max) * Y}H${X}` : '');
      p.querySelector('.event')!.setAttribute('d', deployAt >= 0 ? `M${(deployAt / (N - 1)) * X} 0V${Y}` : '');
      p.querySelector('[data-now]')!.textContent = unit[id](data.at(-1)!);
      p.querySelector('[data-max]')!.textContent = limit ? `alert at ${unit[id](limit)}` : `max ${unit[id](max)}`;
      p.querySelector('[data-from]')!.textContent = range === 15 ? '15 min ago' : range === 60 ? '1 h ago' : '6 h ago';
      p.classList.toggle('over', !!limit && data.at(-1)! > limit);
    }
  }
  const logBox = $('[data-mon-log]');
  const clock = () => new Date().toLocaleTimeString('en-GB');
  function log(text: string, cls = '') {
    const s = document.createElement('span');
    s.className = cls; s.textContent = `${clock()} ${text}\n`;
    logBox.append(s);
    while (logBox.childElementCount > 40) logBox.firstElementChild!.remove();
    logBox.parentElement!.scrollTop = logBox.parentElement!.scrollHeight;
  }
  const paths = ['/api/orders', '/api/products', '/api/login', '/health', '/api/basket'];
  function tick() {
    wave++;
    severity += (goal - severity) * 0.28;
    for (const id of ids) { series[id].push(sample(id)); series[id].shift(); }
    if (deployAt >= 0) deployAt--;
    draw();
    const path = paths[Math.floor(Math.random() * paths.length)], slow = severity > 0.35 && path !== '/health';
    log(`${slow && Math.random() < 0.4 ? 'ERROR GET ' + path + ' 504' : 'INFO  GET ' + path + ' 200'} ${Math.round(slow ? 900 + Math.random() * 900 : 20 + Math.random() * 160)} ms`, slow ? 'warn' : '');
  }
  let visible = false;
  const loop = () => { clearInterval(timer); if ((playing || busy) && visible) timer = window.setInterval(tick, 1000); };

  const health = (h: 'healthy' | 'degraded' | 'recovering') => {
    root.dataset.health = h;
    $('[data-mon-health]').textContent = { healthy: 'Healthy', degraded: 'Degraded', recovering: 'Recovering' }[h];
  };
  const container = (name: string, state: string) => { const li = $(`[data-box="${name}"]`); li.dataset.state = state; li.querySelector('em')!.textContent = state; };
  const toast = $('[data-mon-toast]');
  const notify = (title: string, text: string, kind: string) => {
    toast.hidden = false; toast.className = `toast ${kind}`;
    toast.querySelector('strong')!.textContent = title; toast.querySelector('p')!.textContent = text;
  };
  const say = (i: number, text: string) => {
    [...$('[data-mon-steps]').children].forEach((li, k) => { li.className = k < i ? 'done' : k === i ? 'now' : ''; if (k === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    $('[data-mon-say]').textContent = text;
  };

  const button = $<HTMLButtonElement>('[data-mon-incident]'), label = button.querySelector<HTMLElement>('[data-label]')!;
  async function incident() {
    if (busy) return;
    busy = true; button.disabled = true; label.textContent = 'Incident running…';
    loop();
    say(0, 'Pages feel slow. Requests start to queue, but nobody has complained yet.');
    goal = 0.75; await wait(4200);
    say(1, 'Response time has crossed the 800 ms line. Prometheus waits to be sure it is not a blip.');
    health('degraded'); container('api-1', 'slow'); container('api-2', 'slow'); await wait(3800);
    say(2, 'The rule has matched for long enough, so Alertmanager sends one email for the whole problem.');
    notify('Firing: slow responses on the backend', 'p95 above 800 ms. Simulated alert.', 'bad'); goal = 1; await wait(4200);
    say(3, 'The logs show one query taking over a second: a search on a column without an index.');
    log('WARN  slow query 1284 ms: SELECT … FROM orders WHERE customer_email = $1', 'bad');
    log('WARN  seq scan on orders, 412,000 rows', 'bad'); await wait(5200);
    say(4, 'The missing index is created without locking the table.');
    log('CREATE INDEX CONCURRENTLY orders_customer_email_idx', 'good'); deployAt = N - 1; goal = 0; health('recovering'); await wait(5200);
    say(5, 'Response time is back under the line, and a recovery email closes the alert.');
    container('api-1', 'up'); container('api-2', 'up'); health('healthy');
    notify('Resolved: backend responses are normal', 'p95 back under 800 ms. Simulated alert.', 'good'); await wait(5000);
    toast.hidden = true; busy = false; button.disabled = false; label.textContent = 'Run the incident again';
    loop();
  }
  button.addEventListener('click', incident);
  $<HTMLSelectElement>('[data-mon-service]').addEventListener('change', (e) => { service = (e.target as HTMLSelectElement).value; seed(); draw(); });
  root.querySelectorAll<HTMLElement>('[data-range]').forEach((b) => b.addEventListener('click', () => {
    range = Number(b.dataset.range);
    root.querySelectorAll('[data-range]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    seed(); draw();
  }));
  const play = $<HTMLButtonElement>('[data-mon-play]');
  const setPlaying = (on: boolean) => { playing = on; root.classList.toggle('paused', !on); play.setAttribute('aria-label', on ? 'Pause the live data' : 'Play the live data'); loop(); };
  play.addEventListener('click', () => setPlaying(!playing));

  // Hover or touch a chart to read a point.
  root.querySelectorAll<HTMLElement>('.plot').forEach((plot) => {
    const tip = plot.querySelector<HTMLElement>('.tip')!, id = plot.closest<HTMLElement>('[data-panel]')!.dataset.panel as Id;
    plot.addEventListener('pointermove', (e) => {
      const r = plot.getBoundingClientRect(), i = Math.max(0, Math.min(N - 1, Math.round(((e.clientX - r.left) / r.width) * (N - 1))));
      const ago = Math.round(((N - 1 - i) / (N - 1)) * range);
      tip.hidden = false; tip.textContent = `${unit[id](series[id][i])}, ${ago ? `${ago} min ago` : 'now'}`;
      tip.style.left = `${Math.min(80, Math.max(20, (i / (N - 1)) * 100))}%`;
    });
    plot.addEventListener('pointerleave', () => { tip.hidden = true; });
  });

  $('.mon-bar').hidden = false;
  seed(); draw(); setPlaying(playing);
  for (let i = 0; i < 6; i++) log(`INFO  GET ${paths[i % paths.length]} 200 ${40 + i * 17} ms`);
  whileVisible(root, () => { visible = true; loop(); }, () => { visible = false; loop(); }, 0.05);
}, '300px');
