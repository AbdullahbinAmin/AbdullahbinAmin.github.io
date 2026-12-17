# abdullahbinamin.dev

Website of Abdullah bin Amin, freelance DevOps engineer. Live at https://abdullahbinamin.dev/

Built with [Astro](https://astro.build) as static HTML. The only JavaScript is for the mobile menu, the diagram on the homepage and the contact page. The site works without it.

## Work on it

Needs Node 24 or newer.

```
npm ci
npm run dev          # local site with live reload
npm run build        # static files in dist/
npm run check        # type check
npm test             # browser tests, needs a build first
npm run lighthouse   # Lighthouse with minimum scores, needs a build first
npm run og           # social images, only after changing a page heading
```

The first test run needs browsers: `npx playwright install chromium firefox webkit`.

## Where things are

| What | Where |
|---|---|
| Email, WhatsApp, booking link, form and analytics keys | `src/site.config.mjs` |
| Services, case studies, articles | `src/content/` (Markdown) |
| Diagrams | `src/lib/diagrams.ts` |
| Pages and layout | `src/pages/`, `src/layouts/Base.astro` |
| Styles | `src/styles/global.css` |
| Structured data | `src/lib/schema.ts` |
| Files served as they are (domain, robots.txt, icons) | `public/` |

To add an article, copy a file in `src/content/blog/`, change the top block and the text, then run `npm run build && npm run og && npm run build`. The sitemap updates itself.

## Documents

- [Architecture, launch and rollback](docs/ARCHITECTURE.md)
- [Audit and results](docs/AUDIT.md)
- [SEO and content plan](docs/SEO-PLAN.md)

The Archivo font is used under the SIL Open Font License (`src/assets/fonts/OFL.txt`). The file here is a subset of the original.
