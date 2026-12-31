---
order: 10
name: Securing a shared server that hosts about 70 websites
category: production
kind: Production, full-time role
title: "Case Study: Hardening a Shared Linux Server With 70 Sites"
description: Malware cleanup, a rogue root SSH key, traffic floods and Node.js apps running as root on one shared VPS. What I found, what I fixed and what is still open.
summary: One VPS ran about 70 websites and 17 Node.js apps. After hacked WordPress sites and traffic floods, I audited it, cleaned it up and locked it down one change at a time.
facts:
  - label: Company
    value: US-based software company. The server hosts about 70 websites and small apps that the company manages.
  - label: My role
    value: Migrated sites from SiteGround to this VPS, then ran the incident response, the security audit and the fixes, with approval for each change
  - label: Environment
    value: AlmaLinux VPS with CyberPanel and OpenLiteSpeed, WordPress, Node.js under PM2, Docker
  - label: When
    value: October and November 2026
stack: [AlmaLinux, CyberPanel, OpenLiteSpeed, firewalld, fail2ban, WordPress, WP-CLI, PM2, Docker, PHP]
diagram: shared-server
topics: [linux, security]
outcome: 17 apps moved off root and the malware removed.
diagramCaption: Simplified. The firewall and fail2ban stop scanners and floods before they reach the web server, and each Node.js app runs as its own user.
results:
  - area: Root access
    before: An SSH key nobody could account for gave root access.
    after: Removed. Only known keys remain.
  - area: Node.js apps
    before: All 17 ran as root, so a hole in any one of them was a hole in the whole server.
    after: Each runs as its own site user. All 17 came back online.
  - area: Malware
    before: Backdoor files in several sites, one hidden in the database, and a rogue WordPress admin.
    after: Quarantined or removed, and the rogue admin deleted.
  - area: WordPress
    before: Theme and plugin editors switched on, and PHP allowed to run from upload folders.
    after: Editors switched off on all 14 WordPress sites, and PHP blocked in uploads on 12 of them.
  - area: Traffic floods
    before: Floods drove the processor high enough for the host to throttle the whole server.
    after: Blocked at the web server or the firewall, and fail2ban watches WordPress logins.
services: [linux-vps-nginx, monitoring-care-plan]
cta:
  heading: Worried about a server someone else set up?
  text: I start by looking without changing anything. In 15 minutes I can tell you what I would check first and why.
---

## The problem

One VPS hosted about 70 websites: WordPress sites, newer JavaScript sites and 17 small Node.js apps. Then problems started to show:

- A WordPress site was hacked, with a backdoor and rogue admin accounts.
- A flood of spam-style URLs against one site pushed the processor so high that the hosting provider throttled the whole server, slowing every site on it.
- A scanner hammered another site looking for known WordPress holes. One address sent 918 of the 1,000 requests I checked.

Each one was fixed as it happened. But they pointed to a bigger question: what else was on this server?

## How I approached it

The rule was read first, change later. On a server with 70 live sites, a careless command does more damage than most attackers. I took a backup before each change and checked the sites after it.

**1. Inventory.** Which sites exist, which users own them, which processes run as which user, which ports are open, and what starts at boot.

**2. Look for what should not be there.** Recently changed PHP files in places PHP does not belong, unknown admin users in each WordPress database, and keys in `authorized_keys`.

**3. Fix in order of risk.** Access first, then malware, then the things that make the next break-in easier.

## What I found and fixed

**Sites moved from SiteGround.** I migrated WordPress sites from SiteGround shared hosting to this VPS. Some of them still loaded SiteGround's own caching and security code from `wp-config.php`, which does not exist on the new server. I removed those lines site by site, taking a backup first.

**An unknown root SSH key.** It gave full access to the server and nobody knew where it came from. I removed it. How it got there is still unknown, which is itself a reason to treat the server as possibly compromised and keep watching it.

**Backdoors.** Several sites had backdoor files created over about a month, and one site had a malicious plugin entry stored in its database, where a file scan would never see it. I moved the files to a quarantine folder rather than deleting them, so there was evidence and a way back if a file turned out to be needed.

**Node.js apps running as root.** All 17 PM2 apps ran as root. I moved each one to its own site user. Some apps then failed with 503 errors, because ports below 1024 normally need root. I lowered the start of the unprivileged port range on that server so the apps could keep their ports. All 17 came back online.

**WordPress.** On all 14 WordPress sites I turned off the built-in theme and plugin editors and tightened `wp-config.php` permissions. On 12 of them I blocked PHP from running inside the uploads folder, which is where uploaded backdoors usually land.

**PHP.** For the current PHP versions I disabled functions that let PHP run system commands, such as `exec` and `shell_exec`.

**Firewall.** I removed rules for ports that no longer needed to be open, set up fail2ban with five jails, including one for WordPress logins, and added rules for ports that Docker had published to the internet.

<details>
<summary>Technical detail: Docker and the firewall</summary>

Docker writes its own network rules. A port published with `-p 5432:5432` can be reachable from the internet even when firewalld says it is closed, because Docker's rules are checked first.

The fix is a rule in the `DOCKER-USER` chain, which Docker leaves for you, or better, publishing internal ports on the local address only:

```
ports:
  - "127.0.0.1:5432:5432"
```

Then check from outside the server, not from the server itself.

</details>

## A mistake worth knowing about

On this server the root account had `cp` set up as `cp -i`, which asks before overwriting a file. When a new deploy script was pasted into a terminal, that prompt quietly stopped the copy. The old script stayed in place, ran on the next deploy and wiped a site's files.

Since then I write scripts with `cat > file` or `\cp`, which ignores the alias, and read the script back before running it.

## What is still open

I would rather say this than pretend the job is finished:

- Several older PHP 7 versions are still used by many sites and no longer get security fixes. Moving them needs testing site by site.
- The malware scanner had a backlog of old detections that still needs a proper review.
- Some ports published by Docker still need a decision: close, bind to localhost or keep.

## What I learned

**On a shared server, one weak site is everyone's problem.** Separate users, no root processes and PHP blocked where it does not belong limit how far one break-in can spread.

**Quarantine, don't delete.** During an incident you want evidence and a way back.

**Shell aliases can break scripts you paste.** Check what a command really does on the server you are using.
