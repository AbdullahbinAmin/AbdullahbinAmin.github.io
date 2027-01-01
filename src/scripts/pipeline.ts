import { SCENARIOS, STAGES } from '../data/pipeline';
import { reduced, wait } from './motion';

const root = document.querySelector<HTMLElement>('[data-pipe]');
if (root) {
  const items = new Map([...root.querySelectorAll<HTMLElement>('[data-stage-id]')].map((li) => [li.dataset.stageId!, li]));
  const log = root.querySelector<HTMLElement>('[data-pipe-log]')!, box = log.parentElement!, result = root.querySelector<HTMLElement>('[data-pipe-result]')!;
  const button = root.querySelector<HTMLButtonElement>('[data-pipe-run]')!, label = button.querySelector<HTMLElement>('[data-label]')!, pick = root.querySelector<HTMLSelectElement>('select')!;
  let run = 0;

  const state = (id: string, s: string) => { const li = items.get(id)!; li.dataset.state = s; li.querySelector('.s-state')!.textContent = s; };
  const print = (text: string, cls = '') => {
    const span = document.createElement('span');
    span.textContent = `${text}\n`; span.className = cls;
    log.append(span);
    box.scrollTop = box.scrollHeight;
  };

  async function start() {
    const me = ++run, stale = () => me !== run;
    const plan = SCENARIOS.find((s) => s.id === pick.value)!;
    const pause = async (ms: number) => { await wait(reduced.matches ? Math.min(ms, 60) : ms); return stale(); };
    items.forEach((_, id) => state(id, 'pending'));
    root!.dataset.phase = 'start';
    log.replaceChildren(); result.textContent = ''; result.className = 'pipe-result';
    label.textContent = 'Restart';
    let failed = false;
    for (const s of STAGES) {
      const bad = plan.failAt === s.id;
      state(s.id, 'running');
      root!.dataset.phase = s.id;
      print(`▸ ${s.name}`, 'head');
      for (const l of (bad && plan.log) || s.log) {
        if (await pause(260)) return;
        print(l, bad && /✗|ERROR|Error|failed|502|0 of|above|ALERT|exit code/.test(l) ? 'bad' : '');
      }
      if (await pause(420)) return;
      state(s.id, bad ? 'failed' : 'passed');
      if (bad) { failed = true; root!.dataset.phase = `${s.id}-failed`; break; }
    }
    if (plan.rollback) {
      if (await pause(600)) return;
      print('▸ Rollback', 'head');
      for (const l of plan.rollback) { if (await pause(420)) return; print(l, 'good'); }
      if (plan.id === 'rollback') { state('switch', 'rolled back'); root!.dataset.phase = 'rolled-back'; }
    }
    result.textContent = plan.result;
    result.classList.add(failed ? 'warn' : 'good');
    label.textContent = 'Run it again';
  }
  root.querySelector<HTMLElement>('.pipe-bar')!.hidden = false;
  button.addEventListener('click', start);
  pick.addEventListener('change', () => { if (run) start(); });
  document.addEventListener('run-pipeline', start);
}
