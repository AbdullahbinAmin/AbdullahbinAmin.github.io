---
order: 11
name: Getting company email delivered again
category: production
kind: Production, full-time role
title: "Case Study: Fixing Email Delivery on a Self-Hosted Mail Server"
description: Mail to Gmail and Outlook deferred, bounced or flagged. IPv6, SPF, DKIM, forwarding and blocklist problems I fixed on a Postfix server, and the one still open.
summary: Company email to Gmail and Microsoft was being deferred, bounced or rejected. Each failure had a different cause, from IPv6 routing to a DKIM key cut in half by a DNS provider.
facts:
  - label: Company
    value: US-based software company. The mail server handles email for several company domains.
  - label: My role
    value: Mail administrator. I traced each failure from the bounce or log line to the cause, and fixed it.
  - label: Environment
    value: Postfix and Dovecot on a CyberPanel VPS, shared cPanel hosting, several DNS providers, Cloudflare Email Routing
  - label: When
    value: October and November 2026
stack: [Postfix, Dovecot, OpenDKIM, DNS, SPF, DKIM, DMARC, Cloudflare Email Routing, Spamhaus]
diagram: email-delivery
topics: [linux]
outcome: Mail to Google and Microsoft is delivered again.
diagramCaption: Simplified. Postfix now sends over IPv4 only, receivers check the DNS records, and a forwarder that broke DMARC was replaced with Cloudflare Email Routing.
results:
  - area: Mail to Google
    before: Messages piled up in the queue with connection timeouts.
    after: Delivered. Google accepts the server's mail.
  - area: SPF
    before: Soft-failed when mail went out over IPv6.
    after: Passes, because mail now leaves over the IPv4 address that SPF lists.
  - area: DKIM
    before: Missing on one domain, another domain's key on a second, and a key cut short on a third.
    after: Correct records, checked with a validator.
  - area: Forwarded mail
    before: Gmail rejected forwarded messages because they failed DMARC.
    after: That domain's mail goes through Cloudflare Email Routing.
  - area: Blocklists
    before: Microsoft rejected mail because of a Spamhaus listing.
    after: The listing was removed after the causes were fixed.
services: [linux-vps-nginx, monitoring-care-plan]
cta:
  heading: Is your email landing in spam, or not at all?
  text: Send me a bounce message or a delivery report. In 15 minutes I can usually tell you which of these problems you have.
---

## The problem

The company sends its email from its own Postfix server, plus some mailboxes on shared hosting. Once an outside relay service was removed and the server started sending directly, problems appeared one after another: mail to Gmail stuck in the queue, mail to Microsoft rejected, forwarded mail bounced, and staff unable to send from their phones.

Email failures look alike to users ("my email didn't arrive"), but each one here had a different cause. The work was mostly reading bounce messages and logs carefully.

## What I found and fixed

**Mail to Google timed out.** The queue held about 500 messages. The server had an IPv6 address, and connections to Google over IPv6 timed out, while IPv4 got through only some of the time. I told Postfix to prefer IPv4 and cleaned up the queue, and deliveries went through.

**SPF soft-failed.** The domain's SPF record listed the server's IPv4 address only, so any message that did go out over IPv6 failed SPF. Preferring IPv4 fixed this too.

**DKIM was broken on three domains, for three different reasons.** One had no DKIM record. One had a record containing another domain's key. One had a key that the DNS provider's form had cut off at 255 characters, which is the limit for one text string. Entering the key as two strings fixed it.

**Forwarded mail failed DMARC.** A forwarding rule on shared hosting sent messages on to Gmail without rewriting the sender. Gmail saw a message claiming to come from one domain, delivered by a server that domain does not allow, and rejected it. I removed the rule and moved that domain's mail to Cloudflare Email Routing, which handles forwarding properly.

**Hacked mailboxes got the server listed.** Two mailboxes were taken over and used to send spam, and some receivers began rejecting the server. I blocked the attacker's address range and purged the spam from the queue. The passwords of those mailboxes have to be changed too, and I have not been able to confirm that one of them was.

**Microsoft rejected mail because of a Spamhaus listing.** After the server's hostname was corrected and the spam stopped, the listing was removed.

**Phones could not send mail.** The error said the username was invalid. CyberPanel's Dovecot uses one main config file that does not include the usual `conf.d` folder, so my first change had no effect at all. Enabling the LOGIN method in the right file, and using the full email address as the username, fixed it.

<details>
<summary>Technical detail: the Postfix settings involved</summary>

```
# Prefer IPv4 when the server's IPv6 route is unreliable
smtp_address_preference = ipv4

# Stop sending delivery reports that spammers can abuse for backscatter
smtpd_discard_ehlo_keywords = dsn
```

To check a DKIM record the way receivers see it:

```
dig +short TXT default._domainkey.example.com
```

A key longer than 255 characters has to be stored as more than one quoted string inside the same record.

</details>

## A false alarm worth knowing about

At one point a blocklist alert named an address that turned out to be the office internet connection, not the mail server. The mail server itself was clean and not an open relay. Telling these apart matters, because "fixing" the wrong one wastes days.

## What is still open

The server's hostname setting in Postfix keeps going back to an old name, which no longer matches the server's reverse DNS. I have corrected it four times. My best guess is that the control panel rewrites the file, but I have not proved it, so I have not called it fixed.

## What I learned

**Read the bounce.** Nearly every one of these problems was described in the rejection message or the mail log, if you read it slowly.

**IPv6 is part of email now.** If a server has an IPv6 address, it needs reverse DNS and a place in SPF, or it should not be used for sending.

**Check the record, not the form.** DNS providers handle long records differently. Look up what was actually published.
