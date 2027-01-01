---
order: 8
name: Moving a production database off the public internet
category: production
kind: Production, full-time role
title: "Case Study: Moving a Production Database to a Private Network"
description: How I moved a live PostgreSQL server to a private-only address on AWS, the one-hour outage it caused, the real root cause and what I now do differently.
summary: The database of a live product had a public IP address. I moved it to a private-only server. The move caused a one-hour outage, and the cause is the most useful part of this story.
facts:
  - label: Company
    value: US-based software company. The product is a web app the company's staff use every day.
  - label: My role
    value: The only DevOps engineer. I planned and made the change, and fixed the outage.
  - label: Environment
    value: AWS EC2, PostgreSQL in Docker, Nginx, blue and green copies of the API
  - label: When
    value: November 2026
stack: [AWS EC2, AMI, Security groups, PostgreSQL, Docker Compose, Nginx]
diagram: private-database
topics: [aws, data, security]
outcome: The database is no longer reachable from the internet.
diagramCaption: What the outage looked like. Nginx was sending traffic to the green copy of the API, which still pointed at the old database after it had been switched off.
results:
  - area: Database exposure
    before: The database server had a public IP address. Only firewall rules stood between it and the internet.
    after: The database server has a private address only. The app servers reach it inside the VPC.
  - area: How the API finds the database
    before: Through the public address of the old server.
    after: Through the new private address, on both the blue and the green copy.
services: [aws-infrastructure, ci-cd-docker]
cta:
  heading: Is your database reachable from the internet?
  text: It is one of the first things I check. In 15 minutes I can tell you how exposed it is and how I would move it without guessing.
---

## The problem

A product's PostgreSQL database ran on its own EC2 server, which had a public IP address. Firewall rules limited who could connect, but a database on a public address is one mistaken rule away from being open to the internet. The goal was simple: give the database a private address only.

## How I planned it

I chose to copy the server instead of rebuilding it:

1. Create a machine image (AMI) of the database server, so the copy is exact: same PostgreSQL version, same data directory, same settings.
2. Launch the copy without a public IP address, in a subnet the app servers can reach.
3. Point the API at the new private address.
4. Check that logins and data work, then switch off the old server.

**Why not move to RDS at the same time?** RDS would take over backups and patching, but it costs more and changes how the app connects. Doing both at once would mix two risks. The aim of this change was only to remove the public address.

## What went wrong

After the old server was terminated, the product stopped working. Users could not log in for about an hour.

The API runs as two copies, blue and green, so a release can go to one copy while the other keeps serving. Nginx decides which copy gets the traffic. The blue copy had the new address. But Nginx was sending traffic to the **green** copy, and green had never been recreated with the new settings. It was still trying to reach the old database, which no longer existed.

There was a second detail. The Compose file reads its settings from `.env.production`, not `.env`. A change to the wrong file, or a plain `docker compose restart`, leaves a running container with its old settings. A container only picks up new environment values when it is recreated.

## How I found it and fixed it

The new database was healthy, so I followed the request path from Nginx inwards. The Nginx upstream pointed at the green copy, and the green copy still held the old database address.

1. I pointed Nginx at the blue copy, which had the correct address. Logins worked again straight away.
2. I recreated the green copy so it read the current settings.
3. I confirmed that logins worked again through the live site.

<details>
<summary>Technical detail: the commands that matter</summary>

To see what a running container actually has, rather than what the file says:

```
docker inspect <container> --format '{{range .Config.Env}}{{println .}}{{end}}' | grep -i db
```

To apply changed settings, recreate the container. A restart keeps the old ones:

```
docker compose up -d --force-recreate <service>
```

And to see where Nginx is sending traffic:

```
grep -R "upstream\|proxy_pass" /etc/nginx/
```

</details>

## What I do differently now

**List every consumer before changing an address.** Not just "the API", but every copy of it, every worker, every scheduled job and every place a backup script connects from. The blue and green setup meant there were two consumers, and I had only checked one.

**Keep the old server until all traffic is proven.** I terminated the old database too early. Stopping it first, while keeping it ready to start again, would have turned an hour of outage into a quick switch back. The machine image I took is now kept as the way back.

**Test through the front door.** Checking a connection from the server told me the new database worked. Only a real login through the public site would have shown that users were still being sent to the wrong copy.

## Results

The database is no longer reachable from the internet, and both copies of the API use the private address. The outage was real, and I have described it here because the lessons are worth more to a client than a story where nothing went wrong.
