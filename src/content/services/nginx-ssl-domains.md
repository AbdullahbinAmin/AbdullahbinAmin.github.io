---
order: 11
name: "Nginx, SSL and domains"
title: "Nginx Reverse Proxy, SSL and Domain Setup"
description: "Nginx as a reverse proxy for your apps, Let's Encrypt certificates that renew themselves, and DNS that is correct. Fixes for 502 errors and expired certificates."
heading: "The right app answers, over HTTPS, every time"
summary: "I set up Nginx in front of your apps, get certificates that renew by themselves and put your DNS in order, including the records your email depends on."
short: "A reverse proxy for your apps, certificates that renew themselves and DNS in order."
includes:
  - "Nginx in front of one or many apps"
  - "HTTPS with automatic renewal"
  - "Security headers and sensible limits"
  - "DNS and Cloudflare set up correctly"
  - "An alert before a certificate expires"
icon: "lu:globe-lock"
problem: "Visitors see a certificate warning or a 502 error, and the domain settings are a mix of three providers."
solution: "One entry point that handles HTTPS and sends each address to the right app, with certificates that look after themselves."
steps:
  - name: "Map the addresses"
    text: "Every domain, where it points and what should answer."
  - name: "Configure Nginx"
    text: "One clear file for each site, tested before every reload."
  - name: "Issue certificates"
    text: "Let’s Encrypt with automatic renewal, and a renewal test."
  - name: "Watch the dates"
    text: "A check from outside that warns weeks before anything expires."
stack: ["Nginx", "Let’s Encrypt", "Cloudflare", "Certbot", "DNS"]
work: ["erp-platform", "ecommerce-uae", "email-delivery"]
useCases:
  - title: "502 after every release"
    situation: "The site works, then returns 502 whenever the app container is recreated."
    risk: "Every release causes a short outage, so releases are postponed."
    approach: "Check whether Nginx still holds the old container’s address, then resolve it at request time or reload Nginx as part of the deploy."
    outcome: "Releases without the error."
  - title: "The certificate expired on a Sunday"
    situation: "Automatic renewal was set up once and stopped working months ago."
    risk: "Browsers block the site, and customers think it was hacked."
    approach: "Fix the renewal, run a test renewal, and add an outside check on the expiry date."
    outcome: "A renewal that works, and a warning if it ever stops."
cta:
  heading: "Seeing a 502 or a certificate warning?"
  text: "Send me the address and the error. In 15 minutes I can usually tell you which side the problem is on."
faq:
  - q: "Can several apps share one server?"
    a: "Yes. Nginx looks at the address in each request and passes it to the right app. Each one can have its own certificate."
  - q: "Do I need to pay for a certificate?"
    a: "Usually not. Let’s Encrypt certificates are free and browsers trust them. Some companies need a paid type for policy reasons."
  - q: "Will changing DNS break my email?"
    a: "It can, if the mail records are lost on the way. I copy and check them before anything moves."
---

## What Nginx does for you

It is the one part of your setup that faces the internet. It handles HTTPS, sends each address to the right app, limits oversized requests and adds security headers. Your apps stay on private ports behind it.

It can also switch between two copies of an app. That is how I do blue-green releases: the new copy starts, proves it is healthy, and Nginx moves the traffic.

## Finding the cause of a 502

A 502 means Nginx is fine and the app behind it did not answer properly. I check in this order:

1. Is the app running, and on which port?
2. Can the server reach that port itself?
3. Does Nginx point at the current address? After a container is recreated, it may not.
4. What does the Nginx error log say? It usually names the reason.

I met the third case in production. The fix is described in [the self-hosted CI case study](/work/self-hosted-ci/).

## Domains and email

Moving a domain is more than one record. Mail depends on MX, SPF, DKIM and DMARC. I fixed those records for several domains on a company mail server, including a key that a DNS form had cut off after 255 characters. The [case study](/work/email-delivery/) has the details.
