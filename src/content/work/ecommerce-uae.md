---
order: 2
name: E-commerce platform for a UAE store
category: production
kind: Production, client project
title: "Case Study: E-Commerce Platform on AWS With Blue-Green"
description: Next.js storefront and Node.js backend on AWS EC2 with Docker Compose, blue-green releases, Cloudflare, Redis, S3 images and daily PostgreSQL backups.
summary: A live online store in the UAE. I put its storefront and backend in Docker on AWS, automated blue-green releases so the shop can stay open during them, and set up caching, backups and monitoring.
facts:
  - label: Client
    value: An online store based in the UAE. The name is left out.
  - label: My role
    value: Delivered end to end, from the server design to deployment, CI/CD, monitoring and backups
  - label: Environment
    value: AWS EC2, Docker Compose, Cloudflare
  - label: Status
    value: Live and taking orders
stack: [Amazon EC2, Amazon S3, IAM, GitHub Actions, Docker Compose, Nginx, Cloudflare, Next.js, Node.js, PostgreSQL, Redis, Prometheus, Grafana]
architecture: ecommerce-uae
featured: true
topics: [aws, delivery, containers, data, monitoring]
outcome: Live and taking orders, with releases that do not need the shop to close.
diagramCaption: Simplified and anonymised. The client's name and addresses are left out.
resultsAs: choices
results:
  - area: Releases
    before: Replace the running version in place, and close the shop for the length of the restart.
    after: The new version starts beside the old one, and Nginx moves traffic across when it is ready.
  - area: Pipeline credentials
    before: A permanent AWS key in the pipeline.
    after: Access comes through OIDC and an IAM role, and expires by itself.
  - area: Product images
    before: Files on the server's own disk, which ties the shop to that server.
    after: Images are uploaded to and served from Amazon S3.
services: [ci-cd-docker, docker-containerization, monitoring-care-plan]
cta:
  heading: Running an online store?
  text: A store loses orders when it is slow or down. In 15 minutes I can tell you which single failure would hurt you most, and how to remove it.
---

## Business requirements

A store loses orders whenever it is down or slow. This one needed:

- releases that do not interrupt someone in the middle of a checkout
- product pages that stay quick when many people browse at once
- order data that survives the loss of a server
- a warning when something is wrong, before customers write in

## What I built

**Containers.** The Next.js storefront and the Node.js backend each run in Docker, described in Docker Compose. PostgreSQL stores products and orders. Redis caches frequent reads.

**Cloudflare and Nginx.** Cloudflare sits in front of the store. Behind it, Nginx handles HTTPS and sends each request to the right container.

**Product images in S3.** The backend uploads images to Amazon S3 and reads them from there.

## How a release works

1. GitHub Actions builds the new version and gets temporary AWS access through OIDC.
2. Docker Compose starts it as a second copy next to the live one.
3. Nginx switches traffic to the new copy.
4. The old copy stays available, so going back is another switch, not another build.

**Why blue-green and not a plain restart?** A restart is simpler and fine for many sites. Here, even a short gap can fall in the middle of a payment, so running two copies for a few minutes is worth it.

## Backups and monitoring

PostgreSQL is backed up automatically every day. An S3 lifecycle rule keeps seven days of copies.

Prometheus collects server and container metrics, and Grafana shows them. They run on their own server, because monitoring that shares a machine with the store goes down with it.

## Outcome

The store is live and taking orders. I have no sales or uptime figures that I am free to publish, so there are none here.

## Worth knowing

**Two copies need two of everything they touch.** Both have to work with the same database at once, so a schema change must suit the old and the new version until the old one is gone.

**Keep state out of containers.** With images in S3 and data in PostgreSQL, a container can be thrown away at any time. That is what makes the switch safe.
