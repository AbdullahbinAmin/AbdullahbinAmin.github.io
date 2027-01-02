# abdullahbinamin.dev

Portfolio of Abdullah bin Amin, DevOps and cloud engineer. Live at https://abdullahbinamin.dev/

The site follows one release from code to production: a commit, a merge, a build, a deployment and the monitoring afterwards. It is static HTML built with [Astro](https://astro.build). Text, projects, diagrams and links work without JavaScript. The demos need it.

## Run it

Needs Node 24 or newer.

```
npm ci
npm run dev          # local site with live reload, http://localhost:4321
npm run build        # static files in dist/
npm run preview      # serve dist/ locally
npm run check        # type check
npm test             # browser tests, needs a build first
npm run lighthouse   # Lighthouse with minimum scores, needs a build first
npm run og           # share images and touch icon, after changing a page heading
npm run resume       # the public resume PDF, after changing profile, skills or projects
```

The first test run needs browsers: `npx playwright install chromium firefox webkit`.

## Where things are

| What | Where |
|---|---|
| Email, links, form and analytics keys | `src/site.config.mjs` |
| Career, education, certifications | `src/data/profile.ts` |
| Skills and where each was used | `src/data/skills.ts` |
| Services, projects, articles | `src/content/` (Markdown) |
| Interactive architecture diagrams | `src/data/architectures.ts` |
| Simple diagrams | `src/lib/diagrams.ts` |
| Hero scene and pipeline simulation | `src/data/scene.ts`, `src/data/pipeline.ts` |
| Animation for each service | `src/components/visuals/ServiceVisual.astro` |
| Browser scripts | `src/scripts/` |
| Colours, type, spacing (tokens) | top of `src/styles/global.css` |
| Structured data | `src/lib/schema.ts` |
| Files served as they are | `public/` |

**Add a project:** copy a file in `src/content/work/`, change the top block and the text, and give it either `architecture` or `diagram`. **Add a service:** copy a file in `src/content/services/` and add its drawing to `ServiceVisual.astro`. The build stops with a clear message if something is missing. Then run `npm run build && npm run og && npm run build`. The sitemap, search and menus update themselves.

## What may be published

This repository is public. Leave out employer and client names, domains, addresses, bill amounts and work screenshots. Mark lab work as lab work, and planned certifications as planned. The resume here is the public edition, without employer name and phone number.

## Deploy

A push to `main` runs `.github/workflows/`, which checks, tests, builds and publishes to GitHub Pages. A pull request runs the same checks without publishing. To roll back, revert the commit on `main`.

After a release, changed pages are sent to Bing and other search engines through IndexNow (`scripts/indexnow.mjs`).

`.github/workflows/site-check.yml` checks the live site every morning: pages, canonicals, robots, sitemap and internal links. It opens an issue when something is wrong and closes it when it is fixed. Run it yourself with `node scripts/site-check.mjs`.

## Documents

- [Architecture, launch and rollback](docs/ARCHITECTURE.md)
- [Redesign report, January 2027](docs/REDESIGN-2027.md)
- [Skills used for the redesign](SKILLS-REPORT.md)
- [Earlier audit](docs/AUDIT.md) and [SEO plan](docs/SEO-PLAN.md)

Fonts: Geist and Geist Mono, SIL Open Font License (`src/assets/fonts/OFL-Geist.txt`). Icons: Lucide (ISC) and Simple Icons (CC0). Product logos belong to their owners.
