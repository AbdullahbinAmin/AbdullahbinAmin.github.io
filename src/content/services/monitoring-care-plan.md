---
order: 8
name: Monitoring and observability
title: Server Monitoring and Monthly Maintenance Plan
description: Prometheus and Grafana monitoring, useful alerts, patching, backup checks and a monthly report. Server care for small businesses without a DevOps hire.
heading: Hear about server problems before your customers do
summary: I monitor your servers and websites with Prometheus and Grafana, keep them patched, check the backups and send you a short report each month. It is for businesses that need steady care but not a full-time hire.
short: Alerts, patching, backup checks and small fixes, with a monthly report you can actually read.
includes:
  - Prometheus and Grafana monitoring with alerts
  - Website, SSL and server checks
  - Security patching
  - Backup checks
  - Small fixes
  - A monthly report
icon: "lu:activity"
problem: "You hear about problems from customers. Disks fill up, certificates expire and backups stop without anyone noticing."
solution: "Monitoring that checks servers, websites and certificates around the clock, and a monthly plan for the work that keeps them healthy."
steps:
  - name: "Decide what matters"
    text: "Which failures cost you money, and who should hear about them."
  - name: "Collect"
    text: "Metrics, logs and outside checks go to one place."
  - name: "Alert"
    text: "A few alerts with clear limits, tested all the way to the inbox."
  - name: "Care"
    text: "Patching, backup checks and small fixes, with a short monthly report."
stack: ["Prometheus", "Grafana", "Loki", "Alertmanager", "Blackbox Exporter"]
work: [aws-production, shared-server, mail-dashboard]
useCases:
  - title: Customers report the outage first
    situation: You find out the site is down from a customer email, or from a sales call that went wrong.
    risk: Every outage lasts longer than it needs to, and customers lose trust when they notice before you do.
    approach: Check each website from outside every minute, alert on downtime, slow responses and certificates close to expiry, and send the alert to whoever needs to act.
    outcome: You hear about a problem within minutes, usually before anyone else notices.
  - title: The disk filled up, again
    situation: Logs, uploads or old Docker images slowly fill the disk until the database stops writing.
    risk: A full disk can corrupt data and take down everything on the server at once.
    approach: Alert at 80% as a warning and 90% as urgent, find what is growing, and set retention or clean-up so it stops growing.
    outcome: A warning days in advance instead of a crash.
  - title: Backups nobody has checked
    situation: A backup job was set up once. Nobody knows if it still runs, or if the files would restore.
    risk: You find out the backups stopped months ago on the day you need one.
    approach: Check that each backup ran and is the expected size, and restore one on a schedule to prove it works.
    outcome: Backups you can trust, with proof in the monthly report.
  - title: Alerts everyone ignores
    situation: There is monitoring, but it sends so many messages that people have muted it.
    risk: The one alert that matters is lost among the noise.
    approach: Remove alerts nobody acts on, split the rest into warning and critical, hold back follow-on alerts when a whole server is down, and fix the causes of false alarms.
    outcome: Fewer alerts, each one worth reading.
cta:
  heading: Want to know before your customers do?
  text: Tell me what you run. In 15 minutes I will tell you what I would watch first and which alerts are worth having.
faq:
  - q: Do you offer 24/7 cover?
    a: No. I work business hours, Pakistan time (UTC+5). Alerts are sent at any hour, to you as well if you like, but I do not promise a night-time response. If you need that, you need a team with shifts.
  - q: Can I have monitoring without the monthly plan?
    a: Yes. I can set it up as a one-off project and hand it over with notes.
  - q: Can I cancel?
    a: Terms are agreed in writing before we start. The servers, accounts and dashboards stay yours either way.
  - q: Why Prometheus and Grafana, and not a paid service?
    a: They are free, they run in your own account, and they cover servers, websites, databases and logs in one place. A paid service can be the better choice if you would rather not run anything yourself, and I will say so if it fits you better.
---

## When this is worth doing

- Customers tell you the site is down before you notice.
- Disks fill up, certificates expire or backups stop, and you find out weeks later.
- You have a developer, but nobody whose job is the servers.

## What gets watched

- **Websites:** whether they respond, how fast, and how many days the SSL certificate has left
- **Servers:** processor, memory, swap and disk space
- **Databases:** whether they are up and how many connections are open
- **Backups:** whether last night's copy really ran
- **Logs:** collected in one place with Loki, so you can search them without logging in to each server

## Alerts that people don't ignore

Too many alerts are as bad as none. I set a warning level and a critical level, so a disk at 80% is a note and a disk at 90% is urgent. When a whole server is unreachable, you get one message about the server, not ten about everything on it. You also get a message when the problem is over.

Before relying on alerts, I send a test one all the way through to the inbox. Before calling a check reliable, I make sure it does not cry wolf. In my own setup, healthy sites were once reported as down because of IPv6 and a too-strict check, and fixing that mattered as much as the alerts themselves.

## How it is built

Monitoring runs on its own small server, separate from your app, so it still works when your app does not. Prometheus collects the numbers, Blackbox Exporter checks your websites from outside, Loki keeps the logs, Alertmanager sends the alerts and Grafana shows everything on one screen. It all runs in your account, and the dashboards are yours.

## What the month looks like

Patches are applied at an agreed time. Backups are checked. Small problems are fixed as they appear, and anything bigger gets a separate quote first. At the end of the month you get a short report in plain language: what happened, what I changed and what needs your decision.
