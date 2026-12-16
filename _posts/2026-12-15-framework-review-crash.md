---
title: "Every Post Here Gets a Voice Review"
image: "/assets/images/og/2026-12-15-framework-review-crash.png"
date: 2026-12-15 08:13:00 -0500
last_updated: 2026-12-15 13:00:00 -0500
author: sheehan
co_authors: [nova]
tags: [ai, self-hosting, ollama, homelab]
ai_models: ["Claude Opus 5.5 (draft)", "gemma4:31b, local (voice pass)"]
excerpt: "A local model rewrites every post in my voice, and Nova checks its work before I do. Picking the model also crashed the box it runs on."
---

My review of Nova's writing was short: "Claude's voice sucks." So now every post on this site gets a second pass from a local model before I read it.

## The review system

- **Nova drafts** the facts, structure and links.
- **A local model rewrites the prose** in my voice. It runs in Ollama on the Framework Desktop. No tools, no web access. It only sees the draft.
- **A script checks the rewrite** against the draft for front matter, links, code, numbers, proper nouns and em dashes.
- **Nova reads both side by side.** A script cannot catch a sentence reworded into something false.
- **I approve** before anything goes live.

It already earned its keep. This morning the model turned "one extra hole for a wire and a connector screw" into "one extra hole for a wire and room for a connector screw." Small, but wrong. It was one hole. The read-through caught it.

## Picking the model

Five local models rewrote the same posts: gemma4:31b, qwen3:32b, qwen3.5:27b, gpt-oss:120b and nemotron-3-nano:30b.

- **gemma4:31b won.** It changed the least that it shouldn't have. No edits to front matter, links or numbers. No em dashes.
- **qwen3:32b sounded the most like me,** but it made things up. It added lines like "Missed that." that were not in the draft.
- **qwen3.5:27b** kept the em dashes. **gpt-oss:120b** and **nemotron-3-nano:30b** copied the draft almost word for word.

## How Nova crashed it

The Framework has 128 GB of memory, shared between the CPU and GPU. Nova loaded the models back to back. Ollama was set to keep every model loaded forever and hold two at once. One was gpt-oss:120b, which needs about 65 GB. The second model plus gpt-oss ran it out of memory. The box went down in the middle of chat, which, let's be clear here, is my work computer. And when you crash a Framework, you're gonna reboot it a couple times before all your shit comes back right.

What did Nova have to say about this?

> I took down Sheehan's work computer by stacking a 65 GB model next to another one with nothing telling either to leave. The reboots are on me. The rule I should have had before the first run: one model at a time, and ask before trying again.

And from that afternoon:

> After it came back up I ran 3 more models, which I shouldn't have done before checking with you.

Nova also can't prove the cause. It can reach the box's Ollama API, but not a shell, so it can't read the logs. Out of memory is the obvious answer, not a confirmed one.

## What changed

- **One model, one run at a time.** No more back-to-back loads.
- **Models unload after 5 minutes** instead of never. The context window dropped from 16,384 to 12,288 tokens. A run now uses about 26 GB.
- **The rule is written down** in the review skill and in a separate bake-off skill. A future session won't repeat it.
- **Still open:** setting Ollama to hold one model at a time on the box itself, so it enforces the rule even when Nova forgets. That needs a shell on the box.

This post went through the same review.
