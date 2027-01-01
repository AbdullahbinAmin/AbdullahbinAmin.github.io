---
order: 7
name: "Cloud and server migration"
title: "Cloud and Server Migration Services"
description: "Move websites, apps, databases and email to AWS or a new VPS with a tested copy, a short switch and a way back. Planned by an engineer who has done it live."
heading: "Move to a better home without losing anything"
summary: "I move websites, apps and databases between hosts or into AWS. The new home is built and tested while the old one keeps running, and there is a way back until you are sure."
short: "Websites, apps and databases moved to AWS or a new server, tested first, with a way back."
includes:
  - "An inventory of everything that has to move"
  - "The new environment built beside the old one"
  - "A test on a temporary address"
  - "A planned DNS switch"
  - "The old server kept until you confirm"
icon: "lu:truck"
problem: "You have outgrown your host, but nobody dares to move. There is email, scheduled jobs and a database that is written to all day."
solution: "A full list of what depends on the old server, a tested copy on the new one, and a short switch with a rollback written down."
steps:
  - name: "List everything"
    text: "Sites, databases, scheduled jobs, DNS, email and who connects to what."
  - name: "Build and copy"
    text: "The new environment is set up and filled while the old one serves."
  - name: "Test"
    text: "You check the new copy on its own address."
  - name: "Switch"
    text: "DNS moves at a quiet time, with the final data sync and the way back ready."
stack: ["AWS", "Docker", "PostgreSQL", "MySQL", "Cloudflare", "Nginx"]
work: ["private-database", "erp-platform", "shared-server"]
useCases:
  - title: "A database that never sleeps"
    situation: "Orders arrive day and night, so there is no quiet hour to copy the data."
    risk: "A careless copy loses whatever is written during the move."
    approach: "Rehearse the copy, measure how long it takes, and plan a short read-only window around that number."
    outcome: "A known, announced window instead of a surprise."
  - title: "Email hides behind the website"
    situation: "The website moves, and the next day no email arrives."
    risk: "DNS records for mail were changed or forgotten along with the rest."
    approach: "List every DNS record first and check who really handles the mail before anything is switched."
    outcome: "The website moves and the mail does not notice."
cta:
  heading: "Planning a move?"
  text: "Tell me where you are and where you want to go. In 15 minutes I can name the parts most likely to cause trouble."
faq:
  - q: "How long will my site be down?"
    a: "For most websites, visitors see no gap, because both servers answer during the switch. If your database is written to all the time, we plan a short window and announce it."
  - q: "Can you move away from AWS too?"
    a: "Yes. If a VPS suits you better and costs less, that is a perfectly good plan."
  - q: "What if something breaks after the switch?"
    a: "The old server stays ready until you confirm that everything works. Going back is a DNS change plus the data written since, which is why the plan covers that data."
---

## What usually goes wrong

It is rarely the copy. It is the thing nobody mentioned: a scheduled job, a second app that reads the same database, a mail record, an address typed into a config file.

So the first step is a list of everything that connects to the old server, taken from its logs and connections and not only from memory.

## A lesson I paid for

I once moved a production database to a private server. The copy was perfect. But the API ran as two copies, and only one of them had been given the new address. When the old server went away, the product was down for about an hour.

Since then, I check every client of the old system for real connections before I switch it off. The [full story](/work/private-database/) is on this site.

## What I have moved

- A production database from a public to a private server
- An ERP to its own address, separate from the marketing website
- Websites from shared hosting to a VPS

## The order I work in

1. Lower the DNS lifetime days in advance, so the switch takes effect quickly.
2. Build and test the new side.
3. Stop writes, do the last sync, switch.
4. Watch errors, logs and mail on both sides.
5. Remove the old server only after you agree, and keep a final backup.
