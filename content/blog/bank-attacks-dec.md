title: Two bank cyber incidents, one lesson about the bad day
slug: bank-attacks-dec
order: 10
description: In December 2026 a US bank and an Indian bank both reported cyber incidents. What is confirmed, what is not, and three design choices that keep a bad day small.
short: You can't stop every attack. You can make the bad day smaller.
tags: Cyber Security, System Design, FinTech
reel: bank-attacks
reelLength: 1-minute
date: 2026-12-26
---
This month, banks in the US and India both reported cyber incidents. The headlines were loud, so I went looking for what is actually confirmed. Here is the calm version, and what I'd take from it as an architect.

## What happened in the US

International Bancshares described its incident in an [SEC filing](https://www.sec.gov/Archives/edgar/data/315709/000110465926135614/iboc-20261202x8k.htm) dated 2 December. Someone used social engineering on an employee and got into an offsite cloud account. Customer data was copied out, including names, account numbers and social security numbers. The attacker then demanded money for not publishing it.

The bank says no customer funds were accessed, and its core systems were not affected. The filing doesn't say whether anything was paid.

One detail in the filing is easy to miss: the bank said there was no active use of that cloud account. It was still there, and it still had customer data in it.

## What happened in India

Bank of Maharashtra told the stock exchanges on 19 December that it had a cyber security incident, with no material impact on its operations. [Press reports](https://dailypioneer.com/business/bank-of-maharashtra-cyber-fraud-rbi-steps-up-alert-asks-banks-to-fix-software-vulnerabilities), citing a preliminary police investigation, put the alleged fraud at around 92 crore rupees.

That number comes from the police side, not from the bank, and the investigation is still open. So I won't guess at the cause.

## What stays with me

These are two separate incidents, and nothing I read links them. But the US case has a lesson that applies to almost any system. Nobody broke the encryption. They went through a person.

You can train people, and you should. Still, in a big enough company someone will be fooled one day. A good design accepts that and asks a different question: when it happens, how far can it spread?

## Three ways to make the bad day smaller

**Limit what any single login can reach.** Give each account only what its job needs, and remove access when the job changes. Look hard at old storage too. If nobody uses an account but it still holds customer data, it is all risk and no value. Delete the data or lock it away.

**Ask for a second check on anything unusual.** A big transfer, a new payee followed by a large payment, a bulk download at an odd hour. These should need a second person or a second channel, so one stolen login is not enough on its own.

**Keep backups offline, and practise.** A backup that the same login can delete is not much of a backup. And a recovery plan nobody has tried is only a document. Pick a quiet day, pretend a system is gone, and time how long it takes to bring it back.

## A small exercise for this week

Pick one normal employee account in your system. Write down everything it could read, change or export if a stranger had it for an hour. I'd expect most teams to be surprised by at least one line on that list. That line is where I'd start.

You can't stop every attack. You can make it smaller.

This started as a [LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7542499474561187840/) with a one-minute reel, also on [YouTube](https://youtube.com/shorts/sRpgk6S56iA). Which of these three is hardest to get right where you work?
