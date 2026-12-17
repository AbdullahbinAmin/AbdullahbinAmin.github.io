---
order: 1
name: Production AWS for a US-based software company
kind: Production, full-time role
title: "Case Study: Production AWS Setup and Monitoring"
description: How I built and run production AWS for a US-based software company, with separate servers, a bastion host, CI/CD, central monitoring and S3 backups.
summary: As the only DevOps engineer, I designed, built and maintain production, from the network to the alerts.
stack: [EC2, VPC, S3, ECR, CodePipeline, GitHub Actions, Docker, Nginx, Prometheus, Alertmanager, Loki, Grafana, Python]
diagram: aws-production
diagramCaption: Simplified and anonymised. Real names, addresses and sizes are left out on purpose.
services: [aws-infrastructure, monitoring-care-plan]
---

## The problem

The company runs several web products with one DevOps engineer: me. Every part has to be simple enough for one person to look after, and problems have to announce themselves, because nobody has time to watch dashboards all day.

## What I built

**Separate servers.** Frontend, backend, database, bastion host and monitoring each have their own EC2 server. A busy frontend cannot starve the database, and each part can be resized or replaced alone.

**One way in.** Administrators connect through the bastion host. The other servers accept SSH only from inside the network.

**Nginx and SSL.** Nginx handles HTTPS with Let's Encrypt certificates that renew themselves.

**CI/CD.** GitHub Actions and AWS CodePipeline handle builds and releases. Docker images are stored in ECR with a tag, so going back means deploying an earlier tag.

**Backups.** The database is dumped every day and copied to S3.

## Monitoring everything from one place

One monitoring server now watches more than ten servers and over 30 websites. Prometheus collects the numbers, Blackbox Exporter checks each website from outside, Loki collects logs, and Grafana shows it all on one screen.

Alerts arrive by email for servers that stop responding, high processor, memory or disk use, slow or failing websites, and SSL certificates close to expiry. If a whole server is unreachable, its smaller alerts are held back so the real cause stands out.

## What went wrong, and what I learned

**Network rules have two sides.** The monitoring server and some of the servers it watches are in different networks. Connecting them took routes in both the public and the private route tables, plus a security group rule on each server. Missing any one of them looks the same: a timeout.

**Prometheus kept using an old config.** I changed the file and reloaded, but nothing happened. The file was mounted into the container on its own, and replacing it on the host left the container holding the old copy. Restarting the container fixed it.

**Healthy websites were reported as down.** Some names resolved to IPv6 addresses first, and the monitoring server only had IPv4. Telling the check to prefer IPv4 removed the false alarms.

## Automation outside the servers

I also use Python for daily operations. One script turns attendance machine data into a payroll sheet with lates and absences, with no manual work.
