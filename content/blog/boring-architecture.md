title: Your first architecture should be boring
slug: boring-architecture
order: 5
description: Boring means the whole team understands it, you can debug it at 2 AM and it is cheap to run. Why exciting infrastructure should wait until the problem needs it.
short: If you can debug it at 2 AM, it is good.
tags: Software Architecture, System Design, Startups
reel: boring-architecture
---
There is a kind of architecture diagram that looks great in a pitch deck. Event sourcing, a service mesh, five different databases, each one the best tool for its slice of the problem. It's easy to get excited about one of those. For a first version, I think it is almost always the wrong call.

## What boring actually means

Boring doesn't mean old or lazy. It means three things.

**The whole team understands it.** Not just the person who designed it. If one engineer goes on leave and nobody else can explain how a request flows through the system, that's a risk, not a design.

**You can debug it at 2 AM without a diagram.** When something breaks, the path from symptom to cause should be short. One database you can query. Logs in one place. A deploy you can roll back with one command.

**It's cheap to run.** Fewer moving parts means fewer things to host, patch, monitor and pay for. That money and attention can go into the product instead.

## Every exciting choice has a cost

Event sourcing, a service mesh, a graph database next to a document store next to a search cluster: each one is genuinely useful for some problems. Each one is also something new to learn, deploy, secure, monitor and keep upgraded.

Dan McKinley put this well in his essay "Choose Boring Technology". A team only has a few innovation tokens to spend. Spend one on the thing that makes your product different. Don't spend them all on infrastructure that a well understood database and a simple service could handle.

The costs show up in places that are easy to miss at design time:

- **Hiring and onboarding.** Every unusual component adds weeks before a new engineer is productive.
- **Failure modes.** More components means more ways to break, and more combinations of partial failure.
- **Operations.** Someone has to own upgrades, backups and capacity for every piece.
- **Data consistency.** Spreading data across several stores turns simple questions into distributed-systems problems.

## What a boring first version looks like

For most new products, a sensible starting point looks something like this:

- One deployable application, organised into clear modules.
- One relational database, used well, with migrations in version control.
- A simple background job runner for work that shouldn't block a request.
- Managed services for what you don't want to operate yourself, such as the database, file storage and email.
- Logs, metrics and alerts in one place from day one.

That setup carries a suprising amount of traffic. Plenty of successful products ran on something very close to it for years.

## Save the exciting tools for real problems

None of this means never using the advanced tools. It means using them when the problem actually needs them, and being able to say why.

Some honest signals:

- You need a full history of changes for audit or replay, and a table of current state isn't enough. Now event sourcing might be worth its cost.
- You run dozens of services and keep rewriting the same retry, encryption and traffic rules in each one. A service mesh might pay off.
- Search over your data is a core feature and the database's built-in search can't keep up. Add a search engine.

In each case you are adding complexity in exchange for a specific, measured benefit. That's the trade you want to make.

## The test I use

Before adding a new component, I ask two questions. Could we solve this with what we already run? And if it breaks in the middle of the night, who on the team can fix it?

If the answers are "yes, mostly" and "not sure", the exciting option can wait.

Boring systems are not the goal in themselves. They are what lets a small team spend its energy on the product instead of the plumbing.

What's the most "exciting" thing you've had to undo?
