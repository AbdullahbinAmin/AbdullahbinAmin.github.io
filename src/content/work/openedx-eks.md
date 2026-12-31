---
order: 13
name: Open edX on AWS EKS
category: assessment
kind: Technical assessment
title: "Case Study: Deploying Open edX on AWS EKS with Tutor"
description: Open edX on Amazon EKS with Tutor, RDS MySQL 8, IRSA and autoscaling, and how I solved storage, MySQL login and ingress 502 problems on the way.
summary: A learning platform on Kubernetes with private subnets, an external database and autoscaling. Built for a hiring assessment, then torn down.
stack: [EKS, Kubernetes, Tutor, RDS, IRSA, EBS CSI, HPA]
diagram: openedx-eks
topics: [aws, containers]
outcome: Open edX running on EKS with autoscaling, then torn down.
diagramCaption: The final working route. Traffic went to Caddy directly after the Nginx ingress returned 502 errors.
repo: https://github.com/AbdullahbinAmin/OpenEdX-on-EKS
facts:
  - label: Purpose
    value: A hiring assessment, not client work
  - label: Environment
    value: Amazon EKS with two worker nodes in private subnets, RDS MySQL 8
  - label: Status
    value: Torn down after the assessment
services: [aws-infrastructure, devops-training]
cta:
  heading: Thinking about Kubernetes?
  text: It is often more than a small team needs. In 15 minutes I can tell you whether your app would benefit, or whether a few Docker servers would do.
---

## The task

Deploy Open edX, a large open source learning platform, on Amazon EKS. The database had to run outside the cluster, and the platform had to scale by itself. This was a technical assessment, not a client project, and it was torn down afterwards.

## What I built

- A VPC with public and private subnets. The two worker nodes sat in the private ones.
- Open edX installed with Tutor, its official deployment tool.
- MySQL 8.0 on RDS, outside the cluster.
- Storage volumes created by the EBS CSI driver. It got its AWS permissions through IRSA, so no access keys were stored in the cluster.
- A horizontal pod autoscaler that runs between one and three copies of the LMS, based on processor use.

## What went wrong, and how I fixed it

**Pods waited forever for storage.** The cluster had no default StorageClass, so nothing created the volumes. I added a `gp3` class and made it the default.

**MySQL refused the login.** MySQL 8 uses a different login method from the older version that some clients expect. I changed the configuration to support MySQL 8.0 authentication.

**The ingress returned 502.** Nginx Ingress could not route to Caddy, the web server that Tutor installs. I sent traffic to Caddy directly.

The first article on my blog explains [how to find each of these faults](/blog/open-edx-eks-troubleshooting/).

## What I would do differently

The assessment ran over plain HTTP. Because of that, the browser blocked some of Studio's requests, and I had to check that part through the admin panel. In production I would set up TLS first, so login cookies and cross-site requests work from the beginning. I would also keep passwords in a secrets manager instead of configuration files.
