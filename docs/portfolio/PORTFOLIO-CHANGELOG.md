# Portfolio changelog

Internal file. Not part of the website build.

## December 2026: case studies and service depth (branch `portfolio-depth`)

Not pushed and not deployed. It waits for your approval and the answers in `PORTFOLIO-QUESTIONS.md`.

### Pages created

- `/services/aws-cost-optimization/`: AWS cost review
- `/work/aws-cost-cleanup/`: Cutting AWS waste without touching production
- `/work/self-hosted-ci/`: Keeping deployments automatic when CI minutes ran out
- `/work/private-database/`: Moving a production database off the public internet
- `/work/shared-server/`: Securing a shared server that hosts about 70 websites
- `/work/email-delivery/`: Getting company email delivered again

The site goes from 18 to 24 pages. All existing URLs are kept.

### Content improved

- **Production AWS case study:** facts, design decisions, alert rules, a second false-alarm cause, lessons, a before-and-after list and an improvement list.
- **UAE store, mail dashboard and Open edX case studies:** quick facts and their own calls to action. The content is unchanged until you answer the questions.
- **All service pages:** labelled example situations (12 new across five pages, plus two for training), how I investigate, choices and trade-offs, security, failure handling, extra FAQs and a call to action for each service.
- **Work index:** grouped into production work, open-source tools and assessments, with a short note on each group.
- **Homepage:** the featured case study plus three more, and a link to all case studies.
- **Footer:** links to the new service.

### Components and code

- `src/content.config.ts`: new fields for services (`useCases`, `cta`) and case studies (`category`, `facts`, `results`, `handover`, `cta`).
- `src/lib/categories.ts`: the labels for each kind of work.
- `src/pages/work/[slug].astro`: "At a glance" box, "Before and after" section, "What was handed over" list and the page's own call to action.
- `src/pages/services/[slug].astro`: "Example situations" section and the service's own call to action.
- `src/lib/diagrams.ts`: five new diagrams and a `warn` style that marks the part that failed or was replaced.
- `src/styles/global.css`: styles for the above and for expandable technical details. On narrow screens the side box now comes before the story.
- `scripts/lighthouse.mjs`: also checks a new case study page.
- `public/og/`: new and updated social images.

### SEO

- Unique titles and descriptions for every new page, within length limits, checked by the existing tests.
- The new pages are in the sitemap, `llms.txt` and the breadcrumbs automatically.
- Internal links from service pages to case studies, from case studies back to services, and from the homepage to all case studies.

### Tests run (19 December 2026, local)

- Type check: 0 errors, 0 warnings, 0 hints.
- Build: 24 pages.
- `npm audit`: 0 vulnerabilities.
- Playwright in Chromium and Firefox: 108 passed, 4 skipped by design. That covers layout at six widths with no overflow, axe accessibility checks, unique metadata, internal links and anchors, sitemap, contact routes, the mobile menu, the diagram, reduced motion and no-JavaScript. WebKit cannot run on this machine. It runs in CI when the branch is pushed.
- Lighthouse on six pages, mobile and desktop: performance, accessibility and SEO 100. Best practices 96, because Cloudflare refuses analytics beacons from the local test server. The live site is not affected.
- Scan of `src/` for employer, client and product names, hostnames and IP addresses: no matches.
- Every factual statement in the new case studies was checked against your notes. Statements I could not check were removed or moved to the questions file.

### Remaining issues

- Permission to publish: granted on 19 Dec 2026, provided no company names or assets appear.
- The UAE store case study is still thin.
- CodePipeline and the "four mail servers" claim are not confirmed.
- No lab screenshots for the AWS cost case study: it needs a real AWS account, and the lab runs offline on one VM.
- No real screen reader test.

## 20 December 2026: lab screenshots

Your employer does not allow screenshots, so I rebuilt the key parts of five case studies on a Multipass VM, `portfolio-lab` (hostname `lab-server-1`). Every screenshot is real output from that lab. Each one is captioned "Lab:" under a "Recreated in my lab" heading. The lab files are in `~/devops-portfolio-lab` on your laptop, not in this repository.

| Case study | What the lab shows |
|---|---|
| Production AWS | Grafana with servers, websites, certificates and logs; real alert and resolved emails from Alertmanager |
| Private database | The outage replayed: only one API copy recreated, 503, then the fix |
| Self-hosted CI | Runner on the target server; three green deploys including the gateway restart |
| Shared server | App moved off root (with the EACCES port error), PHP blocked in uploads, fail2ban ban, Docker port bypassing the firewall |
| Email delivery | IPv4 preference, SPF soft-fail over IPv6, DKIM key split, signature pass and fail |

Not reproduced, and not claimed: the 502 after deploys (Docker gave the new container the same address in the lab), and anything for the AWS cost case study.

Lessons the lab hit for real, all matching the case studies: a single mounted config file keeps its old copy after `sed -i`; Nginx exits when it cannot resolve an upstream at start; Debian's fail2ban ignores log files unless `backend = auto`; OpenDKIM refuses keys in a folder another user can write to.

Tests after the change: type check clean, 24 pages built, Playwright 108 passed and 4 skipped in Chromium and Firefox, Lighthouse 100 for performance, accessibility and SEO on seven pages (best practices 96, as before). The link test now also checks links to files.

## 20 December 2026: ERP case study, answers and wording

- New case study: `/work/erp-platform/`, with its own diagram and share image.
- AWS cost case study: monthly bill about 28% lower, in the title, summary, facts and results.
- UAE store: end-to-end role added.
- Shared server: SiteGround migration added.
- Screenshots: rebuilt with neutral names (server `srv-01`, domain `example.com`, user `devops`). The section is now "Rebuilt on my own server", with no "Lab:" captions.
- Tests: type check clean, 25 pages built, Playwright 112 passed and 4 skipped in Chromium and Firefox.
