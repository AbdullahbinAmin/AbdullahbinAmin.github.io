---
order: 1
name: Contractor directory platform
category: production
kind: Production, full-time role
title: "Case Study: Contractor Directory Platform on AWS"
description: Multi-tier AWS network, OIDC-based CI/CD, private PostgreSQL, Redis caching and tested backups for a directory of contractors across the United States.
summary: A searchable directory of contractors across all 50 US states. I designed its AWS network, built the pipeline that ships it, and keep the data private, cached and backed up.
facts:
  - label: Product
    value: Public web platform listing contractors in all 50 US states. The name is left out.
  - label: My role
    value: The only DevOps engineer. Network design, servers, pipeline, database operations and backups.
  - label: Environment
    value: AWS, dedicated VPC, Docker on EC2
  - label: Status
    value: Live in production
stack: [Amazon VPC, Amazon EC2, Amazon S3, Amazon ECR, IAM, GitHub Actions, Docker, PostgreSQL, Redis, Bash, Linux]
architecture: contractor-directory
featured: true
topics: [aws, delivery, data, security]
outcome: Only the frontend and the bastion are public. The pipeline holds no AWS keys.
diagramCaption: Simplified and anonymised. Real names, addresses and sizes are left out on purpose.
resultsAs: choices
results:
  - area: Exposure
    before: Every server gets a public address, and firewall rules do all the work.
    after: Backend, database and cache sit in private subnets. SSH works only through the bastion.
  - area: Pipeline credentials
    before: A long-lived AWS key stored in GitHub.
    after: GitHub Actions gets a short-lived role through OIDC. No AWS key is stored.
  - area: Database load
    before: Every repeated search runs against PostgreSQL.
    after: Indexes cover the slow queries, and Redis answers repeated ones.
  - area: Backups
    before: Dumps that nobody has ever tried to restore.
    after: Daily dumps go to S3 and expire after seven days. Restores have been tested.
services: [aws-infrastructure, ci-cd-docker, nginx-ssl-domains]
cta:
  heading: Building something with the same shape?
  text: Tell me what you run today. In 15 minutes I can tell you which parts should be private and how I would get there without a long outage.
---

## Business requirements

The platform is open to everyone, so its frontend has to be easy to reach. Everything behind it should not be. That comes down to four needs:

- Visitors can search the directory at any time.
- Application and customer data stay off the public internet.
- Developers can release without anyone copying files to a server.
- If a database is lost, there is a recent copy that is known to work.

## Network architecture

The platform has its own VPC, split into public and private subnets.

**Public subnets** hold two servers. The frontend serves visitors. The bastion host is for administrators.

**Private subnets** hold the backend and the database. They have no public address. Security groups allow the backend to accept traffic from the frontend, and the database from the backend. Nothing else gets through.

An engineer who needs to reach a private server connects to the bastion first. That leaves one SSH entry point to protect and watch.

## CI/CD workflow

1. A push starts a GitHub Actions workflow.
2. The workflow asks AWS for access through **OpenID Connect**. AWS checks that the request comes from the right repository and hands back temporary credentials for one IAM role.
3. Docker images are built, tagged and pushed to **Amazon ECR**.
4. The servers pull the new images and start them.
5. ECR lifecycle policies expire old images, so storage does not grow without limit.

**Why OIDC?** An access key stored in GitHub works until someone copies it, and nobody notices when that happens. A role that lasts minutes and only trusts one repository leaves nothing worth stealing.

## Database and caching

PostgreSQL runs on its own private server. Two things keep it responsive:

- **Indexes** on the columns the slow queries filtered by.
- **Redis** for query results that are requested again and again, and for user sessions.

## Storage and backups

Images and documents live in Amazon S3, so the servers hold no user files and can be replaced.

A Bash script, run by cron, dumps PostgreSQL every day and uploads the file to S3. An S3 lifecycle rule deletes dumps after seven days. I have restored from these dumps to check that they work.

<details>
<summary>Technical detail: the shape of a backup job</summary>

A simplified example. The real one uses its own names and paths.

```
#!/usr/bin/env bash
set -euo pipefail
stamp=$(date -u +%Y-%m-%dT%H%M)
pg_dump --format=custom "$DATABASE_URL" > "/tmp/db-$stamp.dump"
aws s3 cp "/tmp/db-$stamp.dump" "s3://example-backups/daily/"
rm "/tmp/db-$stamp.dump"
```

`set -euo pipefail` matters more than anything else here: without it, a failed dump would still upload an empty file and look like a success.

</details>

## Worth knowing

**Private subnets change daily work.** Deployment and debugging both need a route in, so plan the bastion and the pipeline together with the network, not after it.

**The bastion should do one job.** I once ran builds on a bastion and lost my way in when it ran out of memory. That story is in [the self-hosted CI case study](/work/self-hosted-ci/).

## Future improvements

Planned or worth doing, not in place today:

- Bring the network and servers under Terraform. That work has started.
- Replace SSH through the bastion with AWS Session Manager, so no SSH port is open at all.
- Encrypt traffic between the application and the database inside the VPC.
