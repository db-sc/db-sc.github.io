title: The post-quantum deadline, in plain words
slug: post-quantum-deadline
order: 12
description: The US has given its agencies dates for post-quantum encryption, and the UK has published a timeline. Why it matters before quantum computers arrive, and what a normal team can do now.
short: Someone can copy encrypted data today and simply wait.
tags: Post Quantum, Cyber Security, Software Architecture
reel: post-quantum
reelLength: 1-minute
date: 2026-12-31
---
In June, the White House gave federal agencies a deadline to change how they encrypt data. It sounds like a problem for governments and physicists. Part of it is a very ordinary software problem, and that is the part I want to explain.

## Why change something that works?

Most of the internet is protected by math that normal computers can't solve in any useful time. A big enough quantum computer could solve some of it. Nobody knows when one will exist, and I won't guess.

The part people miss is that the attacker doesn't have to wait to start. Someone can copy encrypted data today, store it, and decrypt it later. If that data still matters in ten years, it is already at risk.

## What the dates actually say

The [US executive order](https://www.whitehouse.gov/presidential-actions/2026/06/securing-the-nation-against-advanced-cryptographic-attacks/) tells agencies to move their most sensitive systems to post-quantum key exchange by the end of 2030, and digital signatures by the end of 2031. It binds agencies, not every company.

The [UK NCSC timeline](https://www.ncsc.gov.uk/guidance/pqc-migration-timelines) asks organisations to have a plan by 2028, move the highest priority systems by 2031, and finish by 2035.

## The tools already exist

NIST released its main [post-quantum standards](https://csrc.nist.gov/projects/post-quantum-cryptography) in August 2024: ML-KEM for agreeing keys, ML-DSA and SLH-DSA for signatures. Cloudflare says nearly 73% of its human traffic is [already post-quantum encrypted](https://blog.cloudflare.com/radar-2026-year-in-review/).

One bit of good news: not everything has to change. NIST says AES-128 will remain secure for decades. The work is mostly in key exchange and signatures.

## What a normal team can do now

**List where you use encryption.** TLS, VPNs, signed tokens, backups, file storage, partner connections. Most teams don't have this list, and nothing else can start without it.

**Protect the data that must stay secret the longest.** Health records and identity data matter for decades. A one-time code matters for minutes. Start with the first kind.

**Make algorithms easy to swap.** Keep crypto choices in one place and in configuration, not spread across the code. You will thank yourself even if quantum computers take much longer than people expect.

**Ask your vendors for their plan.** A lot of your encryption is inside products you buy. A short email today is cheaper than a surprise later.

None of this needs a big budget. The list is the first step, and one person can start it this week.

Where would your team start?

This started as a [LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7544311434512592896/) with a one-minute reel.
