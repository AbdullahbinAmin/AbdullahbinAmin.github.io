---
title: "Postfix Logs: Find Bounced and Deferred Mail"
heading: "How to read Postfix logs and find bounced or deferred mail"
description: Where Postfix logs live, what status, dsn and delays mean, and tested commands to trace one message, count bounces by domain and list why mail is deferred.
published: 2027-01-02
service: linux-vps-nginx
work: [mail-dashboard, email-delivery]
---

To find out what happened to an email, search the Postfix log for the recipient's address, take the queue ID from that line, then search for the queue ID. The `status=` field tells you the result, and the text in brackets after it tells you why:

```
sudo grep 'to=<sara@example.net>' /var/log/mail.log
sudo grep '7C1A240F21' /var/log/mail.log
```

The rest of this page explains how to read those lines and how to get an overview when more than one message is missing. I ran the log commands on sample logs in both the old and the new timestamp format. All names and addresses are examples.

## Where the Postfix log is

| System | Look here |
|---|---|
| Debian, Ubuntu | `/var/log/mail.log` |
| RHEL, Rocky, AlmaLinux | `/var/log/maillog` |
| No such file | The systemd journal |

Minimal installs often have no syslog service, so the file does not exist. Read the journal instead:

```
sudo journalctl --since today | grep 'postfix/'
```

If you find nothing there either, run `postconf maillog_file`. When it is set, Postfix writes to that file itself.

## What one delivery looks like

A message that arrives and leaves without trouble writes about five lines:

```
postfix/smtpd[2201]: 7C1A240F21: client=app.example.com[192.0.2.10]
postfix/cleanup[2205]: 7C1A240F21: message-id=<inv-1042@example.com>
postfix/qmgr[1180]: 7C1A240F21: from=<billing@example.com>, size=18422, nrcpt=1 (queue active)
postfix/smtp[2211]: 7C1A240F21: to=<sara@example.net>, relay=mx1.example.net[198.51.100.20]:25, delay=1.9, delays=0.1/0.01/0.6/1.2, dsn=2.0.0, status=sent (250 2.0.0 OK)
postfix/qmgr[1180]: 7C1A240F21: removed
```

The code after the process name, `7C1A240F21`, is the queue ID. It connects the lines. The sender is on one line and the recipient on another, which is why searching for both at once finds nothing.

By default Postfix can use the same short ID again later. If a search shows two unrelated messages, compare the times.

## What the fields mean

| Field | Meaning |
|---|---|
| `relay` | The server Postfix talked to. `none` means it never got a connection |
| `dsn` | Starts with 2 for delivered, 4 for a temporary failure, 5 for a permanent one |
| `status` | `sent`, `deferred`, `bounced` or `expired` |
| `delay` | Total seconds since the message arrived |
| `delays` | The same time in four parts: before the last attempt, waiting for a free slot, connecting, sending |

The four parts of `delays` are quick to use. In `delays=0.1/0.02/30/0`, thirty seconds went into connecting. That points to the network, a firewall or DNS, not to the content of the message.

**`status=sent` is not proof that somebody saw the email.** It means the next server accepted it. That server can still put it in the spam folder, and your log will never say so.

## Get an overview

Count the results:

```
sudo grep -o 'status=[a-z]*' /var/log/mail.log | sort | uniq -c | sort -rn
```

Then see which domains refuse or delay your mail, with the code:

```
sudo grep -E 'status=(bounced|deferred)' /var/log/mail.log \
  | sed -E 's/.* to=<[^>]*@([^>]+)>.* dsn=([0-9.]+), status=([a-z]+).*/\3 \2 \1/' \
  | sort | uniq -c | sort -rn | head -20
```

On my sample log that prints:

```
      2 deferred 4.4.1 example.org
      2 bounced 5.1.1 example.net
      1 deferred 4.7.1 example.edu
```

Each line is a delivery attempt, not a message. One deferred email that was tried ten times counts ten times.

To include older, compressed logs, use `zgrep -h` with `/var/log/mail.log*`.

