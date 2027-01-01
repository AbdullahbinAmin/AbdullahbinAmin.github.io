---
order: 5
name: "Kubernetes deployment"
title: "Kubernetes Deployment and Amazon EKS Setup"
description: "Kubernetes set up with private worker nodes, health checks, autoscaling and storage. Includes an honest answer on whether your app needs a cluster at all."
heading: "Kubernetes, if you actually need it"
summary: "I set up Kubernetes for apps that have outgrown a few servers, and I tell you plainly when a cluster would cost more than it gives."
short: "Private worker nodes, health checks, autoscaling and storage, or an honest “not yet”."
includes:
  - "An honest check whether you need a cluster"
  - "Cluster and network on Amazon EKS"
  - "Deployments with health checks and limits"
  - "Storage, ingress and autoscaling"
  - "Notes and training for your team"
icon: "lu:ship-wheel"
problem: "You run many services, some need to scale on their own, and doing it by hand on separate servers no longer works."
solution: "A cluster that places your containers, restarts the ones that fail and adds copies when traffic grows."
steps:
  - name: "Decide"
    text: "We compare a cluster with a few Docker servers for your case, including the running cost."
  - name: "Build the base"
    text: "Network, private worker nodes, access and storage."
  - name: "Move the app"
    text: "One service at a time, with health checks and resource limits."
  - name: "Break it"
    text: "Remove a node, fail a pod, fill a volume, and check that it recovers."
stack: ["Kubernetes", "Amazon EKS", "Helm", "Argo CD", "Prometheus"]
experience: "My Kubernetes experience comes from a technical assessment, teaching and labs, not from a production cluster. I say so because you should know before you hire me for it."
work: ["openedx-eks"]
useCases:
  - title: "A few services became twenty"
    situation: "Each service has its own server or port, and nobody has the full picture."
    risk: "Every release touches shared machines, and one busy service slows the others."
    approach: "Group the services, set resource limits, and move them into a cluster one at a time."
    outcome: "Services that scale and release on their own, described in Git."
  - title: "The cluster exists but nobody trusts it"
    situation: "Someone set up Kubernetes and left. Pods restart and nobody knows why."
    risk: "The team avoids changes, so old versions stay in place."
    approach: "Read the events and logs, fix probes, limits and storage first, then write down how it works."
    outcome: "A cluster your team can explain and change."
cta:
  heading: "Thinking about Kubernetes?"
  text: "It is often more than a small team needs. In 15 minutes I can tell you whether your app would benefit, or whether a few Docker servers would do."
faq:
  - q: "Have you run Kubernetes in production?"
    a: "Not for a paying client. I deployed Open edX on Amazon EKS for a technical assessment, I teach Kubernetes, and my public guide to it is on GitHub. My production systems run on Docker Compose, because that fits their size."
  - q: "When does a small team need it?"
    a: "When you run many services, need to scale parts separately, or already have people who know it. If you have one app and a database, you probably do not."
  - q: "EKS or our own cluster?"
    a: "EKS, in most cases. AWS runs the control plane, which is the hardest part to look after."
---

## Do you need it?

Kubernetes solves real problems: many services, uneven load, frequent releases by several teams. It also adds a system that somebody has to understand and update.

I start with that question. If a few Docker servers would do the job for less money and less worry, I will say so.

## What I set up

**Private worker nodes.** Only the load balancer is public.

**Health checks.** A readiness check decides when a pod gets traffic. A liveness check decides when it is restarted. Mixing them up is a common cause of restart loops.

**Requests and limits.** Each service states what it needs, so one hungry pod cannot starve its neighbours.

**Permissions without keys.** Pods get AWS access through IAM roles, so no access key sits in the cluster.

**Autoscaling.** More copies when the load goes up, fewer when it drops.

## What I learned from Open edX on EKS

I deployed a large learning platform on EKS. Three faults took most of the time: pods waiting for storage because the cluster had no default StorageClass, MySQL refusing the login, and an ingress that returned 502. The [case study](/work/openedx-eks/) and the [article](/blog/open-edx-eks-troubleshooting/) explain how I found each one.
