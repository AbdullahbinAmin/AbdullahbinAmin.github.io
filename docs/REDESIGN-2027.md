# Redesign report, January 2027

The idea is "from code to production". The homepage follows a release: commit, merge, build, deploy, monitor.

![Homepage and case study before and after, 1440 pixels wide](screenshots/redesign-2027-1440.webp)

![The same pages at 390 pixels](screenshots/redesign-2027-390.webp)

## What changed

| Area | Before | Now |
|---|---|---|
| Hero | Flat request diagram | Isometric deployment scene in ten steps, with pause and step buttons. Three.js on capable desktops, SVG everywhere else |
| Theme | One look | Dark by default, light theme, choice remembered |
| Homepage | Services and work lists | Terminal, career path, Git-style experience, skill map, featured architecture, pipeline and monitoring demos |
| Projects | 10 | 13, with search and a topic filter. New: contractor directory, central monitoring, AI estimation platform |
| Architecture | Static diagrams | Five interactive diagrams with views, zoom, full screen and a text version |
| Services | 6 | 13, each with its own animation |
| Navigation | Links | Active section, progress bar, mobile menu, search with Ctrl or Cmd and K |
| Resume | None on the site | Two-page PDF made from the same data as the site |

## Dependencies

| Package | Used for | Reaches visitors |
|---|---|---|
| `three` | 3D version of the hero | Only capable desktops, after the page has loaded |
| `@fontsource-variable/geist`, `geist-mono` | Source of the font files | Font files only |
| `lucide-static`, `simple-icons` | Icons, written into the HTML at build time | Only the icons used |
| `@types/three` | Type checking | No |

All are free and open source. Archivo, the old hero diagram and its script were removed.

## Results

Measured on 1 January 2027 on the local build, on one laptop. These are lab results, not real-user data.

| Check | Result |
|---|---|
| Type check | 0 errors, 0 warnings |
| Production build | Succeeds, 35 pages |
| Browser tests | 175 passed, 0 failed in Chromium and Firefox. 5 more are skipped in Firefox on purpose, because one browser is enough |
| Accessibility (axe) | No violations found on the tested pages, dark and light |
| Lighthouse, 7 pages, phone and desktop | Performance 95 to 100, accessibility 100, best practices 96, SEO 100 |
| Largest contentful paint | 0.2 to 1.3 s |
| Layout shift | 0 to 0.065, then at most 0.002 on the two pages measured again after a fix |
| Blocking time, homepage on a phone | 270 ms, then 190 and 10 ms in two runs after a fix |

Best practices is 96 because Cloudflare Analytics refuses reports from `localhost` and the browser logs that as an error.

INP needs real visitors, so it was not measured. Automated accessibility tools find only part of all problems, and no screen reader test was done.

## Known limits

- Safari's engine cannot run on the laptop used here. It runs in GitHub Actions on a pull request.
- The 3D hero was tested with software rendering, not on an i5-6xxx with integrated graphics. If frames run slowly, the scene lowers its quality once and then switches back to the SVG version.
- GitHub Pages cannot send security headers, so the policy sits in a meta tag.
- Domain and VPS monitoring has no page of its own, because there was not enough detail to describe it truthfully.
- Pipeline, monitoring and terminal are simulations and are labelled as such.
