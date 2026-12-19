# Portfolio audit (December 2026)

Internal file. Not part of the website build. The repository is public, so nothing confidential goes here.

This audit covers the live site after the Astro rebuild (PRs #1 to #3), read as a prospective client would read it. The earlier technical audit of the old site is in `docs/AUDIT.md`.

## What was already good

- Fast and accessible: Lighthouse 100 for performance, accessibility and SEO, and 96 to 100 for best practices.
- Honest framing: no invented clients, ratings or prices. Each case study was labelled as production work or an assessment.
- A clear offer (free 15-minute health check) and working contact routes: form, email and WhatsApp.
- Technical SEO in place: unique titles and descriptions, canonical URLs, breadcrumbs, structured data and a sitemap.

## Weaknesses found

### Content

- **Too few case studies, and two of them thin.** Four in total. The UAE store page had no investigation, no challenges and no results. Clients look for evidence that you have fixed real problems, and the site showed only one production story in depth.
- **No troubleshooting stories.** Your notes hold many real incidents with causes and fixes (an outage after a database move, email delivery failures, a malware clean-up, CI minutes running out), and none of them was on the site. They are the strongest proof of production experience you have.
- **Service pages said what, not how.** They listed deliverables but did not show how you investigate, which trade-offs you weigh, or what happens when something fails.
- **No example situations.** A visitor could not easily recognise their own problem on a service page.
- **No AWS cost page.** Cost is one of the most common reasons small companies look for DevOps help, and you have verified experience with it, but there was no page for it.

### Conversion

- Every page ended with the same generic call to action.
- Case studies did not separate the quick facts (client type, role, environment, when) from the story.
- No before-and-after summary on any case study.

### Claims that cannot be fully verified

Listed in `PORTFOLIO-QUESTIONS.md`. Nothing was removed without your answer. These were flagged:

- AWS CodePipeline in the production AWS case study
- "Four production mail servers" on the mail dashboard page
- Most details of the UAE store project
- Tools listed under "Also work with" on the About page (Azure DevOps, GitLab CI, Terraform, Ansible) have no production evidence in your notes. Repositories show lab and training use of Terraform and Ansible, so the label "Also work with" is fair, but expect interview questions on them.

### Technical

- No issues found in the build, tests, accessibility or metadata.
- The work index listed every case study in one flat list. It now groups them by kind of work.

## Improvements made on the `portfolio-depth` branch

- Five new case studies from verified work, anonymised: AWS cost clean-up, private database move, self-hosted CI runners, shared server hardening, and email delivery.
- The production AWS case study rewritten with facts, decisions, alert details, lessons, a before-and-after list and a "what I would improve next" list.
- The other three case studies given quick facts and their own calls to action.
- A new service page: AWS cost review.
- All six service pages given labelled example situations, an investigation section, choices and trade-offs, security notes, a "when something goes wrong" section, extra FAQs and a call to action written for that service.
- Case study pages: an "At a glance" box, a before-and-after section, a "what was handed over" list, optional technical detail in expandable sections, and diagrams that mark the part that failed.
- Work index grouped into production work, open-source tools and assessments.
- Homepage: shows the featured case study plus three more, with a link to all of them.

## Still open

- Answers to `PORTFOLIO-QUESTIONS.md`, especially permission to publish the new employer case studies.
- The UAE store case study needs your input before it can be expanded.
- No screenshots or other visual evidence yet beyond the mail dashboard.
- No testimonials. None should be added without a real person's permission.
