# Audit and results

Old site measured on 17 December 2026 at abdullahbinamin.dev. New site measured the same day from a local build.

## What was wrong and what changed

| Priority | Issue on the old site | Severity | Business impact | SEO impact | Change |
|---|---|---|---|---|---|
| 1 | Booking button only opened an email draft | High | Visitors without a mail app were lost | None | Contact page with email, copy button and WhatsApp. Form ready, waiting for a key |
| 2 | One page for every service and project | High | Buyers could not find their problem | High | 5 service pages and 4 case studies |
| 3 | Projects described in one paragraph | High | Little proof for technical buyers | Medium | Case studies with diagrams, faults and lessons |
| 4 | Main button below the first phone screen | High | Offer not visible on arrival | Low | Headline, text and button fit the first screen at 375 px |
| 5 | Header broken at 320 px | Medium | Looked unfinished | Low | New menu, tested from 320 to 1920 px |
| 6 | Headline named no service | Medium | Unclear offer | Medium | New headline and page titles |
| 7 | Gmail address | Medium | Less credible | None | Open: needs Email Routing |
| 8 | Only `Person` structured data | Medium | None | Medium | WebSite, WebPage, ProfilePage, Service, BlogPosting and BreadcrumbList added |
| 9 | No analytics or privacy page | Medium | Nothing measurable | None | Privacy page added. Analytics waits for a token |
| 10 | WhatsApp button outside page landmarks, outdated README | Low | Minor | None | Fixed |

## Lighthouse

Lab results from one machine. They are not real-user data. The old site was tested over the internet and the new one locally, so compare the scores and page weight, not the timings.

| Page | Performance | Accessibility | Best practices | SEO | Weight |
|---|---|---|---|---|---|
| Old homepage, mobile, 3 runs | 99 to 100 | 100 | 100 | 100 | 76 KiB |
| New homepage, mobile | 100 | 100 | 100 | 100 | 46 KiB |
| New service page, mobile | 100 | 100 | 100 | 100 | 41 KiB |
| New case study with screenshots, mobile | 100 | 100 | 100 | 100 | 72 KiB |
| New article, mobile | 100 | 100 | 100 | 100 | 42 KiB |

Desktop scores were 100 for every new page tested. Layout shift was 0 throughout.

![Before and after on a phone](screenshots/before-after-375.webp)
![Before and after on a desktop](screenshots/before-after-1440.webp)

## Accessibility

- axe finds no WCAG 2.2 A or AA violations on any page, at 375 and 1440 px.
- Tested: keyboard menu, skip link, reduced motion, and the site without JavaScript.
- Not done: a test with a real screen reader. Automated checks find only part of the possible problems.

## Security

- No secrets in the repository's site files. `npm audit` reports no known vulnerabilities.
- No third-party scripts until analytics is switched on.
- Content Security Policy on every page.
- GitHub Actions run with read-only permissions, except the deploy job.

## Keeping it this way

Every pull request runs the type check, the browser tests in Chromium, Firefox and WebKit, the internal link check, axe and Lighthouse.
