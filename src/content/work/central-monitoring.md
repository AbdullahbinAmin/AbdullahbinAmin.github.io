---
order: 5
name: Central monitoring and logging
category: production
kind: Production, full-time role
title: "Case Study: Central Monitoring for 13 Servers, 35 Sites"
description: One Prometheus, Grafana and Loki platform for 13 servers and 35 websites across AWS and VPS hosts, with email alerts, VPC peering and fewer false alarms.
summary: Monitoring was spread over several servers, and nobody could see everything at once. I built one platform that watches 13 servers and 35 websites and sends an email when something fails and when it recovers.
facts:
  - label: Scope
    value: 13 servers and 35 websites, as of November 2026
  - label: My role
    value: Audit, design, build, alert rules and daily use
  - label: Environment
    value: A dedicated EC2 server watching AWS servers in two VPCs and VPS hosts
  - label: When
    value: November 2026
stack: [Prometheus, Alertmanager, Blackbox Exporter, Grafana, Loki, Promtail, node_exporter, Docker Compose, VPC peering]
architecture: central-monitoring
featured: true
topics: [monitoring, aws, linux]
outcome: 13 servers and 35 websites on one screen, with alerts tested end to end.
diagramCaption: Simplified and anonymised. Server names and addresses are left out.
results:
  - area: Visibility
    before: Separate tools on different servers, one of them on the bastion host.
    after: One dashboard for servers, websites, certificates and logs.
  - area: False alarms
    before: Some healthy websites were reported as down.
    after: Two causes found and fixed, so an alert means something.
  - area: Logs
    before: Reading a log meant logging in to the right server first.
    after: Logs from the main application servers can be searched in Grafana.
services: [monitoring-care-plan, aws-infrastructure]
cta:
  heading: Nobody watching your servers?
  text: Tell me what you run. In 15 minutes I will tell you what I would monitor first and which alerts are worth waking up for.
---

## The problem

Monitoring had grown one server at a time. Different machines had different tools, one stack ran on the bastion host, and some servers had nothing. When a site was slow, the first question was which server to log in to.

I started with an audit of what was running where. Then I built one platform and moved everything to it.

## Design

**Its own server.** The platform runs on a separate EC2 instance. If a product server fails, the monitoring is still there to say so.

**Metrics.** Each server runs a small exporter. Prometheus reads every one of them each 15 seconds and keeps 30 days.

**Website checks.** Blackbox Exporter requests all 35 sites from outside, the way a visitor would, and records the status, the speed and the certificate's expiry date.

**Logs.** Promtail ships logs to Loki, which also keeps 30 days. Grafana shows them next to the metrics.

**Network.** Some servers live in another VPC. I connected the two with VPC peering, so metrics travel over private addresses.

## Alerts worth reading

| What | When |
|---|---|
| Server unreachable | After one minute, critical |
| Processor, memory, disk | Warning at 80%, critical at 90% |
| Website down | After one minute |
| Website slow | Over three seconds |
| Certificate | Warning at 30 days left, critical at 14 |

Two rules keep the inbox usable. When a whole server is unreachable, its smaller alerts are held back, so the real cause stands out. And every alert is followed by a recovery email, so nobody has to check whether it is over.

## Challenges and how I solved them

**Timeouts across the peering link.** It needed routes in the public and the private route tables, plus a security group rule on each server. Missing any one of them looks exactly the same.

**Healthy sites reported as down.** Some names resolved to IPv6 first, and the monitoring server only had IPv4. I told the checks to prefer IPv4. A second check compared the protocol with the text "HTTP/2" and failed on servers that answer "HTTP/2.0", so I removed it.

**A config change that did nothing.** Prometheus kept its old settings after a reload. The file was mounted into the container on its own, and replacing it on the host left the container holding the old copy. Restarting the container fixed it.

## Outcome

On 20 November 2026 all 13 servers and all 35 websites were being watched and reported up. A test alert went the whole way to the inbox before anyone relied on it.

## Future improvements

Not in place yet:

- Pin the images to fixed versions instead of `latest`.
- Put Grafana behind HTTPS and keep the other ports private.
- Make each backup job report its last success, so a silent failure raises an alert.
- Add the few servers that are not covered.
