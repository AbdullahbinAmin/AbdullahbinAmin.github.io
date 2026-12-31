---
order: 7
name: Production AWS for a US-based software company
category: production
kind: Production, full-time role
title: "Case Study: Production AWS Setup and Monitoring"
description: How I run production AWS for a US-based software company as its only DevOps engineer, with separate servers, a bastion host, CI/CD, backups and monitoring.
summary: As the only DevOps engineer, I designed, built and look after production, from the network to the alerts. One monitoring server now watches 13 servers and 35 websites.
facts:
  - label: Company
    value: US-based software company with several web products
  - label: My role
    value: The only DevOps engineer, since November 2025
  - label: Environment
    value: AWS EC2 in two VPCs, Docker, Nginx, a shared VPS for smaller sites
  - label: Scale
    value: 13 servers and 35 websites under monitoring, as of November 2026
stack: [EC2, VPC, S3, ECR, CodePipeline, GitHub Actions, Docker, Nginx, Prometheus, Alertmanager, Blackbox Exporter, Loki, Grafana, Python]
diagram: aws-production
topics: [aws, monitoring, containers]
outcome: One engineer can run and watch everything from one place.
diagramCaption: Simplified and anonymised. Real names, addresses and sizes are left out on purpose.
results:
  - area: Monitoring
    before: Separate tools on different servers, including a monitoring stack on the bastion host. No single place to see everything.
    after: One monitoring server watches 13 servers and 35 websites, with logs in one place and email alerts tested end to end.
  - area: Website checks
    before: Some healthy websites were reported as down.
    after: False alarms traced to two causes and fixed, so an alert means something.
  - area: Bastion host
    before: Also ran the old monitoring stack.
    after: No longer runs monitoring. The old stack was switched off once the new one was working.
services: [aws-infrastructure, monitoring-care-plan, aws-cost-optimization]
cta:
  heading: Nobody watching your servers?
  text: Tell me what you run. In 15 minutes I will tell you what I would monitor first and which alerts are worth waking up for.
---

## The problem

The company runs several web products, and I am its only DevOps engineer. Everything has to be simple enough for one person to look after. Problems have to announce themselves, because nobody has time to watch dashboards all day.

## How production is laid out

**Separate servers.** Frontend, backend, database, bastion host and monitoring each have their own EC2 server. A busy frontend cannot starve the database, and each part can be resized or replaced alone.

**One way in.** Administrators connect through the bastion host. The other servers accept SSH only from inside the network.

**Nginx and SSL.** Nginx handles HTTPS with Let's Encrypt certificates that renew themselves.

**CI/CD.** GitHub Actions and AWS CodePipeline handle builds and releases. Docker images are stored in ECR with a tag, so going back means deploying an earlier tag.

**Backups.** Databases are dumped every day and copied to S3.

## Why it is built this way

**EC2 and Docker, not Kubernetes.** Each product has a frontend, a backend and a database. A few servers running Docker do that with far less to look after than a cluster, and one person can understand all of it.

**Databases on EC2, not RDS.** RDS would take over backups and patching, but it costs more. For now the databases run in Docker on their own servers, with daily dumps to S3. That trade-off is worth revisiting as the products grow.

**Monitoring on its own server.** Monitoring that shares a server with the app goes down with it, exactly when you need it.

## Monitoring everything from one place

In November 2026 I built one central monitoring server and moved everything onto it. Prometheus collects the numbers, Blackbox Exporter checks each website from outside, Loki collects logs, and Grafana shows it all on one screen. The servers it watches include the AWS servers and the shared VPS that hosts smaller sites.

Alerts arrive by email for:

- servers that stop responding for a minute
- processor, memory and disk use, with a warning at 80% and a critical alert at 90%
- websites that are down or take longer than three seconds
- SSL certificates with less than 30 days left, and again at 14 days

If a whole server is unreachable, its smaller alerts are held back so the real cause stands out. Critical alerts repeat every two hours until someone deals with them, and a recovery message says when the problem is over. Before relying on it, I sent a test alert all the way through to the inbox.

<details>
<summary>Technical detail: an example alert rule</summary>

An example in the same shape as the rules I use: a disk alert with a warning and a critical level, so 80% is a note and 90% is urgent.

```
- alert: DiskSpaceWarning
  expr: (1 - node_filesystem_avail_bytes{fstype!~"tmpfs|overlay"} / node_filesystem_size_bytes) * 100 > 80
  for: 10m
  labels: { severity: warning }
- alert: DiskSpaceCritical
  expr: (1 - node_filesystem_avail_bytes{fstype!~"tmpfs|overlay"} / node_filesystem_size_bytes) * 100 > 90
  for: 5m
  labels: { severity: critical }
```

</details>

## What went wrong, and what I learned

**Network rules have two sides.** The monitoring server and some of the servers it watches are in different VPCs, connected by peering. It took routes in both the public and the private route tables, plus a security group rule on each server. Missing any one of them looks the same: a timeout.

**Prometheus kept using an old config.** I changed the file and reloaded, but nothing happened. The file was mounted into the container on its own, and replacing it on the host left the container holding the old copy. Restarting the container fixed it.

**Healthy websites were reported as down.** Two causes. Some names resolved to IPv6 addresses first, and the monitoring server only had IPv4, so I told the checks to prefer IPv4. And a check that expected the text "HTTP/2" failed against servers reporting "HTTP/2.0", so I removed that condition.

## What I would improve next

I keep a list, because a setup is never finished:

- Pin the monitoring images to fixed versions instead of `latest`, so an update never arrives by surprise.
- Put Grafana behind HTTPS and keep the other monitoring ports private.
- Wire up the alert for stale backups. The rule exists, but it needs each backup job to report when it last succeeded.
- Add the few servers that are not watched yet.

## Automation outside the servers

I also use Python for daily operations. One script turns attendance machine data into a payroll sheet with lates and absences, with no manual work.
