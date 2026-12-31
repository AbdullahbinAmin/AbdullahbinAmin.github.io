---
order: 4
name: AI construction estimation platform
category: testing
kind: Testing environment, full-time role
title: "Case Study: Testing Setup for an AI Estimation Platform"
description: From code on one computer to a private repository, a Docker testing server with HTTPS and automatic deployment on every push, for an AI estimation product.
summary: A product that uses AI to help with construction takeoffs and estimates existed only as code on one computer. I gave it a repository, a server, HTTPS and a deployment that runs on every push.
facts:
  - label: Product
    value: AI-assisted quantity takeoff and estimating for construction. The name is left out.
  - label: My role
    value: Repository, server, containers, HTTPS and the deployment pipeline. I did not write the application or its AI.
  - label: Environment
    value: One EC2 server for testing and demos. This is not a production system.
  - label: When
    value: December 2026
stack: [Amazon EC2, Docker Compose, Nginx, GitHub Actions, Self-hosted runner, Next.js, FastAPI, PostgreSQL, Redis, Let's Encrypt]
architecture: estimation-platform
featured: true
topics: [delivery, containers, aws]
outcome: A push to main is live in the testing environment in under four minutes.
diagramCaption: Simplified and anonymised. The background worker is drawn with a dashed line because it is not switched on here.
results:
  - area: Source code
    before: On one computer.
    after: In a private repository with history and access control.
  - area: Showing the product
    before: Only on the machine it was written on.
    after: On its own HTTPS address, which stakeholders can open.
  - area: Updating the demo
    before: A manual update on the server.
    after: Automatic on every push to main. The first two runs took about three and a half minutes each.
services: [ci-cd-docker, docker-containerization, linux-vps-nginx]
cta:
  heading: Is your product stuck on one laptop?
  text: Tell me what it is built with. In 15 minutes I can sketch the shortest path to a server your team and customers can open.
---

## The starting point

The application was real: a Next.js frontend, a Python API built with FastAPI, PostgreSQL, Redis and a background worker. But the working copy lived on one computer, outside version control, and its list of Python dependencies was missing. It could not be built anywhere else.

The goal was a testing environment that people could open in a browser and that would keep up with the code by itself.

## What I built

**A private repository.** The code went into the company's GitHub organisation, with an ignore file that keeps settings, databases, uploads and build folders out of Git. I took a full backup of the original folder first.

**One server, several containers.** Frontend, API, PostgreSQL and Redis run in Docker Compose on a single EC2 instance. For a testing environment, separate servers would add cost and answer no question.

**Only Nginx is public.** The app containers listen on the local machine only. Nginx handles HTTPS with a Let's Encrypt certificate and passes requests on.

**Deployment on every push.** A GitHub Actions workflow runs on a self-hosted runner on that same server. It updates the code, keeps the environment file and uploaded files in place, and rebuilds the frontend and the API.

## Challenges

**It did not build.** With no dependency file, I rebuilt the list from the imports in the code. The first image also failed because the code used newer Python syntax than the version in the Dockerfile, so I moved it from Python 3.11 to 3.12.

**The worker could not start.** It imports a module that was not in the repository. I left it out of the running setup and reported it, so the rest of the product could be tested. It stays off until the missing code arrives.

**A web server that ignored its new config.** Nginx reported a successful reload but kept the old behaviour. A full restart applied it.

## Why a runner on the server

The runner starts the connection to GitHub, so the server needs no open SSH port for deployments. The trade-off is real: whoever can push to this repository can run code on this server. That is acceptable for an isolated testing machine with a private repository. For production I would keep builds and servers apart.

## What it needs before production

This is a testing environment, and I would not run customers on it as it is:

- database migrations, so the schema can change safely
- the background worker, with monitoring
- automatic backups
- separate build and runtime machines, with images from a registry
