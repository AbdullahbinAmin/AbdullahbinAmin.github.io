// Google Analytics, loaded only after the visitor allows it. Without a yes, nothing is requested from Google.
// Events carry a name only: never names, addresses, numbers or form contents.
type Choice = 'granted' | 'denied';
const box = document.querySelector<HTMLElement>('[data-ga4]');

if (box) {
  const id = box.dataset.ga4!, booking = box.dataset.booking, off = `ga-disable-${id}`;
  const w = window as unknown as Record<string, unknown> & { dataLayer: unknown[] };
  w.dataLayer ??= [];
  // Google's tag reads the arguments object itself, so this cannot be a rest parameter.
  function gtag(..._: unknown[]) { w.dataLayer.push(arguments); }
  let choice: Choice | null = null;
  try { choice = localStorage.getItem('analytics') as Choice | null; } catch { /* private mode: ask on each page */ }

  let loaded = false;
  const start = () => {
    w[off] = false;
    if (loaded) return;
    loaded = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(s);
  };
  const stop = () => {
    w[off] = true;
    for (const c of document.cookie.split('; ')) {
      const name = c.split('=')[0];
      if (!/^_ga(_|$)/.test(name)) continue;
      for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${location.hostname}`]) document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
  };
  const decide = (c: Choice) => {
    choice = c; box.hidden = true;
    try { localStorage.setItem('analytics', c); } catch { /* applies to this page only */ }
    if (c === 'granted') start(); else stop();
  };

  box.querySelector('[data-allow]')!.addEventListener('click', () => decide('granted'));
  box.querySelector('[data-decline]')!.addEventListener('click', () => decide('denied'));
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-analytics-choice]')) {
    b.hidden = false;
    b.addEventListener('click', () => { box.hidden = false; box.querySelector<HTMLButtonElement>('[data-decline]')!.focus(); });
  }
  if (choice === 'granted') start(); else if (choice !== 'denied') box.hidden = false;

  const send = (event: string) => { if (choice === 'granted') gtag('event', event); };
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a');
    if (!a) return;
    if (booking && a.href === booking) send('consultation_click');
    else if (a.protocol === 'mailto:') send('email_click');
    else if (a.hostname === 'wa.me') send('whatsapp_click');
    else if (/(^|\.)linkedin\.com$/.test(a.hostname)) send('linkedin_click');
    else if (/(^|\.)github\.com$/.test(a.hostname)) send('github_click');
    else if (a.hasAttribute('download')) send('resume_download');
  });
  // Sent by the contact form once Web3Forms has confirmed delivery.
  document.addEventListener('lead', () => send('generate_lead'));
}
