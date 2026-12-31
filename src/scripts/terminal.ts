import { copyFrom, onceVisible, reduced, wait } from './motion';

interface Info {
  name: string; role: string; pitch: string; email: string; github: string; linkedin: string; resume: string;
  skills: [string, string[], string[]][]; roles: [string, string, string, string][]; projects: [string, string][]; services: [string, string][]; certs: [string, string][];
}
type Line = string | { text: string; href: string };

const root = document.querySelector<HTMLElement>('[data-term]');
if (root) {
  const d: Info = JSON.parse(root.dataset.info!);
  const out = root.querySelector<HTMLElement>('.term-out')!, form = root.querySelector('form')!, input = form.querySelector('input')!;
  const PROMPT = 'abdullah@devops:~$';
  const history: string[] = [];
  let cursor = 0;

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
  const slug = (s: string) => s.replaceAll(' ', '-');

  const commands: Record<string, { about: string; run: (arg: string) => Line[] | void }> = {
    help: { about: 'list the commands', run: () => [...Object.entries(commands).filter(([, c]) => c.about).map(([k, c]) => `${k.padEnd(16)}${c.about}`), 'open <project>  read a case study, for example: open erp-platform'] },
    whoami: { about: 'who runs this', run: () => [d.name] },
    about: { about: 'a short introduction', run: () => [d.role, d.pitch, 'Based in Lahore, Pakistan (UTC+5). Open to remote roles and freelance work.', { text: 'More about me', href: '/about/' }] },
    skills: { about: 'what I work with', run: () => [...d.skills.map(([g, a, b]) => `${g}: ${[...a, ...b.map((x) => `${x}*`)].join(', ')}`), '* labs, teaching or work in progress'] },
    experience: { about: 'my roles, as a git log', run: () => d.roles.flatMap(([ref, when, title, org]) => [`* ${ref}  ${title}, ${org}`, `|       ${when}`]) },
    projects: { about: 'case studies', run: () => d.projects.map(([id, name]) => ({ text: `${name}`, href: `/work/${id}/` })) },
    services: { about: 'what I can do for you', run: () => d.services.map(([id, name]) => ({ text: name, href: `/services/${id}/` })) },
    certifications: { about: 'certificates and education', run: () => d.certs.map(([t, w]) => `${t} (${w})`) },
    contact: { about: 'how to reach me', run: () => [{ text: d.email, href: `mailto:${d.email}` }, { text: 'Contact form', href: '/contact/' }] },
    resume: { about: 'download my CV', run: () => [{ text: 'Download CV (PDF)', href: d.resume }] },
    github: { about: 'my code', run: () => [{ text: d.github, href: d.github }] },
    linkedin: { about: 'my profile', run: () => [{ text: d.linkedin, href: d.linkedin }] },
    deploy: { about: 'run the deployment simulation', run: () => { document.dispatchEvent(new CustomEvent('run-pipeline')); scrollTo('pipeline'); return ['Starting the simulation further down the page…']; } },
    clear: { about: 'empty the screen', run: () => { out.replaceChildren(); } },
    open: { about: '', run: (arg) => {
      const hit = [...d.projects.map(([id]) => ['/work/', id]), ...d.services.map(([id]) => ['/services/', id])].find(([, id]) => id === arg);
      if (!hit) return [`open: no project called “${arg || '?'}”. Type projects to see the list.`];
      location.href = hit.join('') + '/';
      return [`Opening ${arg}…`];
    } },
    ls: { about: '', run: (arg) => {
      if (/^skills\/?$/.test(arg)) return [d.skills.flatMap(([, a, b]) => [...a, ...b]).map(slug).join('  ')];
      if (/^projects\/?$/.test(arg)) return [d.projects.map(([id]) => id).join('  ')];
      return arg ? [`ls: cannot access '${arg}': No such file or directory`] : ['role.txt  skills/  projects/'];
    } },
    cat: { about: '', run: (arg) => (arg === 'role.txt' ? [d.role] : [`cat: ${arg || 'missing file name'}${arg ? ': No such file or directory' : ''}`]) },
    pwd: { about: '', run: () => ['/home/abdullah'] },
    date: { about: '', run: () => [new Date().toString()] },
    sudo: { about: '', run: () => ['Nice try. Access here is read-only, as it should be.'] },
  };

  const line = (l: Line) => {
    const p = document.createElement('p');
    if (typeof l === 'string') p.textContent = l;
    else { const a = document.createElement('a'); a.href = l.href; a.textContent = l.text; if (l.href.endsWith('.pdf')) a.download = ''; p.append(a); }
    out.append(p);
  };
  const echo = (text = '') => {
    const p = document.createElement('p'), b = document.createElement('b');
    p.className = 'cmd'; b.textContent = PROMPT;
    const t = document.createTextNode(` ${text}`);
    p.append(b, t); out.append(p);
    return t;
  };
  const down = () => { out.scrollTop = out.scrollHeight; };

  function run(raw: string) {
    const text = raw.trim().slice(0, 120);
    echo(text);
    if (text) {
      if (history.at(-1) !== text) history.push(text);
      const [name, ...rest] = text.split(/\s+/);
      const cmd = Object.hasOwn(commands, name.toLowerCase()) ? commands[name.toLowerCase()] : undefined;
      (cmd ? cmd.run(rest.join(' ')) : [`${name}: command not found. Type help to see what works here.`])?.forEach(line);
    }
    cursor = history.length;
    while (out.children.length > 200) out.firstChild!.remove();
    down();
  }

  const options = () => {
    const v = input.value.trimStart().toLowerCase(), space = v.indexOf(' ');
    if (space < 0) return Object.keys(commands).filter((c) => c.startsWith(v));
    const cmd = v.slice(0, space), arg = v.slice(space + 1);
    const args = cmd === 'open' ? [...d.projects, ...d.services].map(([id]) => id) : cmd === 'cat' ? ['role.txt'] : cmd === 'ls' ? ['skills/', 'projects/'] : [];
    return args.filter((a) => a.startsWith(arg)).map((a) => `${cmd} ${a}`);
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!history.length) return;
      e.preventDefault();
      cursor = Math.max(0, Math.min(history.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] ?? '';
    } else if (e.key === 'Tab' && !e.shiftKey && input.value.trim()) {
      // Tab completes only while there is something to complete, so keyboard users can still leave.
      const found = options();
      if (!found.length || found[0] === input.value.trim().toLowerCase()) return;
      e.preventDefault();
      if (found.length === 1) input.value = found[0];
      else {
        let common = found[0];
        for (const f of found) while (!f.startsWith(common)) common = common.slice(0, -1);
        if (common.length > input.value.trimStart().length) input.value = common;
        else { echo(input.value); line(found.map((f) => f.split(' ').pop()).join('  ')); down(); }
      }
    } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.replaceChildren(); }
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); run(input.value); input.value = ''; });
  root.addEventListener('click', (e) => {
    const chip = (e.target as Element).closest<HTMLElement>('[data-run]');
    if (chip) run(chip.dataset.run!);
    // Clicking the screen focuses the prompt, unless the visitor is selecting text.
    else if ((e.target as Element).closest('.term-out') && !(e.target as Element).closest('a') && !getSelection()?.toString() && matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
  });
  const copy = root.querySelector<HTMLButtonElement>('[data-term-copy]')!;
  copy.addEventListener('click', () => copyFrom(copy, out.innerText));

  root.querySelectorAll<HTMLElement>('[hidden]').forEach((el) => (el.hidden = false));

  // Types the opening commands once, the first time the terminal is seen.
  if (!reduced.matches) onceVisible(root, async () => {
    if (history.length) return;
    const intro = [...out.children].map((p) => ({ cmd: p.classList.contains('cmd'), text: p.textContent!.replace(PROMPT, '').trim() }));
    out.setAttribute('aria-live', 'off');
    out.replaceChildren();
    for (const { cmd, text } of intro) {
      if (history.length) break;
      if (!cmd) { line(text); await wait(260); continue; }
      const t = echo();
      for (const ch of text) { t.data += ch; await wait(38); }
      await wait(220);
    }
    out.removeAttribute('aria-live');
  }, '0px 0px -15% 0px');
}
