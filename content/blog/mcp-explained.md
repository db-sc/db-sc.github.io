title: What MCP actually does, in plain words
slug: mcp-explained
order: 1
description: The Model Context Protocol is one standard plug between AI applications and the tools and data they need. What it is, how a request flows and when to use it.
short: One standard plug between models and tools.
tags: AI, MCP, AI Agents
reel: mcp-explained
---
If you have used an AI assistant that can read your files, query a database or open a ticket, someone had to wire that up. Before MCP, every assistant and every tool needed its own custom integration. MCP, the Model Context Protocol, is an open standard that replaces those one-off connections with one common plug.

## The USB-C comparison

The easiest way to think about it is a USB-C port. Your laptop doesnt need a special socket for each brand of monitor or drive. It speaks one standard, and anything that speaks the same standard just works.

MCP does that for AI applications. A tool or data source is exposed once as an MCP server. Any AI application that supports MCP can then use it. Write the integration once, use it in many places.

## The three pieces

There are three roles to keep in mind:

- **Host:** the application the person is using, such as a chat app or an IDE with an AI assistant.
- **Client:** the part inside the host that keeps a connection open to one server.
- **Server:** a small program that exposes capabilities, for example "search the wiki" or "read this table".

A server can offer three kinds of things. **Tools** are actions the model can call, like creating an issue or running a query. **Resources** are data the application can read, like a file or a record. **Prompts** are reusable templates a user can pick. Under the hood the messages are JSON-RPC, and a server can run locally over standard input and output or remotely over HTTP.

## What happens in a single request

Say you ask an assistant: "How many open bugs are tagged payments?"

1. The host has already connected to an issue-tracker MCP server and asked which tools it offers. The server described a `search_issues` tool and its parameters.
2. The model sees that tool description next to your question and decides to call it with the right filters.
3. The client sends the call to the server. The server runs the real query against the tracker and returns the result.
4. The model reads the result and writes the answer for you.

The model never talks to the tracker directly. It only sees a described tool and the result that comes back. That separation is the whole point.

## Why architects should care

From an architecture point of view, MCP is mostly about boundaries.

**Fewer integrations to maintain.** Without a standard, connecting five AI apps to five systems can mean twenty-five integrations. With MCP it is closer to five servers and five clients.

**A clear security edge.** The server is where you decide what is allowed. It can use its own credentials, stay read-only, filter rows and log every call. The model gets capabilities, not passwords.

**Swappable models.** Because tools are described in a standard way, you can change the model or the host application without rewriting your integrations.

**Reusable tools.** A good internal server, like "search our runbooks", becomes something every team can plug in instead of something each team rebuilds.

## What MCP does not do

It is worth being clear about the limits too. MCP does not make a model smarter or decide which tool is right. That still depends on good tool descriptions, sensible defaults and evaluation.

It also doesn't secure things for you. A server that exposes a "run any SQL" tool is exactly as dangerous as it sounds, standard protocol or not.

A few practical rules I would follow:

- Keep tools narrow and well named. `get_invoice_by_id` beats `database`.
- Start read-only. Add write tools once you trust the logs.
- Log every tool call with its inputs and outputs, so a bad run can be explained.
- Treat tool output as untrusted input, since it can contain text that tries to steer the model.

## Getting started

The fastest way to understand MCP is to build a tiny server. Two tools, a few lines each, plugged into a desktop client. Once you watch a model discover your tool and call it on its own, the idea clicks.

I put a minimal starter on GitHub for exactly that: [mcp-server-starter](https://github.com/db-sc/mcp-server-starter).

What would be the first tool you'd expose to your team's assistant?

This started as a [LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7537227711010910209/). The conversation in the comments there is worth a read too. There is also a 26-second version on [YouTube](https://youtube.com/shorts/kiJjWJ4hsEA), in my own words.
