# Skills report

Which Claude Code skills were found, installed and used for the January 2027 redesign. "Used" means it was opened and changed something on the site or in how it was checked.

The two installed skills live in `.claude/skills/` in this project only. That folder is in `.gitignore`: they are development tools, not part of the site. Nothing was installed globally, no install script was run and no `sudo` was used.

## Previously installed, activated and used

| Skill | Source | Purpose | Where it was used |
|---|---|---|---|
| frontend-design | Claude plugin `frontend-design` | Visual direction, avoiding template looks | One strong element (the hero scene), the release line through the page, no all-caps labels, no uniform card grids |
| dataviz | Bundled with Claude Code | Chart rules | Monitoring demo: one small chart per metric, a single scale each, alert limits, hover values, status shown with words as well as colour |

## Newly installed and used

| Skill | Source and version | Licence | Location | Where it was used |
|---|---|---|---|---|
| ui-ux-pro-max | `nextlevelbuilder/ui-ux-pro-max-skill`, commit `c5bf3c9` (29 December 2026) | MIT | `.claude/skills/ui-ux-pro-max` | Its rule search for motion, forms, keyboard use and touch targets served as a checklist. Its style and font suggestions were not followed, because your brief sets the palette |
| web-design-guidelines | `vercel-labs/agent-skills`, commit `18e8440` (11 December 2026) | See the source repository | `.claude/skills/web-design-guidelines` | Code check: visible focus, no `transition: all`, tabular numbers, scroll containment, labels, input kept after an error |

**Vetting.** Both were cloned to a temporary folder and read before copying. The bundled rules file of web-design-guidelines matched its published checksum. The test folder of ui-ux-pro-max was left out.

## Available but not used

| Skill | Reason |
|---|---|
| cloudflare:web-perf | Lighthouse and the project's own script gave the same measurements |
| code-review, security-review, simplify | Not run as skills. The code was checked by the type checker, browser tests, axe and manual review |

## Looked at and skipped, or replaced

| Skill | Reason |
|---|---|
| webapp-testing (`anthropics/skills`, commit `719bc4d`) | Replaced by the project's own Playwright tests, which do the same without Python |
| React best practices (`vercel-labs/agent-skills`) | The site has no React |
| GSAP skills (`greensock/gsap-skills`) | GSAP is not used. CSS and small scripts cover every animation |
| React Three Fiber and similar | The 3D scene uses Three.js directly |

No skill failed to install.
