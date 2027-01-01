---
order: 3
name: AWS cloud infrastructure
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
icon: "lu:network"
problem: "Everything runs on one server, or on a few that grew without a plan. The database has a public address, and the whole team shares one login."
solution: "A small AWS network with clear layers: public where visitors arrive, private for everything else, and access limited to what each person and server needs."
steps:
  - name: "Review"
    text: "Read-only access first. You get a list of risks in order."
  - name: "Design"
    text: "A diagram and the monthly cost before anything is built."
  - name: "Build"
    text: "Network, servers, database, storage and access rules, in your account."
  - name: "Hand over"
    text: "Notes, a walkthrough and a test of the backup."
stack: ["Amazon VPC", "EC2", "S3", "IAM", "ECR", "CloudWatch"]
work: [aws-production, private-database, aws-cost-cleanup, openedx-eks]
useCases:
  - title: Everything on one server
    situation: The app, the database and the background jobs all run on one EC2 instance with a public IP address.
    risk: One busy moment or one bad update takes everything down, and the database is a single firewall rule away from the internet.
    approach: Split the parts that fail differently onto their own servers, move the database to a private address, and put one protected entry point in front for administrators.
    outcome: A problem in one part stays in that part, and the database cannot be reached from outside.
  - title: Everyone shares one AWS login
    situation: The whole team uses the root account or one shared IAM user, and access keys sit in old laptops and chat messages.
    risk: Nobody can tell who changed what, and a leaked key opens the whole account.
    approach: Turn on MFA for the root account and lock it away, give each person their own user or SSO login with only the access they need, and give servers roles instead of stored keys.
    outcome: Each change can be traced to a person, and a lost laptop does not mean a lost account.
  - title: Launching a new product
    situation: You are about to go live and want production set up right the first time, without building for traffic you do not have yet.
    risk: Building too little leaves you exposed, and building too much leaves you paying for and looking after things you do not use.
    approach: Start with the smallest setup that is safe, with private databases, backups, monitoring and a release pipeline, and write down what to add when traffic grows.
    outcome: A production setup that fits today, with a clear next step for later.
cta:
  heading: Planning or fixing an AWS setup?
  text: Tell me what you run and what you are worried about. In 15 minutes I will tell you what I would change first.
faq:
  - q: Do I need Kubernetes?
    a: Most small apps do not. A few servers running Docker are cheaper and easier to look after. Kubernetes starts to make sense when you run many services or need to scale parts of the app separately.
  - q: Can you lower my AWS bill?
    a: Often, yes. I have a separate service for that, which starts with a read-only review of your account. I won't promise a percentage before seeing it.
  - q: Who owns the AWS account?
    a: You do. I work through my own limited user in your account, and you can remove it the day the project ends.
  - q: Do you use Terraform?
    a: Where it helps, yes. For a setup that will be rebuilt or copied, such as staging and production, writing it in Terraform pays off. For a small, stable setup, clear notes and a few scripts can be enough. I explain the trade-off and you choose.
---

## When this is worth doing

- You are launching a product and want the basics right from the start.
- Everything runs on one server, including the database.
- Everyone on the team shares the same AWS login.
- The bill keeps growing and nobody can explain why.

## How I review an existing account

I start with read-only access. I look at the network layout, which servers have public addresses, which security groups are open to the whole internet, who has access and how, where backups go and whether anything watches the servers. You get a short list of risks in order, and nothing changes until you agree.

## What a sensible small setup looks like

Frontend, backend and database run separately, so a problem in one does not take down the rest. The database has no public address. Administrators connect through one protected entry point, called a bastion host, instead of opening SSH on every server.

Docker images are stored in ECR. Database dumps go to S3. Monitoring runs on its own server, because monitoring that shares a server with the app goes down with it.

## Choices I make, and why

**EC2 or managed services?** A managed database such as RDS costs more than running your own on EC2, but AWS handles backups, patching and failover options. I explain the trade-off for your case, with prices, and you decide.

**A bastion host or Session Manager?** A small bastion is simple and familiar. AWS Systems Manager Session Manager removes the need for open SSH ports at all. Either is far better than SSH open to the world on every server.

**One VPC or several?** For most small teams one VPC per environment is enough. If servers in different VPCs need to talk, peering works, but both sides need routes and security group rules. Missing one of them looks the same as missing all of them: a timeout.

## Security basics I always set

- MFA on the root account, and the root account not used day to day
- One login per person, with only the access they need
- Roles for servers and pipelines instead of stored access keys
- Databases and internal services on private addresses only
- Security groups that allow only the traffic each server needs

## Changing things safely

Changes to a live setup are planned so there is a way back. Before I move or replace a server, I take an image of it and list everything that connects to it. I learned this from a database move that caused an hour of outage, because one copy of an app still pointed at the old address. That story is in my [case studies](/work/private-database/).
