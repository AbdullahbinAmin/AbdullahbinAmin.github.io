---
order: 2
name: Linux servers, VPS and Nginx
title: Linux VPS Setup, Hardening and Nginx Services
description: A secure Linux server set up from scratch or moved from your current host. SSH hardening, firewall, Nginx, automatic SSL and tested S3 backups.
heading: A secure Linux server, set up properly once
summary: I set up, secure or migrate the Linux server your app runs on, with Nginx, automatic SSL renewal and backups that I have restored to prove they work.
short: A new server built from scratch, or your current one moved, secured and documented.
includes:
  - SSH hardening and firewall
  - Nginx with security headers
  - SSL certificates that renew themselves
  - S3 backups with a tested restore
  - Emergency redeploy script
work: [ecommerce-uae, mail-dashboard]
faq:
  - q: Will my site go down during a migration?
    a: The new server is built and tested while the old one keeps running. The switch itself is a DNS change. If your database is being written to, we plan a short window so no data is lost.
  - q: Which hosting provider should I use?
    a: I am happy to work with the one you have. If you are choosing a new one, it depends on your budget, where your customers are and whether you need other AWS services.
  - q: Can you fix a server somebody else set up?
    a: Usually, yes. I look first without changing anything, then send you a list of what I would fix and in what order.
---

## When this is worth doing

- Your site runs on a server nobody has updated for a long time.
- You have outgrown shared hosting and need a VPS.
- An SSL certificate expired and customers saw a warning.
- You think you have backups, but nobody has tried to restore one.

## What I set up

**Access.** Login with SSH keys instead of passwords, no direct root login, and a firewall that opens only the ports your app needs.

**Nginx.** It handles HTTPS, sends each request to the right app and adds security headers. Your app itself is not exposed to the internet.

**SSL.** Let's Encrypt certificates that renew automatically, plus a check that the renewal really works.

**Backups.** Scheduled copies of your database and files go to S3, separate from the server. I restore one before I call the job finished.

**A redeploy script.** If the server is lost, the script and the notes let you bring the app back on a new one.

## Docker and firewalls

Docker can open a port to the internet even when your firewall says it is closed, because it writes its own network rules. It surprises a lot of people. I bind internal services such as databases to the local machine or a private network, then check from outside the server that they cannot be reached.

## How a migration goes

1. I list what runs on the old server: apps, databases, scheduled jobs, DNS records and email.
2. I build the new server and copy the data across.
3. You test the new one on a temporary address.
4. We switch DNS at a quiet time, with the old server still available.
5. After you confirm that everything works, the old server is shut down.
