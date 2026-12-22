title: 5 mistakes teams make with AI agents
slug: ai-agent-mistakes
order: 4
description: Autonomy before guardrails, no tool-call logs, trusting benchmarks, one giant prompt and ignoring cost per task. What goes wrong with AI agents and what to do instead.
short: Treat an agent like a new hire.
tags: AI Agents, LLM, Software Engineering
reel: agent-mistakes
---
AI agents are moving from demos into real workflows. By agent I mean a model that can decide on steps and call tools, not one that only answers a question. That's powerful, and it also means the failure modes look more like distributed-systems problems than chatbot problems.

Here are the five mistakes I see most often, and what to do instead.

## 1. Autonomy before guardrails

The demo works, so the agent gets access to everything: send emails, update records, run scripts. Then one odd input sends it down the wrong path and nothing stops it.

Start the other way around. Give the agent the smallest set of permissions that does the job. Make tools read-only where you can. Put a human approval step in front of anything that sends, pays, deletes or can't be undone. Limit how many steps or tool calls one run can make. You can always loosen these later, once you have evidence that it behaves.

## 2. No logging of tool calls

When a normal service fails, you look at the logs. When an agent fails, many teams find they have the final answer and nothing else. Which tools did it call? With what arguments? What came back? Why did it choose that path?

Treat every agent run like a trace. Log the prompt version, every tool call with its inputs and outputs, the intermediate decisions and the final result, all tied to one run id. It costs a little storage and saves hours the first time someone asks "why did it do that?"

## 3. Trusting benchmarks instead of your own data

Public benchmarks are useful for picking a shortlist of models. They don't tell you how a model will do on your documents, your tools and your users' strange questions.

Build a small evaluation set from real cases: 50 to 100 tasks with the expected outcome. Run it every time you change the model, the prompt or a tool. Track success rate, cost and time per task. It doesn't need to be fancy; a spreadsheet and a script is fine to start with. What matters is that changes are measured, not guessed.

## 4. One giant prompt that nobody can debug

Agents tend to grow a single prompt that does everything: the persona, ten rules, three output formats and edge cases added after each incident. After a few months nobody knows which line does what, and every fix breaks something else.

Break the work into smaller steps with clear inputs and outputs. One step classifies the request, one retrieves context, one acts. Keep prompts in version control like code, review changes and test them against your eval set. Smaller pieces are easier to reason about, and easier to swap when a better model comes along.

## 5. Ignoring the cost per task

Token prices look tiny, so cost gets ignored until the monthly bill arrives. Agents loop, retry and call tools, and a single task can quietly turn into dozens of model calls.

Measure cost per completed task from day one, not cost per call. Set a budget per run and stop when it's exceeded. Use smaller models for simple steps like routing or extraction, and save the bigger model for the hard reasoning. Cache what you can. Often the cheapest improvement is simply fewer steps.

## Treat an agent like a new hire

The idea that ties all five together is a new hire. You wouldn't give someone admin access on their first day. You'd give them a narrow job, check their work, keep a record of what they did and widen their responsibility as they earn trust.

Agents deserve the same treatment:

- Small permissions first.
- Every action recorded.
- Judged on your real work, not on someone else's test.
- Clear, reviewable instructions.
- A budget they have to respect.

None of this is glamorous. It is what separates an agent that impresses in a demo from one a team actually relies on.

Which of these has bitten your team so far?

This started as a [LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7541049924281409536/).
