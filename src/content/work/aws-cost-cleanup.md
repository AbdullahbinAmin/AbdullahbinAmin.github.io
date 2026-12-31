---
order: 6
name: Cutting the AWS bill by about 28% without touching production
category: production
kind: Production, full-time role
title: "Case Study: Cutting an AWS Bill by 28% Safely"
description: How I cut a monthly AWS bill by about 28% after a sudden jump. An idle IP, an oversized staging server, NAT traffic to S3 and logs kept forever.
summary: The AWS bill jumped in one month. I went through the account read-only, removed the waste around the products, and brought the monthly bill down by about 28% without changing the production servers.
facts:
  - label: Company
    value: US-based software company with several web products
  - label: My role
    value: The only DevOps engineer. I found the waste, proposed each change and made it after approval.
  - label: Environment
    value: One AWS account, EC2 servers in two VPCs, S3, CloudWatch
  - label: When
    value: November 2026
  - label: Result
    value: Monthly AWS bill about 28% lower
stack: [AWS Cost Explorer, EC2, Elastic IP, VPC endpoints, NAT gateway, S3, CloudWatch Logs, AWS CLI]
diagram: aws-cost-cleanup
featured: true
topics: [aws, cost]
outcome: Monthly AWS bill about 28% lower, with production untouched.
diagramCaption: Simplified. The S3 gateway endpoint takes S3 traffic away from the paid NAT gateway. The other changes are separate clean-ups.
results:
  - area: Monthly AWS bill
    before: Had jumped in one month, with no clear owner for the extra cost.
    after: About 28% lower, with production unchanged.
  - area: S3 traffic from private servers
    before: Went through the NAT gateway, which charges for every gigabyte it processes.
    after: Goes through an S3 gateway endpoint, which has no hourly or data charge.
  - area: Staging server
    before: A bigger instance type than a team-only environment needed.
    after: Moved to a smaller instance type. It still runs the full app.
  - area: Leftovers
    before: An unattached Elastic IP and a staging server nobody planned to use again.
    after: The IP was released. The server was snapshotted first, then terminated.
  - area: Logs
    before: CloudWatch log groups kept everything, with no expiry.
    after: Logs are kept for 14 days.
handover:
  - The snapshot and machine image kept as a way back, with the decision on how long to keep them left to the owner
  - Open decisions for the owner, such as whether a Savings Plan is worth it once usage settles
services: [aws-cost-optimization, aws-infrastructure]
cta:
  heading: Not sure where your AWS money goes?
  text: Tell me roughly what you run. In 15 minutes I will tell you where I would look first, before anyone talks about discounts or commitments.
---

## The problem

In October the company's AWS bill jumped sharply compared with the months before. The owner wanted to know where the money was going and what could safely be cut, without risking the products customers were paying for.

## How I investigated

I started read-only. Nothing was changed until I could explain each cost.

1. **Cost Explorer by month and by service.** This confirmed the jump and showed which services to look at first.
2. **Everything not attached to anything.** Elastic IPs with no instance, volumes with no server, and old snapshots. AWS charges for public IPv4 addresses whether they are used or not.
3. **Servers against their real use.** I compared each instance type with how the server is used. Staging, which only the team uses, was larger than it needed to be.
4. **Network paths.** The production VPC had a NAT gateway. Servers in the private subnets sent their S3 traffic, such as backups and uploads, through it. A NAT gateway charges for each gigabyte it processes, so every backup paid a toll it did not need to.
5. **Log retention.** CloudWatch log groups were set to keep logs forever.

## What I changed

Each change was small and could be undone, and each was agreed with the owner before I made it.

- **Released an Elastic IP** that was no longer needed.
- **Resized the staging server** to a smaller burstable instance type. Staging still runs the full app.
- **Removed a staging server that had no future plan.** I took a snapshot first, so it could be rebuilt if anyone needed it.
- **Added an S3 gateway endpoint** to the production VPC. S3 traffic from the private subnets now goes straight to S3, not through the NAT gateway.
- **Set CloudWatch log retention to 14 days.**

<details>
<summary>Technical detail: why the gateway endpoint is safe to add</summary>

A gateway endpoint adds a route for S3 to the route tables you choose. Traffic to S3 in the same region follows that route automatically, so the apps need no changes. There is no hourly or per-gigabyte charge for a gateway endpoint, unlike an interface endpoint.

Two things are worth checking first. Bucket policies that only allow certain public IP addresses will stop matching, because the traffic now arrives through the endpoint. And the endpoint only covers S3 in the same region, so cross-region copies still go out the usual way.

</details>

## What I chose not to do

**Buying a Savings Plan.** A commitment discount only makes sense once usage is stable. I removed the waste first and left the commitment decision to the owner, with the numbers.

**Deleting the snapshot and the old machine image straight away.** They cost a little each month, but they are the way back if something turns out to depend on the old servers. How long to keep them is the owner's call.

**Touching production servers.** They were not where the waste was. Resizing production carries real risk, and that needs its own plan and a quiet window.

## Results

The monthly AWS bill came down by about 28%, and customers saw no change in how the products work. Production servers were not touched. The amounts themselves stay confidential, but the percentage is what matters to a client: more than a quarter of the bill was paying for things nobody used.

## What I learned

**Cost problems are usually small things added up.** There was no single big mistake, just a handful of leftovers that nobody owned.

**Read first, change later.** Every item on the list had a reason it existed. Checking what depends on something before removing it is what makes a cleanup safe.

**Make it visible.** A monthly look at Cost Explorer, and a tag on every resource that says who owns it, would have caught this a month earlier.
