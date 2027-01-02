---
order: 12
name: Mail log dashboard for four mail servers
category: open-source
kind: Production, internal tool, open source
title: "Postfix Dashboard: Open Source Mail Log Monitoring"
description: Open source Postfix dashboard. Reads mail.log and shows bounces, deferrals, message traces and blacklist status in the browser. Free, with a demo mode.
summary: Shows sent, bounced and deferred email at a glance, instead of searching log files by hand. Runs on four production mail servers.
stack: [Node.js, Express, SQLite, React, PM2, Nginx, Postfix, ISPConfig]
diagram: mail-dashboard
topics: [linux, monitoring]
outcome: Bounces and blocklist problems are visible at a glance.
diagramCaption: The API listens on the local machine only. Nginx adds HTTPS and a login in front of it.
repo: https://github.com/AbdullahbinAmin/mail_server_dashboard
facts:
  - label: Built for
    value: My employer's mail servers, then published as open source
  - label: My role
    value: Designed and wrote it, and run it in production
  - label: Code
    value: Public on GitHub, with a demo mode
services: [linux-vps-nginx, monitoring-care-plan]
cta:
  heading: Running your own mail server?
  text: If you are searching log files to find out why mail bounced, tell me about your setup. In 15 minutes I will tell you what I would watch.
---

## The problem

When email does not arrive, the answer is usually in `/var/log/mail.log`. But one message leaves several lines there, mixed with thousands of others. With four mail servers, simple questions took too long: who is rejecting our mail, which domain causes it, and are we on a blacklist?

For one missing message, a few commands are enough. I wrote them down in [how to read Postfix logs](/blog/postfix-logs-bounced-deferred/). The dashboard is for when those questions come every day.

## What the Postfix dashboard does

A parser follows the mail log and stores one row for each delivery attempt in SQLite. An Express API answers questions from that table, and a React page shows the results for any period from the last hour to everything.

It shows:

- Sent, delivered, bounced and deferred mail, with a breakdown for Gmail, Yahoo and Outlook
- The path of a single message, found by queue ID, sender or recipient
- Whether the server's IP address is on any of 24 DNS blacklists
- SPF, DKIM and DMARC records for each sending domain
- A blocklist manager, so a bad address can be blocked without editing Postfix files

All four servers run the same code from one repository. An update is a `git pull`.

## Keeping it safe

Mail logs contain personal data, so the API listens only on the local machine by default. It refuses to start on a public address unless a login is set. The blocklist accepts only a valid domain or email address, so nobody can slip extra instructions into the Postfix configuration. The dashboard's user is allowed to run two Postfix commands and nothing else.

## Why SQLite?

Each server reads only its own log, with one program writing to the database. A separate database server would be one more thing to patch and back up. SQLite with the right indexes does the job in a single file.

## Try it

The public repository has a demo mode with made-up data, so you can run it without a mail server.
