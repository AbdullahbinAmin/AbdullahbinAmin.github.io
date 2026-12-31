---
order: 10
name: "Server hardening"
title: "Linux Server Hardening and Security Cleanup"
description: "Close open ports, lock down SSH, take apps off root and clean up after a break-in. Careful, documented hardening for live Linux servers and WordPress hosts."
heading: "Close the doors nobody should be using"
summary: "I check a live Linux server for open ports, weak access and apps running as root, then fix them one at a time without breaking what runs on it."
short: "Fewer open ports, safer access, apps off root and a clean-up after a break-in."
includes:
  - "A list of findings in order of risk"
  - "SSH with keys only"
  - "A firewall that covers Docker too"
  - "Apps running as their own users"
  - "Clean-up after a break-in"
icon: "lu:shield-check"
problem: "The server has been online for years. Old ports are open, everything runs as root, and nobody knows whose SSH keys are on it."
solution: "A read-only audit, then small fixes in order of risk, with a backup before each one and a check after it."
steps:
  - name: "Look"
    text: "Open ports, users, keys, running processes, recent changes and login attempts."
  - name: "Rank"
    text: "A short list, starting with what an attacker would use first."
  - name: "Fix"
    text: "One change at a time, with a backup and a way back."
  - name: "Watch"
    text: "Bans for repeated login failures, and alerts for changes that should not happen."
stack: ["UFW", "firewalld", "Fail2ban", "SSH", "WP-CLI"]
work: ["shared-server", "private-database"]
useCases:
  - title: "A database open to the world"
    situation: "A scan shows that the database port answers from the internet."
    risk: "Bots try passwords around the clock, and one weak one is enough."
    approach: "Check who really connects, move the database to a private address or bind it locally, and test from outside."
    outcome: "The port no longer answers, and the app keeps working."
  - title: "A hacked WordPress site"
    situation: "Strange pages appear in search results, and an unknown admin exists."
    risk: "The same hole may be open on every other site on that server."
    approach: "Move suspicious files to quarantine, compare core files with the originals, remove rogue accounts, then block PHP in upload folders."
    outcome: "A clean site, and the way in closed on its neighbours too."
cta:
  heading: "Worried about a server?"
  text: "Tell me what it runs and what made you worry. In 15 minutes I can tell you what I would check first."
faq:
  - q: "Can hardening break my app?"
    a: "It can, which is why I look at what the app uses first and change one thing at a time. Each change has a way back."
  - q: "Is this a penetration test?"
    a: "No. It is a configuration review with fixes. If you need a formal test or a certificate, you need a specialist firm, and I can prepare the server for it."
  - q: "My site was hacked. Can you help?"
    a: "Yes. I keep the evidence, find how they got in where the logs allow it, clean up, and close that way in. If customer data may be involved, you will also need legal advice."
---

## What I check first

1. **Access.** Who can log in, with which keys, and whether passwords still work.
2. **Exposure.** Which ports answer from outside. I test that from another machine, because the server's own view can be wrong.
3. **Privileges.** Which apps run as root and do not need to.
4. **Changes.** Files that were modified recently in places where nothing should change.

## The Docker surprise

Docker writes its own network rules. A container port can be open to the internet even though the firewall lists it as closed. I showed this on my own test server in the [shared server case study](/work/shared-server/), with the rule that fixes it.

## From a real server

On a shared server with about 70 websites, I found an SSH key with root access that nobody could account for, hidden backdoor files and 17 Node.js apps running as root. All 17 now run as their own users.

Not everything was finished in one go. The case study also lists what was still open, because a security report that claims to be complete is not one I would trust.

## What hardening does not do

It lowers the risk. It does not remove it. Updates, backups that restore and someone who reads the alerts matter just as much.
