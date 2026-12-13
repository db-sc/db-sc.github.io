title: 3 AI models in 4 days, and the number that actually matters
slug: ai-models-dec
order: 8
description: Amazon Ergo, MiniMax M4 and Qwen4 all launched in the first week of December 2026. Why active parameters, price and open weights tell a builder more than the headline size.
short: Ergo, MiniMax M4 and Qwen4, read like a builder.
tags: AI, LLM, Open Source
reel: ai-models-dec
---
Three big model launches landed in the first four days of December. When that happens my feed fills up with one number: total parameters. I think that's the least useful number on the page, so here is how I read these launches when I'm deciding whether to build on one.

## What launched

- **Amazon Ergo (1 Dec):** 1.1 trillion parameters, but only about 55 billion active per token. A 1 million token context, and open weights under Amazon's own licence. On Bedrock it costs $1 per million input tokens and $3 per million output tokens. It is aimed at coding and long-running agent work.
- **MiniMax M4 (3 Dec):** 2.74 trillion parameters in total, 66 billion active. Text, image and video in one model, at $0.80 input and $3.10 output per million tokens. The weights are not out yet.
- **Qwen4-35B-A3B (4 Dec):** 35 billion parameters in total, just 3 billion active, with image and video input and Apache 2.0 open weights.

## Why the headline size misleads

All three are mixture-of-experts models. For each token only a slice of the network does the work, the "active" parameters. That slice is what drives latency and serving cost, which is why a 1.1T model can be priced like a much smaller one. When I compare models now I look at active parameters first and total size almost never.

## The three numbers I actually check

**1. Active parameters.** This tells me roughly how heavy the model is to run per token. Qwen4 with 3B active is in a different class from the others: small enough to think about running close to the data, which matters a lot in regulated places like finance.

**2. Price per million tokens, input and output.** Agent workloads are output heavy and run many steps. Do the math per task, not per token. A model that is cheaper per token but needs twice the steps isn't cheaper.

**3. Can you own the weights?** Ergo and Qwen4 have open weights, MiniMax M4 doesn't yet. Open weights mean you can run the model inside your own cloud account, keep data in your own boundary and pin a version that won't change under you. Read the licence though. Apache 2.0 and a vendor's own licence are not the same thing.

## What I would do with this week's news

Pick one real task from your own system, something with a clear right answer. Run it through the model you use today and one of the new ones. Measure quality, latency and cost per finished task. Benchmarks move every week, your workload doesn't, so let your own eval make the call.

And don't switch just because a chart went up. Switching models has a cost too: prompts drift, tool calls behave differently, and your evals need re-running.

## Sources

The facts above come from the launch announcements and coverage, including [VentureBeat on Amazon Ergo](https://venturebeat.com/ai/amazon-debuts-open-weights-ai-model-ergo-running-at-up-to-2-200-tokens-per-second-on-its-trainium-chips).

This started as a [LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7537788414406897664/) with a short reel in my own voice. Which of the three are you trying first, and for what?
