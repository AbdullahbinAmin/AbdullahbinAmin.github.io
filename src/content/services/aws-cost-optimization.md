---
order: 9
name: AWS cost optimization
title: AWS Cost Optimization Review for Small Teams
description: A read-only review of your AWS account that finds idle resources, oversized servers, NAT gateway charges and logs kept forever, then removes them safely.
heading: Find out where your AWS money goes
summary: I go through your AWS account read-only, explain each cost in plain words and list what can safely go. Then, if you agree, I remove the waste one change at a time, with a way back for each.
short: A read-only review of your AWS bill, then careful removal of the waste, one reversible change at a time.
includes:
  - A read-only review of your account and bill
  - A list of waste, with the reason for each item
  - Changes made only after you agree
  - A way back for every change
  - Tips to stop the waste coming back
icon: "lu:chart-column-decreasing"
problem: "The bill goes up and nobody can say why. Old servers, disks and logs keep charging long after they stopped being useful."
solution: "A read-only review that explains the bill line by line, then careful removal of the waste, one reversible change at a time."
steps:
  - name: "Read the bill"
    text: "Cost Explorer by service and month shows what grew."
  - name: "Find the waste"
    text: "Idle resources, oversized servers, paid network routes and logs without an end date."
  - name: "Agree the list"
    text: "Each item has a reason, its current cost and a way back."
  - name: "Change and check"
    text: "One change at a time, with production left for last or left alone."
stack: ["Cost Explorer", "EC2", "S3", "VPC endpoints", "CloudWatch", "AWS CLI"]
work: [aws-cost-cleanup, aws-production]
useCases:
  - title: The bill jumped and nobody knows why
    situation: Last month's AWS bill was much higher than usual, and nothing obvious changed.
    risk: Without knowing the cause, it will keep happening, and guessing can lead you to switch off something that matters.
    approach: Break the bill down by service and month in Cost Explorer, find what grew, and trace it to the resource behind it before suggesting anything.
    outcome: A plain explanation of the increase, and a short list of what to do about it.
  - title: Leftovers from old projects
    situation: Servers, disks, snapshots and IP addresses from tests and old projects are still running, and nobody is sure if they are needed.
    risk: You pay for them every month, and deleting the wrong one could lose something important.
    approach: List every resource that is not attached to anything or has not been used for weeks, check who owns it, and snapshot before removing anything that holds data.
    outcome: The leftovers gone, with snapshots kept until you are sure.
  - title: Private servers talking to S3 through a NAT gateway
    situation: Servers in private subnets back up to S3 or read files from it, and all of that traffic goes through a NAT gateway.
    risk: A NAT gateway charges for every gigabyte it processes, so large backups quietly add up.
    approach: Add an S3 gateway endpoint, which has no charge, after checking that no bucket policy depends on the old route.
    outcome: The same traffic, without the NAT gateway charge for it.
  - title: Staging that runs like production
    situation: Staging and test servers are the same size as production and run all day, every day.
    risk: You pay production prices for something only your team uses.
    approach: Size non-production servers for how they are really used, and stop them outside working hours if the team agrees.
    outcome: Staging that still works for the team, sized and scheduled for how it is really used.
cta:
  heading: Not sure where your AWS money goes?
  text: Tell me roughly what you run. In 15 minutes I will tell you where I would look first, before anyone talks about discounts.
faq:
  - q: How much will I save?
    a: I can't say before seeing the account, and I won't promise a percentage. After the review you get a list of what can go and roughly what each item costs now, so you can decide what is worth doing.
  - q: Will you change anything without asking?
    a: No. The review is read-only. Each change is agreed with you first, and each has a way back, such as a snapshot or the old setting written down.
  - q: What about Savings Plans and Reserved Instances?
    a: They can cut the price of steady usage, but they are a commitment. I remove the waste first, then look at commitments once you know what your steady usage really is.
  - q: Do you need full admin access?
    a: No. For the review, read-only access and billing access are enough. Changes can be made with a separate role that you can remove afterwards.
---

## When this is worth doing

- The bill went up and nobody can say why.
- You moved fast, and test servers, disks and IP addresses were left behind.
- Staging runs all day at production size.
- Nobody has looked at the bill line by line for months.

## How the review works

1. **Read-only access.** You give me a read-only role with billing access. Nothing can change.
2. **The bill by service and month.** Cost Explorer shows what grew and when.
3. **Idle and forgotten resources.** IP addresses not attached to anything, disks with no server, old snapshots, load balancers with no targets, and servers nobody logs in to.
4. **Size against use.** Each server's real processor and memory use, compared with what you pay for.
5. **Network charges.** NAT gateway traffic, data leaving AWS, and traffic between zones.
6. **Storage and logs.** S3 without lifecycle rules, and CloudWatch logs kept forever.

You get a written list. Each item says what it is, why I think it is waste, what it costs now and how to undo the change.

## Where AWS bills usually leak

- Servers sized for a busy day that never came
- Disks, snapshots and IP addresses left behind by deleted servers
- Public IPv4 addresses, which AWS now charges for even when they are in use
- Logs stored with no expiry date
- S3 traffic that goes through a paid NAT gateway when a free gateway endpoint would do
- Staging and test environments running all night and all weekend

## Making the changes safely

Every change is agreed first, made one at a time and checked afterwards. Anything that holds data gets a snapshot before it is removed. Production servers are only resized with a plan and a quiet window, because that is where a mistake costs the most.

<details>
<summary>Technical detail: a few read-only checks</summary>

Elastic IPs that are not attached to anything:

```
aws ec2 describe-addresses --query 'Addresses[?AssociationId==null].PublicIp'
```

Disks that are not attached to a server:

```
aws ec2 describe-volumes --filters Name=status,Values=available --query 'Volumes[].[VolumeId,Size]'
```

Log groups with no retention setting:

```
aws logs describe-log-groups --query 'logGroups[?!retentionInDays].logGroupName'
```

</details>

## Keeping it down

A cleanup only lasts if someone keeps looking. I suggest a tag on every resource that says who owns it, a budget alert in AWS, and a short look at the bill every month. If you want, the monthly care plan includes that look.
