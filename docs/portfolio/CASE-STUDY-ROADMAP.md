# Case study roadmap

Internal file. Not part of the website build. The repository is public, so nothing confidential goes here.

Status labels: **live** (on the site), **ready on branch** (written, waiting for your approval), **needs input** (questions in `PORTFOLIO-QUESTIONS.md`), **idea** (not started).

Category labels follow the site: production work, open-source tool, technical assessment, training lab.

## On the site or ready

| Case study | Category | Status | Target client | Business problem | Stack | Evidence still wanted |
|---|---|---|---|---|---|---|
| Production AWS for a US-based software company | Production | Live, rewritten on branch | Startups and SaaS teams without DevOps staff | Keeping several products running with one engineer | EC2, VPC, Docker, Nginx, Prometheus, Loki, Grafana | Grafana screenshot, alert email, CodePipeline confirmation |
| Cutting AWS waste without touching production | Production | Ready on branch | Small companies with a growing AWS bill | A sudden jump in the bill | Cost Explorer, EC2, VPC endpoints, CloudWatch | Bill after the clean-up, permission to show figures |
| Keeping deployments automatic when CI minutes ran out | Production | Ready on branch | Small teams on GitHub | Builds stopped, 502 after every deploy | GitHub Actions, self-hosted runners, Docker Compose, Nginx | Screenshot of a green deploy run |
| Moving a production database off the public internet | Production | Ready on branch, needs permission | Anyone with a database on a public IP | Exposure risk, and a safe migration | EC2, AMI, PostgreSQL, Docker, Nginx | Permission to publish the outage |
| Securing a shared server that hosts about 70 websites | Production | Ready on branch, needs permission | Agencies and businesses with many WordPress sites | Hacked sites, floods, everything running as root | AlmaLinux, CyberPanel, OpenLiteSpeed, firewalld, fail2ban, PM2 | Permission; status of the open items |
| Getting company email delivered again | Production | Ready on branch | Businesses running their own mail | Mail deferred, bounced or rejected | Postfix, Dovecot, DNS, SPF, DKIM, DMARC | Confirmation of the open items |
| Production deployment for a UAE e-commerce store | Production | Live, needs input | Online stores | Releases and uptime for a store | AWS, Docker, Nginx, Cloudflare | Almost everything: see questions |
| Mail log dashboard | Open-source tool | Live | Companies running Postfix | Finding why mail bounced | Node.js, SQLite, React, Nginx | Confirm the number of servers |
| Open edX on AWS EKS | Technical assessment | Live | Teams considering Kubernetes | Deploying a large app on EKS | EKS, Tutor, RDS, IRSA, HPA | Fix the hardcoded password in the repo first |

## Recommended next case studies

In priority order. Priority is based on client demand and how much evidence exists already.

| Idea | Category | Priority | Target client | What it would show | What is needed |
|---|---|---|---|---|---|
| Central monitoring for a mixed fleet (AWS and VPS) | Production | High | SaaS and agencies | A focused write-up on alert design, VPC peering and false alarms. Partly covered in the production AWS case study | Grafana screenshot, permission |
| Website migration between hosts (20+ sites) | Production | High | Agencies, small businesses | A migration checklist, DNS cut-over, email | Answers in the questions file; the direction of the move is unclear |
| Domain and VPS expiry alerts with Google Apps Script | Production | Medium | Agencies with many domains | Cheap automation that prevents outages | Script or screenshot, how it works |
| Zero-downtime deploy scripts for PM2 apps | Production | Medium | Node.js teams on a VPS | What changed in the six scripts and why | The before and after of one script, with secrets removed |
| Containerising a Flask app with pytest and Trivy in CI | Personal project | Medium | Developers and startups | A complete, public, inspectable pipeline | Point to the repository, or I can build a clean demo |
| Terraform for a small AWS environment | Demo or lab | Medium | Startups | Infrastructure as code | A clean public repo. The current Terraform repos are labs |
| Self-healing CI/CD with n8n | Personal project | Low | Automation-minded teams | Novel, but niche | Repository review |
| Azure DevOps deployment | Needs input | Low | Microsoft-based teams | Breadth | Details in the questions file |

## Rules for every new case study

- Only facts you can explain in an interview. Mark reasoning as reasoning.
- No client or employer names, domains, IPs or hostnames without written permission.
- No invented numbers. If there is no measurement, describe what changed and leave the saving unclaimed.
- Label it correctly: production, open-source, assessment or lab.
- Include what went wrong. It is the most convincing part.
