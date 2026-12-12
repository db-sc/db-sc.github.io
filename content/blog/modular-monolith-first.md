title: Start with a modular monolith, split later
slug: modular-monolith-first
order: 3
description: Microservices on day one slow most young teams down. How a modular monolith keeps boundaries clean, and the three reasons that justify splitting a module out.
short: A modular monolith first. Split with a reason.
tags: Software Architecture, Microservices, System Design
reel: modular-monolith
---
A lot of new products start with microservices on day one. It feels like the grown-up choice. In practice it is one of the most common ways for a young team to slow itself down.

## What microservices really cost

Microservices solve real problems: independent scaling, independent deploys and teams that can work without stepping on each other. But each service brings its own pipeline, deployment, monitoring and on-call surface. A function call becomes a network call that can time out, retry and fail halfway. Data that used to live in one database is now split, so a simple report turns into a distributed query.

For a small team still working out what the product is, that overhead arrives long before any of the benefits do.

## The modular monolith

The alternative is not a big ball of mud. It is a modular monolith: one application and one deploy, but with clean modules inside.

Each module owns a clear part of the business, say billing, accounts or notifications. It has its own folder or project, its own internal models and a small public interface that other modules use. Other modules never reach into its tables or internals directly.

The rules that make it work:

- **Real boundaries.** Modules talk through explicit interfaces, not by importing each other's internals. Enforce it with project references or an architecture test, not good intentions.
- **Data ownership.** Each module owns its tables. If another module needs that data, it asks through the interface.
- **Business names.** Modules should match how the business talks about the product, not technical layers.

You get most of the clarity of services without a network in the middle.

## Splitting becomes a cut, not a rewrite

The payoff comes later. Because each module already has a boundary and owns its data, pulling one out into its own service is mostly mechanical. The interface becomes an API, the in-process call becomes a network call and the module's tables move to their own database. You are cutting along a line that already exists, not untangling years of shared code.

Martin Fowler made a similar case in his "MonolithFirst" article: it is hard to draw good service boundaries before you understand the domain, and a well structured monolith is a safer place to learn it.

## When to split a module out

Split a module out only when you have a concrete reason. The three I look for:

1. **It needs to scale differently.** One part of the system has very different load, like a heavy import job or a busy public API, and scaling the whole application for it is wasteful.
2. **Teams keep colliding in the same code.** Two teams keep blocking each other's releases or editing the same files, and a separate deploy would let them move on their own.
3. **It has to deploy on it's own.** A different release cadence, a different runtime or stricter compliance rules mean it really needs its own lifecycle.

If none of these apply, keep it in. No reason, no split.

## Common objections

**"We'll have to rewrite it later anyway."** Not if the boundaries are real. That is the whole point of keeping modules clean from day one.

**"A monolith can't scale."** One application can run as many identical instances as you need behind a load balancer. Many products never outgrow that.

**"We want to use different languages."** Sometimes that is a valid reason to split. Often it is a preference, and it comes with a real hiring and maintenance cost.

## The short version

Start with one app and clean modules. Give every module a real boundary and its own data. Split a module out when it needs to scale differently, when teams keep colliding, or when it truly has to deploy separately. Until then, enjoy having one thing to build, test and run.

What made your team split its first service?
