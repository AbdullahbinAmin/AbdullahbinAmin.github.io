---
order: 12
name: "Production troubleshooting"
title: "Production Troubleshooting for Servers and Apps"
description: "Help with 502 errors, failed deployments, slow servers, full disks and DNS or SSL faults. A calm, step-by-step search for the cause, then a fix that lasts."
heading: "Something is broken. Let’s find out why."
summary: "I trace production problems from the symptom to the cause: failed releases, 502 errors, slow servers, full disks, DNS and certificates. First it works again, then we make sure it stays that way."
short: "From symptom to cause: 502s, failed releases, slow servers, full disks, DNS and SSL."
includes:
  - "First, getting the service back"
  - "A search for the real cause"
  - "A fix with a way back"
  - "A short report of what happened"
  - "A check or alert so it is caught next time"
icon: "lu:search-check"
problem: "The site is down or slow, several people are changing things at once, and nobody is sure what helped."
solution: "One path followed step by step, from the visitor to the database, with each step proved before moving on."
steps:
  - name: "Restore"
    text: "If a safe way back exists, take it first and investigate after."
  - name: "Follow the request"
    text: "DNS, proxy, app, database, in that order, until one step does not answer."
  - name: "Fix the cause"
    text: "The smallest change that solves it, with a way back."
  - name: "Write it down"
    text: "What happened, why, and the alert that would have caught it."
stack: ["Linux", "Docker", "Nginx", "PostgreSQL", "Prometheus", "AWS"]
work: ["private-database", "self-hosted-ci", "email-delivery", "shared-server"]
useCases:
  - title: "Down since the last release"
    situation: "The new version went out an hour ago and the site returns errors."
    risk: "Every new attempt to fix it live adds another unknown."
    approach: "Go back to the previous version first, then compare the two and reproduce the fault away from customers."
    outcome: "The site is back, and the cause is found without pressure."
  - title: "The server is slow and nobody knows why"
    situation: "Pages take ten seconds. A restart helps for a day."
    risk: "Restarts hide the cause until the day they stop helping."
    approach: "Look at processor, memory, disk and connections at the time it is slow, and find which one runs out first."
    outcome: "A named cause, such as one query, one job or one flood of requests, and a fix for it."
cta:
  heading: "Something broken right now?"
  text: "Send me what you see and what changed last. WhatsApp is the quickest way. I reply during business hours in Pakistan (UTC+5)."
faq:
  - q: "Do you offer emergency support at night?"
    a: "I do not promise it. I work business hours in Pakistan time and often reply sooner. If you need guaranteed night cover, you need a team with shifts."
  - q: "What do you need from me?"
    a: "The error message, when it started, what changed just before, and access to the server or logs. Send credentials through a safe channel, never in the first message."
  - q: "What if you cannot find the cause?"
    a: "Then I tell you what I ruled out and what I would measure to catch it next time. You are not left with a guess dressed up as an answer."
---

## How I look for a fault

**Start with what changed.** Most outages follow a release, a config change, an expired certificate or a full disk.

**Follow one request.** From DNS to the proxy, to the app, to the database. At each step I check that it answers, and I do not guess about the next one until this one is proved.

**Read the actual error.** Bounce messages, Nginx error logs and container logs often name the cause in plain words.

**Change one thing at a time.** Otherwise you end up with a working system and no idea why.

## Faults I have found in production

- **Login failed for everyone.** Nginx was sending traffic to a copy of the API that still pointed at a retired database. [Full story](/work/private-database/)
- **502 after every deployment.** The gateway kept an address of a container that no longer existed. [Full story](/work/self-hosted-ci/)
- **Mail to Gmail stuck in the queue.** The server tried IPv6 first, and those connections timed out. [Full story](/work/email-delivery/)
- **One site slowed down seventy.** A flood of requests against a single site used up the processor. [Full story](/work/shared-server/)

## After the fix

You get a short report in plain words: what happened, what it affected, why, what I changed, and what would catch it earlier next time. No blame, just the facts.
