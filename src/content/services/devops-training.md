---
order: 13
name: DevOps training for teams
title: Hands-On DevOps Training and Workshops for Teams
description: Practical DevOps workshops on Linux, Docker, CI/CD, AWS and monitoring from a working DevOps engineer who has taught over 200 students.
heading: DevOps training from someone who does the job
summary: I run practical workshops on Linux, Docker, CI/CD, AWS and monitoring. I teach DevOps part-time at NexSkill, and I taught over 200 students as a Lab Engineer at Riphah International University.
short: Practical workshops on Linux, Docker, CI/CD, AWS and monitoring, built around your own stack.
includes:
  - A plan based on what your team already knows
  - Hands-on labs instead of slides alone
  - Examples close to your own stack
  - Notes and lab files to keep
icon: "lu:graduation-cap"
problem: "One person knows how deployments work. Everyone else waits, or is afraid to touch it."
solution: "Workshops built around your own stack, where people fix real faults instead of watching slides."
steps:
  - name: "Find the level"
    text: "A short call or test shows what the team already knows."
  - name: "Plan"
    text: "Topics, dates and labs agreed in writing."
  - name: "Practise"
    text: "Every topic ends with something broken on purpose."
  - name: "Keep"
    text: "Notes and lab files stay with your team."
stack: ["Linux", "Docker", "Kubernetes", "GitHub Actions", "Jenkins", "Terraform", "AWS"]
work: [openedx-eks]
useCases:
  - title: Developers who wait for one person to deploy
    situation: The team writes good code but has never touched the servers, so every release goes through the one person who has.
    risk: That person becomes a bottleneck, and when they leave, so does the knowledge.
    approach: Short sessions on Linux, Docker and the team's own pipeline, ending with each developer doing a real deploy and a rollback in a practice environment.
    outcome: More than one person who can release, and a team that understands what the pipeline does.
  - title: IT support moving into cloud work
    situation: Staff who know Windows and networks are asked to look after Linux servers and AWS.
    risk: Learning on production is expensive, both in outages and in surprise bills.
    approach: Hands-on labs on Linux, AWS basics and monitoring, with faults broken on purpose so they practise finding causes, not just following steps.
    outcome: Staff who can look after the basics safely, and know when to ask for help.
cta:
  heading: Want your team to run its own deployments?
  text: Tell me what your team knows and what it needs to do. In 15 minutes we can sketch a plan for the workshop.
faq:
  - q: Do you teach online?
    a: Yes, live online sessions work well for most topics. Sessions in Lahore can also be arranged.
  - q: How long is a workshop?
    a: It depends on the topics and on what your team knows already. We agree the plan, dates and price in writing first.
  - q: Do participants need experience?
    a: Basic command line comfort helps. If your team is new to Linux, we start there.
---

## Who it is for

- Developers who depend on one person for every deployment
- IT support staff moving into cloud work
- Teams taking over a setup that somebody else built

## Topics

**Linux and Bash.** Files, permissions, processes, services, logs and simple scripts.

**Docker.** Writing a good Dockerfile, Compose, networks, volumes and finding out why a container will not start.

**CI/CD.** A working pipeline in GitHub Actions or Jenkins, from push to deployment and rollback.

**AWS basics.** EC2, VPC, S3 and IAM, and how to avoid an unpleasant bill.

**Monitoring.** Prometheus, Grafana and alerts worth waking up for.

**Kubernetes.** Pods, services, storage and ingress, for teams that are already comfortable with Docker.

## How I teach

Each topic starts with a problem, then a working example, then a lab where something is broken on purpose. People remember the fault they fixed far longer than the slide they saw.

Some of my free learning material is public on [GitHub](https://github.com/AbdullahbinAmin/kubernetes-in-one-shot), including a beginner's guide to Kubernetes.
