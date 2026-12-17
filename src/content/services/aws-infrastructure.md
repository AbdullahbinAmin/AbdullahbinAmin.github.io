---
order: 3
name: AWS infrastructure
title: AWS Infrastructure Setup for Startups and Small Teams
description: A simple, secure AWS setup for your app, with separate servers, private databases, S3 backups and monitoring. Built by an engineer running AWS daily.
heading: AWS set up simply, without the parts you don't need
summary: I design and build AWS setups for startups and small businesses, using EC2, VPC, S3, IAM and ECR. The aim is a setup your team can understand and afford.
short: A clear AWS setup with private databases, limited access and backups, sized for a small team.
includes:
  - Network with public and private subnets
  - EC2 servers sized to your real usage
  - A database that is not on the public internet
  - IAM access limited to what each person needs
  - S3 backups and monitoring
work: [aws-production, openedx-eks]
faq:
  - q: Do I need Kubernetes?
    a: Most small apps do not. A few servers running Docker are cheaper and easier to look after. Kubernetes starts to make sense when you run many services or need to scale parts of the app separately.
  - q: Can you lower my AWS bill?
    a: I can look for common waste, such as oversized servers, unused disks and IP addresses, and logs kept forever. I won't promise a percentage before seeing your account.
  - q: Who owns the AWS account?
    a: You do. I work through my own limited user in your account, and you can remove it the day the project ends.
---

## When this is worth doing

- You are launching a product and want the basics right from the start.
- Everything runs on one server, including the database.
- Everyone on the team shares the same AWS login.
- The bill keeps growing and nobody can explain why.

## What a sensible small setup looks like

Frontend, backend and database run separately, so a problem in one does not take down the rest. The database sits in a private subnet with no public address. Administrators connect through one protected entry point, called a bastion host, instead of opening SSH on every server.

Docker images are stored in ECR. Database dumps go to S3. Monitoring runs on its own server, because monitoring that shares a server with the app goes down with it.

## Where AWS bills usually leak

- Servers sized for a busy day that never came
- Disks, snapshots and IP addresses left behind by deleted servers
- Logs stored with no expiry date
- S3 traffic that goes through a paid NAT gateway when a free gateway endpoint would do

I check these before suggesting anything more complicated, such as long-term commitments.

## EC2 or managed services?

A managed database such as RDS costs more than running your own on EC2, but AWS handles backups, patching and failover options. I explain the trade-off for your case, with prices, and you decide.
