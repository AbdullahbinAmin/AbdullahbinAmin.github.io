# Client acquisition recommendations

Internal file. Not part of the website build. The repository is public, so nothing confidential goes here.

These are recommendations, not research results. I had no keyword volume data, so search terms are chosen by intent, not by measured traffic.

## Services to promote first

1. **AWS cost review.** It has the shortest path to a yes: the client already feels the pain (the bill), a read-only review is low risk for them, and it often leads to further work. You have a verified case study for it.
2. **Linux server clean-up and hardening.** Hacked WordPress sites, slow servers and "nobody knows how this server works" are common and urgent. Your shared server and email case studies are strong evidence.
3. **CI/CD for small teams.** Steady demand, and it leads naturally to the monthly care plan.
4. **Monitoring and monthly care plan.** The recurring revenue. Offer it at the end of every project, not as a cold sale.

Kubernetes and EKS work should stay a secondary offer. The site rightly tells clients that most of them do not need it, and your EKS evidence is an assessment, not production.

## Case studies to lead with

- **Moving a production database off the public internet.** An honest outage story with a clear lesson. It builds more trust than a story where nothing went wrong. Share this one in proposals once you have permission.
- **Cutting AWS waste without touching production.** Directly answers the most common question from small companies. Add a real before-and-after figure if you can.
- **Production AWS.** Shows the scale you already handle alone: 13 servers and 35 websites under monitoring.
- **Email delivery.** Rare on DevOps portfolios, and many small businesses struggle with it.

## Target clients

- Startups and SaaS companies with a developer or two but no one responsible for servers
- Software agencies managing many client sites and apps
- E-commerce businesses where downtime loses orders
- Companies running WordPress fleets or their own mail servers
- Teams with a growing AWS bill and no one to explain it

## Pain points to write for

Use the client's words in headings, proposals and posts:

- "The site is down and customers told us first."
- "Our AWS bill doubled and we don't know why."
- "Only one developer knows how to deploy."
- "Our emails go to spam."
- "We got hacked and the hosting company sent a warning."
- "Nginx returns 502 after we deploy."
- "Our backups have never been tested."

## Blog topics

Each one is based on a problem you have solved, so you can write it from experience. Each should link to the matching service page.

1. Why your Docker app returns 502 after every deploy (and two ways to fix it)
2. S3 traffic through a NAT gateway: the AWS charge most small teams miss
3. How to move a database to a private subnet without an outage (and the one I caused)
4. Docker ignores your firewall: how to check what is really exposed
5. Postfix to Gmail timing out? Check IPv6 first
6. Why your DKIM record fails: the 255-character limit
7. Forwarding email to Gmail breaks DMARC: why, and what to use instead
8. Prometheus did not reload my config: the single-file bind mount trap
9. Blackbox Exporter false alarms: IPv6 and HTTP version checks
10. Self-hosted GitHub Actions runners: where not to put them
11. Cleaning a hacked WordPress site without deleting the evidence
12. A monthly AWS cost check in 15 minutes

The existing SEO plan in `docs/SEO-PLAN.md` has the keyword map and a 90-day schedule. These topics fit into it.

## GitHub demonstration projects

A clean, public project is the best evidence for skills that your production work cannot show publicly.

- **A small production-style template:** a web app with a Dockerfile, a GitHub Actions pipeline with tests and a Trivy scan, deployment to a VPS with Compose, Nginx and Let's Encrypt, and a rollback script. Fully documented.
- **A Terraform example for a small AWS setup:** a VPC with public and private subnets, one EC2 server, a private database, an S3 gateway endpoint and a budget alert. It ties directly to the cost case study.
- **A monitoring starter:** Prometheus, Alertmanager, Blackbox, Loki and Grafana in one Compose file, with the alert rules described on the site.
- **Fix the existing repositories first:** remove the hardcoded password from `OpenEdX-on-EKS` and correct its RDS versus EC2 description; fix the `pip install` instruction in `terraform-cost-predictor`; add a README to `aws-cost-optimization`. Clients do click through.

## Monthly recurring services

- **Monitoring and care plan:** patching, backup checks, alert handling and a monthly report.
- **Monthly AWS cost check:** a short report on the bill and any new waste. It pairs well with the care plan.
- **Retainer hours:** a fixed number of hours a month for small changes and questions.

Keep the existing honest limits: business hours in UTC+5, no 24/7 promise, terms agreed in writing.

## Things to do outside the website

- Add the new case studies to LinkedIn as posts, one at a time, with the lesson first.
- Use the case study links in Upwork and other proposals, matched to the client's problem.
- Ask past managers or clients for a short testimonial you are allowed to publish with their name or role.
