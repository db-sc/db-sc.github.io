title: RAG or fine-tuning? They solve different problems
slug: rag-vs-fine-tuning
order: 2
description: RAG gives a model facts at answer time. Fine-tuning teaches it a habit. How to choose, and why most teams should start with RAG.
short: Facts, use RAG. Behaviour, fine-tune.
tags: AI, RAG, LLM
reel: rag-vs-finetuning
play: quiz
---
Every few weeks someone asks me which is better, RAG or fine-tuning. It's a fair question, but it's a bit like asking whether a library card is better than a training course. They do different jobs.

## The short version

RAG (retrieval-augmented generation) is an open-book exam. When a question comes in, the system searches your documents, picks the most relevant passages and hands them to the model together with the question. The model answers from what is in front of it, and it can point to where the answer came from.

Fine-tuning is a training course. You show the model many examples of the input and output you want, and its weights change so it does that thing more naturally. It learns a habit: a tone, a format, a narrow task it repeats thousands of times.

So the rule of thumb I use is simple. If the problem is facts, use RAG. If the problem is behaviour, fine-tune. If it's both, start with RAG.

## Why facts belong in retrieval

Facts change. Prices change, policies change, product docs get rewritten every sprint. If you bake facts into weights, you have to retrain every time they move, and you can never be fully sure which version the model remembers.

With retrieval, updating a fact means updating a document. The index picks it up and the next answer uses it. You also get citations almost for free, because you know exactly which chunks were passed in. For anything regulated, like finance, that traceability matters alot more than a slightly smoother answer.

Private data is the other big reason. RAG lets you keep sensitive documents in your own store and apply the access rules you already have, so a user only retrieves what they are allowed to see. With fine-tuning, whatever went into training is inside the model for everyone who can call it.

## Where fine-tuning actually wins

Fine-tuning is great when you need consistency that prompting can't reliably give you. A few examples:

- A strict output format, such as a particular JSON shape or a house style for reports.
- A narrow, high-volume task, like sorting support tickets into your own categories.
- A smaller, cheaper model that needs to perform like a bigger one on one specific job.

In these cases you are not teaching the model new facts. You are teaching it how to behave. Once that behaviour is in the weights you can use shorter prompts, which also cuts latency and cost per call.

## The common mistake: fine-tuning too early

The pattern I see most often goes like this. A team builds a quick prototype, the answers are not good enough, and someone says "we need to fine-tune". Weeks later they have a training pipeline, a dataset that is already out of date and answers that are still wrong, because the real problem was never the model.

Before you touch training, work through the cheaper levers in this order:

1. **Chunking.** Are documents split in places that keep the meaning together? A table cut in half is useless to retrieve.
2. **Retrieval.** Are the right chunks actually coming back? Try hybrid search (keyword plus vector) and read the top results by hand for twenty real questions.
3. **The prompt.** Is the model told to answer only from the context, and to say when it does not know?
4. **An eval set.** Write down 50 to 100 real questions with the answers you expect. Without this you are tuning by feel.

Fixing these four usually gets you most of the way. You also learn a lot about your own data, which you need anyway.

## When you really need both

Sometimes you do need both. A support assistant might need RAG for the current product docs and a light fine-tune so it always answers in the company's tone and format. That's a perfectly good design.

The order still matters. Get retrieval and evaluation right first, then fine-tune for the behaviour that prompting can't fix. If you fine-tune first, every later change to retrieval has to be re-tested against a model that has already moved.

## A quick checklist

- The answer depends on information that changes: RAG.
- The answer must cite a source: RAG.
- Different users may see different data: RAG.
- The output must follow a strict format every time: consider fine-tuning.
- One narrow task runs at huge volume: consider fine-tuning a smaller model.
- Not sure yet: build an eval set first, then decide.

If you want to try the retrieval side yourself, I put a tiny harness on GitHub that compares chunking and retrieval settings with recall@k and MRR: [rag-eval-harness](https://github.com/db-sc/rag-eval-harness).

Which one did your team reach for first, and would you make the same call again?

This started as a [LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7539238007351033856/), and there is a 26-second version on [YouTube](https://youtube.com/shorts/oz2UUqmrlbY) too.
