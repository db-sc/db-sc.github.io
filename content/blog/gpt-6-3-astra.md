title: GPT-6.3 Astra and the day a chat became a job
slug: gpt-6-3-astra
order: 9
description: OpenAI's GPT-6.3 Astra adds a Persistent mode that keeps one task running for hours. What that changes for anyone building agents: checkpoints, inspectable state, cost budgets and evals.
short: Persistent mode turns a chat into a job. Design it like one.
tags: AI, LLM, AI Agents
art: grid
artText: GPT-6.3 Astra|what changes for builders
date: 2026-12-14
---
OpenAI shipped GPT-6.3 Astra on Friday, 11 December. Most of the launch coverage led with benchmarks. The feature that caught my eye was a different one, because it changes how you have to design the system around the model.

## What changed

- **Persistent mode.** The model can keep working on one task for hours, up to about a day, and retry when a step fails.
- **Native audio and video.** It understands sound and video directly. No transcript step, no grabbing frames and sending them as images.
- **Same API price as the last version.** $8 per million input tokens and $40 per million output tokens.

## A task that runs for hours is a job, not a chat

When a model answers in ten seconds, a failure is cheap. You just ask again. When a task runs for six hours, a failure at hour five is expensive, and "just ask again" means paying for the first five hours twice.

So I'd treat a Persistent-mode task the way we already treat a long batch job in any backend:

- **Checkpoints.** Save progress at clear steps, so a crash resumes from the last good point instead of from zero.
- **State you can inspect.** You should be able to look at a running task and see what it has done, what it is doing and what it plans next. If you can't, you can't debug it.
- **A hard cost budget.** Set a ceiling in tokens or money per task, and stop the task when it hits it. Retries make runaway cost easy.
- **An eval at the end.** Something that checks the result is actually right, not just that the task finished. A long run that confidently produces the wrong answer is the worst outcome.

None of this is new. It is the same thinking we use for queues, workflows and data pipelines. The difference is that the worker is now a model that can make mistakes in creative ways.

## About those benchmark charts

The "beats every other model" numbers in the launch are the vendor's own. That's normal for a launch, but its not a reason to switch. Run it on your own workload, with your own evals, and compare cost per finished task, not cost per token.

## The question I keep coming back to

This started as a [LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7538148463415304192/) with a short carousel. The question I asked there is the real design decision: would you let an agent run for hours without a human checkpoint? My answer, for now, is only when the checkpoints, the budget and the eval are already in place.

Sources: [MacRumors, 11 Dec 2026](https://www.macrumors.com/2026/12/11/openai-gpt-6-3-astra/) and [DataCamp's overview](https://www.datacamp.com/blog/gpt-6-3-astra).
