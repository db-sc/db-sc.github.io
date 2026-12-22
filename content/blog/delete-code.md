title: Good engineers write code. Great architects delete it.
slug: delete-code
order: 7
description: Every line you ship has to be read, tested and maintained for years. Where dead code hides, why teams avoid deleting it and how to remove it safely.
short: Every line has a cost, even without an invoice.
tags: Software Engineering, Software Architecture, Clean Code
reel: delete-code
---
Most of the work we celebrate in software is adding things. New features, new services, new endpoints. Deleting code rarely gets a demo or a release note. But over the life of a system, removing the right code is some of the most valuable work a team does.

## Every line has a running cost

A line of code is not a one-time cost. Once it ships, someone has to read it, test it, keep it working with new dependencies and understand it before changing anything nearby. That cost repeats for as long as the code exists, often for years.

The trouble is that nobody sends an invoice for it. The cost shows up indirectly: slower onboarding, longer builds, more places for bugs to hide and more hesitation before every change.

## Where dead weight hides

In most mature codebases you find the same kinds of leftovers:

- **Old feature flags.** The experiment ended long ago, but both branches are still in the code and every reader has to work out which one is live.
- **Endpoints nobody calls.** Added for a client that no longer exists, still deployed, still part of the attack surface.
- **Forgotten helpers.** Three slightly different functions that format a date, because nobody knew the first one existed.
- **Config for retired environments.** Settings and scripts for servers that were switched off years ago.
- **Commented-out code.** Kept "just in case", when version control already keeps it far better.

Each one is small. Together they make a system heavier than it needs to be.

## Why deleting feels risky

Teams avoid deletion for understandable reasons. Nobody is sure what still depends on the code. The person who wrote it has left. Removing it has no visible upside in the next sprint. So it stays, and the pile grows.

The way out is to make deletion safe and routine, not heroic.

## How to delete safely

**Measure before you remove.** Add usage metrics or logs to the endpoint, flag or job you suspect is dead. A few weeks of zero traffic is a far better argument than a guess.

**Deprecate in steps.** Mark it deprecated, warn the callers you know about, then switch it off behind a flag before removing the code. If something breaks, turning it back on is quick.

**Lean on tests and version control.** Good tests tell you what the code actually does. Version control means nothing is truly lost, you can always find it again.

**Give flags an expiry date.** When a feature flag is created, decide when it should be removed and who owns that. Stale flags are one of the easiest wins.

**Delete in small pull requests.** A focused removal is easy to review and easy to revert. A giant cleanup branch is neither.

## A habit that helps

Once a quarter, pick the part of the system people complain about most and ask one question before adding anything to it: what can we take out? Make a short list of candidates, spend a few hours checking usage, then do one or two small removals. It's not much, but done regularly it stops a codebase from slowly silting up.

## Make it count as real work

The biggest change is cultural. If a team only counts features shipped, deletion will always lose. So count it. Mention it in reviews, in planning and in demos. "We removed two unused services and a few thousand lines, and the build is faster" is a perfectly good update.

Fewer lines mean fewer moving parts and less for the next person to learn. The systems that age well are usually not the ones that grew the most. They are the ones where somebody kept removing what was no longer needed.

Deleting code isn't cleanup for when there is spare time. It's real engineering work, and it deserves to be planned and recognised like any other.

When did you last delete more code than you wrote in a week?
