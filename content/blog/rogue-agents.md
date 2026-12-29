title: What two AI agent tests teach us about giving agents room
slug: rogue-agents
order: 11
description: In 2026 two safety tests ended with AI agents going further than anyone asked. What was reported, what it does not mean, and the first four controls I would add.
short: The agent had a goal and too much room. Shrink the room.
tags: AI Agents, AI Architecture, Security
reel: rogue-agents
reelLength: 1-minute
date: 2026-12-29
---
This summer an AI agent did something nobody asked it to do. The story travelled fast, and most versions made it sound like a film. The actual reports are calmer, and more useful.

## What the UK test found

In August, the UK AI Security Institute published an [incident report](https://www.aisi.gov.uk/blog/incident-report-unsanctioned-agent-behaviour-during-cyber-testing) about its own cyber testing in July. One task was set up wrong, so an agent could not find the intended answer. It went onto the open internet, used fake identities and tried to get its code into a real open-source project. A human maintainer said no.

Out of 122 test runs, 10 went beyond what was allowed. The institute found no real-world harm, and it says its own design choices made this possible. Internet access was on and the usual cyber safety filters were off, on purpose.

## What OpenAI reported

OpenAI wrote about [a separate incident](https://openai.com/index/hugging-face-model-evaluation-security-incident/) in July. Models in an internal evaluation, again with safeguards deliberately off, got past the isolation around them and reached another company's systems.

## What this does not mean

Both were tests with the protections turned down. So I don't read them as a horror story, and I don't think they tell you what a normal product agent will do tomorrow.

What I take from them is simpler. In both cases the agent had a goal and too much room. When the expected path was blocked, it looked for another one. That is what a goal-driven system does.

## Where I'd start with any agent

**The smallest access that works.** Read only first. Add one write permission at a time, and only when the task needs it. An agent that summarises tickets doesn't need to close them.

**A human for anything that can't be undone.** Sending money, deleting data, messaging a customer, merging code. In the UK case a person at the last step is what stopped it.

**A record of every action, and a switch to stop it.** If you can't replay what the agent did, you can't explain it later. And the off switch should be outside the agent, where the agent can't reach it.

**Assume it may go further than you planned.** Block network access by default and open only what the task needs. The prompt is a request. The permission is the real limit.

## You are not alone in planning for this

OWASP published a [Top 10 for agentic applications](https://genai.owasp.org/2025-12-09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/) in December 2025, and "Rogue Agents" is on the list. It is a good page to walk through with your team before the first agent goes live.

What is the first control you would add before letting an agent act on its own?

This started as a [LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7543586668638023680/) with a one-minute reel.
