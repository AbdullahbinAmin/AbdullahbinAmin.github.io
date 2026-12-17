# SEO and content plan

**About the data:** this is based on public search results checked on 17 December 2026. No search volume tool was available, so there are no volume numbers here. Replace guesses with Search Console data as soon as it exists.

## What the search results showed

- Broad phrases such as "hire DevOps engineer" and "freelance DevOps consultant" are filled by Upwork, Fiverr, Toptal, Guru and Clutch. A new personal site is unlikely to rank there soon.
- "DevOps engineer Lahore" is also mostly marketplaces and profiles, but the field is smaller.
- Monthly server care has many small specialist companies on the first page, so a small site can compete.
- "GitHub Actions Docker VPS" returns tutorials. People search it to do it themselves, so an article fits better than a sales page.
- For a Postfix log dashboard with ISPConfig, no dedicated tool appeared, and forum users were asking for one.

## Keyword map

| Page | Main phrase | Also covers | Intent | Competition | Likely to bring clients |
|---|---|---|---|---|---|
| `/` | freelance DevOps engineer | DevOps for startups, name searches | Hire | High | High |
| `/services/ci-cd-docker/` | CI/CD pipeline setup service | Docker deployment services, GitHub Actions setup | Hire | High | High |
| `/services/linux-vps-nginx/` | Linux VPS setup and hardening | Nginx setup, server migration | Hire | Medium | High |
| `/services/aws-infrastructure/` | AWS setup for startups | AWS infrastructure consultant, lower AWS bill | Hire | High | Medium |
| `/services/monitoring-care-plan/` | monthly server maintenance | server monitoring service, Prometheus setup | Hire | Medium | High |
| `/services/devops-training/` | DevOps training for teams | DevOps trainer Lahore, Docker workshop | Hire | Medium | Medium |
| `/work/mail-dashboard/` | Postfix mail log dashboard | ISPConfig mail statistics | Solve | Low | Low, but good for links |
| `/work/openedx-eks/` | Open edX on EKS | Tutor Kubernetes deployment | Solve | Low | Medium |
| `/about/` | DevOps engineer Lahore | recruiter searches | Check | Medium | Medium |

Competition is a judgement from the results pages, not a tool score.

**Not targeted on purpose:** city or country pages for places you are not in, and a Kubernetes or cost saving sales page until there is a client project to show.

## 90-day article plan

One good article every two weeks. Each needs something only you have: a real fault, real output or a working repository.

| Week | Article | Search intent | What you add | Links to |
|---|---|---|---|---|
| 0 | Open edX on EKS: three faults (published with the site) | Solve an error | Your assessment | AWS service |
| 2 | Prometheus ignores your new config after a reload | Solve an error | The single-file mount problem, shown with `stat` | Monitoring |
| 4 | See Postfix bounces and deferrals without reading mail.log | Find a tool | Your dashboard and its demo mode | Linux service |
| 6 | Deploy a Docker app to a VPS with GitHub Actions and roll it back | Learn | Example repository, including the rollback most guides leave out | CI/CD |
| 8 | Why Blackbox Exporter says a healthy site is down | Solve an error | The IPv6 and HTTP version causes | Monitoring |
| 10 | Docker opened a port your firewall closes | Solve a problem | Test from outside, then the fix | Linux service |
| 12 | What a small production AWS setup costs each month | Compare options | A worked example with current AWS prices | AWS service |

Outline for each: what you see, how to confirm the cause, the fix, how to prevent it, then one link to the matching service.

Never publish employer or client names, addresses, hostnames or incident details. Rebuild the fault in a test setup and use that output.

## Links and reputation

**Days 1 to 30**
- Put the site link on GitHub, LinkedIn and YouTube, with the same job title everywhere.
- Submit the sitemap in Google Search Console and Bing Webmaster Tools.
- Add the case study link to the README files of the mail dashboard and Open edX projects.
- Answer the ISPConfig threads on the HowtoForge forum that ask for mail statistics. Say clearly that you wrote the tool.

**Days 31 to 60**
- Republish articles on Dev.to or Hashnode with the canonical link set to your site.
- Share one lesson from each article on LinkedIn.
- Ask past clients and colleagues for a short, real testimonial with permission to publish it.

**Days 61 to 90**
- Offer one hands-on article to a DevOps publication.
- Contribute a fix or documentation change to a tool you use, such as Tutor or a Prometheus exporter.
- Ask NexSkill whether its trainer page can link to your site.

Don't buy links, join link networks or post the site to unrelated directories.

## What to measure

Once a month, look at:

- Search Console: which phrases show your pages, and which pages get clicks
- Enquiries: how many, and where each person found you. Ask them, because Cloudflare Web Analytics does not count clicks on buttons
- Which article brings visits to a service page

At day 90, improve the pages that already appear on the second results page before writing new ones.
