interface Item { name: string; hint: string; href?: string; run?: () => void; words?: string }

const dialog = document.querySelector<HTMLDialogElement>('dialog.palette')!;
const input = dialog.querySelector('input')!, list = dialog.querySelector('ul')!, empty = dialog.querySelector<HTMLElement>('.palette-empty')!;
let items: Item[] | undefined, shown: Item[] = [], at = 0;

function mark() {
  [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === at)));
  const li = list.children[at];
  if (li) { input.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
}
function filter() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  shown = (items ?? []).filter((i) => words.every((w) => `${i.name} ${i.hint} ${i.words ?? ''}`.toLowerCase().includes(w))).slice(0, 30);
  // Matches in the name come before matches in keywords.
  if (words.length) shown.sort((a, b) => Number(b.name.toLowerCase().includes(words[0])) - Number(a.name.toLowerCase().includes(words[0])));
  list.replaceChildren(...shown.map((item, i) => {
    const li = document.createElement('li');
    li.id = `palette-${i}`; li.role = 'option';
    const name = document.createElement('span'), hint = document.createElement('small');
    name.textContent = item.name; hint.textContent = item.hint;
    li.append(name, hint);
    li.addEventListener('click', () => go(item));
    li.addEventListener('pointermove', () => { if (at !== i) { at = i; mark(); } });
    return li;
  }));
  empty.hidden = shown.length > 0;
  at = 0;
  mark();
}
function go(item: Item) {
  dialog.close();
  if (item.run) item.run(); else if (item.href) location.href = item.href;
}
input.addEventListener('input', filter);
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) at = (at + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; mark(); }
  if (e.key === 'Enter' && shown[at]) { e.preventDefault(); go(shown[at]); }
});
dialog.addEventListener('click', (e) => { if (e.target === dialog || (e.target as Element).closest('[data-close]')) dialog.close(); });

export async function openPalette(switchTheme: () => void) {
  if (dialog.open) return dialog.close();
  dialog.showModal();
  input.value = '';
  filter();
  empty.hidden = true;
  if (!items) {
    const pages: Item[] = await fetch('/search.json').then((r) => r.json()).catch(() => []);
    items = [
      ...pages,
      { name: 'Download CV', hint: 'Action', href: dialog.dataset.resume, words: 'resume pdf' },
      { name: 'Copy email address', hint: 'Action', run: () => void navigator.clipboard?.writeText(dialog.dataset.email!) },
      { name: 'Switch theme', hint: 'Action', run: switchTheme, words: 'dark light' },
    ];
  }
  filter();
}
