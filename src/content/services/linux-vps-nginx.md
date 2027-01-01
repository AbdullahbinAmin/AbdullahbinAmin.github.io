---
order: 4
name: Linux server administration
title: Linux VPS Setup, Hardening and Nginx Services
description: A secure Linux server set up from scratch, moved from your current host or cleaned up after a hack. SSH hardening, firewall, Nginx, SSL and tested backups.
heading: A secure Linux server, set up properly once
summary: I set up, secure, clean up or migrate the Linux server your app runs on, with Nginx, automatic SSL renewal and backups that I have restored to prove they work.
short: A new server built from scratch, or your current one moved, secured and documented.
includes:
  - SSH hardening and firewall
  - Nginx with security headers
  - SSL certificates that renew themselves
  - S3 backups with a tested restore
  - Notes on how to rebuild the server
icon: "lu:server"
problem: "The app runs on a server nobody fully understands. Updates are avoided, the certificate has expired before, and the backup has never been tried."
solution: "A clean Linux server with known users, a firewall, Nginx, certificates that renew and a backup I have restored."
steps:
  - name: "Inventory"
    text: "What runs, as which user, on which ports, and what starts at boot."
  - name: "Build or repair"
    text: "A new server beside the old one, or careful fixes on the current one."
  - name: "Secure"
    text: "SSH keys, a firewall, separate users and automatic updates where they are safe."
  - name: "Prove it"
    text: "A restore test, a reboot test and written notes."
stack: ["Ubuntu", "Debian", "AlmaLinux", "Nginx", "systemd", "Bash"]
work: [shared-server, email-delivery, ecommerce-uae, mail-dashboard]
useCases:
  - title: Nginx returns 502 or 504
    situation: Visitors see "Bad Gateway" or "Gateway Timeout". The app looks fine when you check it directly on the server.
    risk: Every minute of 502s is lost visitors, and restarting things at random can hide the cause until it happens again.
    approach: Follow the request from Nginx inwards. Check the Nginx error log, whether the app is listening on the address Nginx expects, its timeouts, and whether a container came back with a new internal address that Nginx still does not know.
    outcome: The real cause fixed, not just a restart, plus a check that tells you if it happens again.
  - title: A WordPress site that was hacked
    situation: Spam pages appear in Google, an admin user you did not create shows up, or the host warns you about malware.
    risk: Cleaning only the visible damage leaves the backdoor in place, and the site is hacked again a week later.
    approach: Look before touching anything, then quarantine suspicious files instead of deleting them, check the database as well as the files, remove unknown users and keys, and close the holes that let it happen.
    outcome: A clean site, a list of what was found, and the changes that make a repeat harder.
  - title: The server slows down at busy times
    situation: The site is fine at night and crawls during the day, or the hosting provider throttles the server.
    risk: Slow pages lose customers, and paying for a bigger server may not fix it if the load is bad traffic.
    approach: Find out what is using the processor and memory. Often it is a flood of junk requests, a scanner or a runaway build, not real visitors. Block bad traffic at the firewall or web server, and give heavy jobs limits.
    outcome: The server spends its power on real users, and you know whether you need a bigger one.
  - title: Moving to a new host
    situation: You are leaving shared hosting or an old VPS, with several sites, databases, scheduled jobs and email on it.
    risk: Something forgotten, such as a cron job or a mail record, breaks a week after the move.
    approach: Inventory everything on the old server first, build and test the new one on a temporary address, then switch DNS at a quiet time with the old server still running.
    outcome: A move with a checklist and a way back, instead of a weekend of surprises.
cta:
  heading: Need help with a server issue?
  text: Tell me what you see, such as errors, slowness or a security warning. In 15 minutes I will tell you what I would check first.
faq:
  - q: Will my site go down during a migration?
    a: The new server is built and tested while the old one keeps running. The switch itself is a DNS change. If your database is being written to, we plan a short window so no data is lost.
  - q: Which hosting provider should I use?
    a: I am happy to work with the one you have. If you are choosing a new one, it depends on your budget, where your customers are and whether you need other AWS services.
  - q: Can you fix a server somebody else set up?
    a: Usually, yes. I look first without changing anything, then send you a list of what I would fix and in what order.
  - q: Do you work with control panels such as cPanel or CyberPanel?
    a: Yes. I have looked after servers with CyberPanel and OpenLiteSpeed, and mail on cPanel hosting. A panel changes where things are configured, and sometimes it rewrites files you edited, so I check what it manages before changing anything by hand.
  - q: Can you fix our email delivery too?
    a: Often, yes. If mail bounces or lands in spam, the cause is usually in the bounce message, the mail log or the SPF, DKIM and DMARC records. I have fixed most of the common causes on a self-hosted Postfix server.
---

## When this is worth doing

- Your site runs on a server nobody has updated for a long time.
- You have outgrown shared hosting and need a VPS.
- An SSL certificate expired and customers saw a warning.
- You think you have backups, but nobody has tried to restore one.
- Something looks wrong, such as unknown users, strange files or a slow server, and you do not know where to start.

## How I start

I look before I change anything. On a live server, a careless command does more damage than most problems. First I make an inventory: what runs, as which user, which ports are open, what starts at boot, where the logs and backups are. You get a short list of findings in order of risk, and nothing changes until you agree.

## What I set up

**Access.** Login with SSH keys instead of passwords, no direct root login, and a firewall that opens only the ports your app needs. Apps run as their own users, not as root.

**Nginx.** It handles HTTPS, sends each request to the right app and adds security headers. Your app itself is not exposed to the internet.

**SSL.** Let's Encrypt certificates that renew automatically, plus a check that the renewal really works.

**Backups.** Scheduled copies of your database and files go to S3, separate from the server. I restore one before I call the job finished.

**Notes for a rebuild.** If the server is lost, the notes and scripts let you bring the app back on a new one.

## Docker and firewalls

Docker can open a port to the internet even when your firewall says it is closed, because it writes its own network rules. It surprises a lot of people. I bind internal services such as databases to the local machine or a private network, then check from outside the server that they cannot be reached.

## How a migration goes

1. I list what runs on the old server: apps, databases, scheduled jobs, DNS records and email.
2. I build the new server and copy the data across.
3. You test the new one on a temporary address.
4. We switch DNS at a quiet time, with the old server still available.
5. After you confirm that everything works, the old server is shut down.

## If something goes wrong

Every change starts with a backup of what it touches, and I note how to undo it. If a change breaks something, the first step is to put it back, then work out why. Suspicious files go to a quarantine folder, not straight to the bin, so nothing is lost by mistake.