## Find out why mail is deferred

Deferred means "not now". Postfix keeps the message and tries again. List the reasons, most common first:

```
sudo grep 'status=deferred' /var/log/mail.log \
  | sed -E 's/.*status=deferred \((.*)\)$/\1/' \
  | sort | uniq -c | sort -rn | head
```

| What you see | Usual cause | Where to look |
|---|---|---|
| `Connection timed out` | Outgoing port 25 is blocked, or the route is broken | Hosting provider, firewall, IPv6 |
| `Host or domain name not found` | DNS fault, or a typo in the address | `dig MX example.org` |
| `451 4.7.1` and "try again later" | Greylisting or a rate limit | Often clears by itself |
| `421` or `4.7` with a policy text | The receiver does not trust the server yet | SPF, DKIM, reverse DNS, blocklists |

**Check for IPv6 before anything else if you see timeouts.** An address such as `[2001:db8::25]` in the error means Postfix tried IPv6. On a company mail server I looked after, about 500 messages piled up this way: connections to Google over IPv6 timed out. The [email delivery case study](/work/email-delivery/) shows how that was fixed, and what else was wrong.

To see what is waiting right now:

```
postqueue -p
sudo qshape deferred
```

`postqueue -p` lists each message with its last error. `qshape deferred` groups the queue by domain and age, so you can tell one bad domain from a general problem.

After you fix the cause, retry one message first:

```
sudo postqueue -i 9D30B40F33
```

`postqueue -f` retries everything. The Postfix manual warns against doing that often, because it slows down all other mail.

## Find bounced mail

```
sudo grep 'status=bounced' /var/log/mail.log
```

Bounced means a permanent no. Postfix stops trying and tells the sender. Most bounces are one of these:

- **`5.1.1`, user unknown.** The address is wrong or closed. Remove it from your list. Sending to dead addresses again and again harms your reputation.
- **`5.7.x`, policy.** The receiver refuses your server or your domain. Read the whole text, because it often contains a link that explains the block.
- **`5.2.2`, mailbox full.** Not your fault, and not something you can fix.

## The failures this search misses

A deferred message does not stay in the queue for ever. After five days, unless you changed `maximal_queue_lifetime`, Postfix gives up. That final line does not say `bounced`:

```
postfix/qmgr[1180]: E7770F4071: from=<billing@example.com>, status=expired, returned to sender
```

So search for both, or you will miss every message that failed slowly:

```
sudo grep -E 'status=(bounced|expired)' /var/log/mail.log
```

## Mistakes that cost time

- **Deleting the queue to make the problem go away.** `postsuper -d ALL` removes every waiting message, including real ones, and there is no undo. Read the reasons first.
- **Searching with the date format from an old guide.** Newer systems write `2027-01-02T09:14:04` instead of `Jan  2 09:14:04`. The commands above do not depend on the date.
- **Sharing raw logs.** They contain names, addresses and customer domains. Remove those before you post a line in a forum.

## When grep is not enough

For a daily summary, `pflogsumm` is a good choice. It is a small, long-established tool, packaged for Debian and Ubuntu:

```
sudo pflogsumm -d yesterday /var/log/mail.log
```

Commands stop being practical when several people ask about mail every day, or when you run more than one server. I reached that point with four mail servers and wrote a [Postfix dashboard](/work/mail-dashboard/) that stores each delivery attempt in SQLite and shows bounces, deferrals and blocklist status on one page. It is open source and has a demo mode, so you can try it without a mail server.

## References

- [postconf(5)](https://www.postfix.org/postconf.5.html), for `delays`, `maximal_queue_lifetime` and `maillog_file`
- [postqueue(1)](https://www.postfix.org/postqueue.1.html) and [postsuper(1)](https://www.postfix.org/postsuper.1.html)
- [qshape(1)](https://www.postfix.org/qshape.1.html)
- [pflogsumm(1)](https://manpages.debian.org/testing/pflogsumm/pflogsumm.1.en.html)
