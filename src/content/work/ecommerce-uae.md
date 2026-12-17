---
order: 2
name: Production deployment for a UAE e-commerce store
kind: Production, client project
title: "Case Study: Docker Deployment for a UAE Online Store"
description: A live UAE e-commerce store on AWS. Each component runs in Docker on its own server, with Nginx, Cloudflare, CI/CD, backups and separate monitoring.
summary: Live and selling. Each component runs in Docker on its own server, with Cloudflare in front and monitoring on the side.
stack: [AWS, Docker, Nginx, Cloudflare, CI/CD, Prometheus, Grafana]
diagram: ecommerce-uae
diagramCaption: Simplified and anonymised. The client's name and addresses are left out.
services: [ci-cd-docker, linux-vps-nginx]
---

## The problem

An online store loses orders whenever it is down or slow. This one needed a production setup where a fault in one part would not stop the others, and where releases did not depend on somebody copying files to a server.

## What I built

**One job per server.** Each component runs in Docker on its own server. If one needs more power, only that one is resized.

**Cloudflare and Nginx.** Cloudflare sits in front of the store. Behind it, Nginx handles HTTPS with certificates that renew automatically, and passes requests to the right component.

**CI/CD.** New versions are released through a pipeline, the same way every time.

**Monitoring on its own server.** Prometheus and Grafana run separately from the store. If the store's servers have a problem, the monitoring is still there to report it.

**Backups.** The store's data is backed up.

## Why not put it all on one server?

One server would have been cheaper and is often the right choice for a small site. For a store taking orders, separate servers were worth the extra cost. A heavy task in one place does not slow down checkout, and a server can be replaced without rebuilding everything.

## Result

The store is live and taking orders. I have no sales or uptime figures that I am free to publish, so I have not given any here.
