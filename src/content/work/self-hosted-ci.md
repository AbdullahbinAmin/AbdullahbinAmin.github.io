---
order: 9
name: Keeping deployments automatic when CI minutes ran out
category: production
kind: Production, full-time role
title: "Case Study: Self-Hosted GitHub Actions Runners for Deploys"
description: GitHub Actions free minutes ran out for two products. How I moved builds to self-hosted runners, what failed first, and a 502 that only appeared after deploys.
summary: The free GitHub Actions minutes ran out and builds stopped. I moved deployments to self-hosted runners. The first attempt took down the bastion host, and a later one taught me why Nginx returned 502 after every release.
facts:
  - label: Company
    value: US-based software company with several web products
  - label: My role
    value: The only DevOps engineer. I set up the runners and workflows and fixed what broke.
  - label: Environment
    value: GitHub Actions, self-hosted runners on AWS EC2 and a VPS, Docker Compose, Nginx
  - label: When
    value: October to December 2026
stack: [GitHub Actions, Self-hosted runners, Docker, Docker Compose, Amazon ECR, Nginx, Bash]
diagram: self-hosted-ci
topics: [delivery, containers]
outcome: Deployments run on our own servers, with no minute limit.
diagramCaption: The final flow for a testing environment. A push to main runs on a runner that lives on the server it deploys to. The bastion was the first attempt, and it failed.
results:
  - area: Build minutes
    before: Builds stopped when the plan's free GitHub Actions minutes ran out.
    after: Builds run on the company's own servers, so there is no minute limit.
  - area: Testing environment
    before: Updated by hand.
    after: A push to main deploys it automatically. The first runs after setup were green.
  - area: 502 after releases
    before: Nginx returned 502 after the app containers were recreated.
    after: The workflow restarts the gateway Nginx as part of the deploy.
services: [ci-cd-docker, linux-vps-nginx]
cta:
  heading: Still deploying by hand?
  text: Tell me how a release works today. In 15 minutes I will tell you what I would automate first and what it would take.
---

## The problem

The company's products are built and deployed with GitHub Actions. In late October the free build minutes ran out for two of them, and their builds stopped. Instead of buying more minutes straight away, I tried running the builds on servers the company already had.

## First attempt: a runner on the bastion host

The bastion is the small server administrators use to reach the private network. It was already inside the network and could reach every server, so it looked like a natural place for a runner.

It was not. A Docker build needs far more memory than a micro instance has. The build ran the bastion out of memory and it stopped responding, which meant I had also lost my own way in to the private servers.

I removed the runner and, for that product, switched to a manual fallback: build the images on a workstation, push them to Amazon ECR, then run a deploy script on the bastion that pulls the new images onto the servers.

**The lesson:** never run heavy jobs on the machine you depend on for access. A small bastion should do one job.

## What worked: a runner on the target server

For other products I installed the runner on the server the code deploys to, or on a server with enough memory for builds. The workflow is simple:

1. A developer pushes to the main branch.
2. GitHub Actions hands the job to the runner on that server.
3. The runner pulls the code and rebuilds the containers with Docker Compose.

For a new testing environment, every push to main now deploys automatically, and the first runs after setup were green.

## The 502 that only appeared after deploys

One product returned 502 Bad Gateway after its containers were recreated by a deployment.

The cause: the gateway Nginx ran in its own container and found the app containers by name. Nginx looks up those names when it starts and keeps the addresses. When a deploy recreated the app containers, they came back with new internal addresses, and Nginx kept sending traffic to the old ones.

The fix was to restart the gateway as the last step of the workflow, after the new containers are up.

<details>
<summary>Technical detail: the other way to fix it</summary>

Restarting the gateway is simple and reliable for a small app. The alternative is to make Nginx look names up again while it runs, using Docker's internal DNS and a variable in `proxy_pass`:

```
resolver 127.0.0.11 valid=10s;
set $app http://app:8000;
location / {
    proxy_pass $app;
}
```

That avoids the restart, but it changes how every location block is written. For this product the restart in the workflow was the smaller change.

</details>

## Security: what a self-hosted runner can do

A self-hosted runner runs whatever the workflow tells it to, on a real server. That is fine for private repositories where only the team can push, and dangerous for public ones, where a pull request from a stranger could run code on your machine.

So use self-hosted runners for private repositories only. Also remember that a runner user who can run Docker is, in practice, root on that server. That was true for these runners too. The next step is to give each runner only the commands its deploy needs.

## What I learned

**Free minutes are a budget like any other.** Watching usage and planning before it runs out is cheaper than finding out when builds stop.

**Put the runner where the work is.** Building on the target server avoids copying images around, and keeps the bastion free for what it is for.

**Recreating containers changes their addresses.** Anything that caches those addresses, such as a proxy, has to be told.
