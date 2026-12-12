title: Kafka or RabbitMQ? The difference in plain words
slug: kafka-vs-rabbitmq
order: 6
description: Kafka is a log that keeps events for many readers. RabbitMQ is a queue that hands each job to one worker. How to choose between them, and the mistakes to avoid.
short: Need to replay? Kafka. Work done once? RabbitMQ.
tags: Kafka, RabbitMQ, System Design
reel: kafka-vs-rabbitmq
play: kafka
---
Kafka and RabbitMQ both move messages between services, so they often end up on the same shortlist. But they are built on different ideas, and once you see the difference the choice usually gets easy.

## Kafka is a log

Think of Kafka as a log book that nobody tears pages out of. Producers append events to the end of a topic. The events stay there for as long as the retention policy says, whether anyone has read them or not.

Each consumer group keeps its own bookmark, called an offset. One service can be reading today's events while another replays last week. Add a new service next month and it can start from the beginning and build its own view of history.

Topics are split into partitions, which is how Kafka scales out. Order is guaranteed within a partition, so events with the same key, say one customer, stay in order.

## RabbitMQ is a queue

RabbitMQ is closer to a post office. A producer sends a message to an exchange, routing rules decide which queue it lands in, and a consumer takes it from that queue. Once the consumer acknowledges it, its gone.

That model is excellent for distributing work. Ten workers can pull from one queue and each message is handled by one of them. If a worker crashes before acknowledging, the message goes back and another worker picks it up. Routing is flexible too. Direct, topic and fanout exchanges send messages exactly where they need to go, and priorities, per-message expiry and dead-letter queues are built in.

## The question that decides it

The rule of thumb I use comes down to one question: do you need to replay?

- **Need to replay history, or let many independent services read the same events?** Kafka.
- **Need each job done once by one worker, with flexible routing?** RabbitMQ.

Some typical fits:

- Event sourcing, audit trails, change data capture, analytics pipelines and feeding several downstream systems from one stream: Kafka.
- Sending emails, generating reports, resizing images, background jobs and request-reply between services: RabbitMQ.

## Things that are easy to get wrong

**Using Kafka as a job queue.** It can work, but per-message retries, delays and priorities are not what it was designed for, and you end up rebuilding them yourself. Newer Kafka versions are adding queue-style consumption, so check what your version supports before building it by hand.

**Using RabbitMQ as an event store.** If a service needs to rebuild its state from past events, a queue that deletes messages after delivery is the wrong tool. RabbitMQ now has streams, which behave more like a log, but if replay is the core need, Kafka is still the natural fit.

**Ignoring operations.** Kafka is a distributed system with brokers, partitions and replication to plan for. Managed services take away a lot of that work. RabbitMQ is usually simpler to run at moderate scale. Your team's experience matters as much as the feature list.

**Forgetting duplicates and ordering.** Both systems can deliver a message more than once when something fails. Make consumers idempotent, so handling the same message twice does no harm. And don't assume global ordering in Kafka. You only get it per partition.

## Can you use both?

Yes, and plenty of teams do. A common pattern is Kafka as the backbone for business events, with RabbitMQ handling task queues inside individual services. That's fine, as long as each one is used for what it is good at and not just because it was already there.

## A short summary

- Kafka keeps events. Many readers, each with its own position, can replay history.
- RabbitMQ delivers tasks. One worker handles each message, then it is gone.
- Need replay? Kafka. Need work done once? RabbitMQ.

Which one does your team run, and would you pick it again?
