---
order: 2
name: Running a 9-module ERP that every employee uses
category: production
kind: Production, full-time role
title: "Case Study: Deploying a 9-Module ERP in Docker on AWS"
description: "How I run the company ERP that every employee uses: nine modules in their own containers on AWS, blue/green releases, a private database and monitoring."
summary: The company's ERP is the system every employee works in, from CRM to HR. I containerised its nine modules, put it on its own address with blue/green releases, and keep it running.
facts:
  - label: Company
    value: US-based software company with several web products
  - label: Users
    value: Every employee of the company
  - label: My role
    value: The only DevOps engineer. Containers, deployment, domains and certificates, the database server and monitoring.
  - label: Environment
    value: AWS EC2, Docker, Nginx, PostgreSQL on a private server
  - label: Modules
    value: Nine, each in its own container
stack: [AWS EC2, Docker, Docker Compose, Nginx, PostgreSQL, Node.js, coturn, CodePipeline, GitHub Actions, Certbot, Prometheus, Grafana]
diagram: erp-platform
diagramCaption: Simplified. Staff reach the app through Nginx. Each module runs in its own container, releases arrive through the pipeline, and the database has no public address.
handover:
  - Nine module containers, each with its own configuration, so any one can be rebuilt on its own
  - A release path through the pipeline, with blue and green API copies so a bad release can be switched back
  - Monitoring and email alerts for the app, its API and its certificates
services: [ci-cd-docker, aws-infrastructure, monitoring-care-plan]
cta:
  heading: Is your team's main system one server away from stopping work?
  text: Tell me how it runs today. In 15 minutes I will tell you what I would split, what I would monitor and what I would fix first.
---

## The problem

The ERP is where the whole company works: customers, sales, staff records and the daily operations of the business all live in it. When it is slow or down, nobody can do their job. It had grown into a system with nine modules, and it had to be released often without stopping everyone's work.

## What I built

**Nine modules, nine containers.** Each module runs in its own Docker container with its own configuration. A change to one module is built and released on its own, and a crash in one does not take the others down. Each can be restarted, scaled or rolled back separately.

**Frontend and backend on separate servers.** The web app and the API run on their own EC2 servers behind Nginx, which handles HTTPS and sends each request to the right container. The API sits on its own address, so it can be secured and monitored separately.

**Blue and green releases.** The API runs as two copies. A new release goes to one copy while the other keeps serving, and Nginx switches over only when the new one is ready. If a release is bad, switching back is a one-line change in Nginx and a reload.

**Releases through the pipeline.** Code goes through CodePipeline and GitHub Actions into Docker images, the same way every time. No one copies files to a server by hand.

**A database with no public address.** PostgreSQL runs on its own server that is reachable only from inside the network. The move to a private address has [its own case study](/work/private-database/), including the outage it caused and what I changed afterwards.

**Real-time features behind office networks.** A TURN server (coturn) runs alongside the API, so live connections between users still work when they sit behind strict office firewalls.

**Monitoring.** The app, the API and their certificates are checked from outside by the central monitoring server, with email alerts when something is wrong.

## Giving the app its own address

The ERP used to share the company's main domain with the marketing website. That tied two very different things together: a public website that changes often, and an internal system that must not break.

I moved the ERP to its own subdomain and put the marketing site on separate hosting:

1. Added the DNS record for the new address and pointed it at the frontend server.
2. Extended the Nginx configuration and the HTTPS certificate to cover the new name, after taking a backup.
3. Updated the API's allowed origins so the browser would accept requests from the new address, and released that change through the pipeline.
4. Checked the new address end to end, then told staff to use it.

The marketing site can now be redesigned or moved without any risk to the system people work in all day.

## Why each module gets its own container

One container for the whole ERP would be simpler to start with. But then every small change means rebuilding and restarting everything, and one module's memory leak or crash takes the whole company offline.

Separate containers cost a little more planning, mainly in configuration and networking. In return, releases are smaller, faults stay contained, and the module people depend on most can be given more resources without touching the rest.

## What I would improve next

- Encrypt the connection between the API and the database. It runs inside the private network today, but encryption would protect it even if something inside the network were compromised.
- Add a health check to every module container, so a module that is running but not responding gets restarted automatically.
- Alert on certificate expiry for every ERP address with plenty of warning, not just the main one.

## Results

Every employee works in the ERP every day. Each of its nine modules can be released and recovered on its own, releases go through a pipeline with a quick way back, and the database is no longer reachable from the internet.
