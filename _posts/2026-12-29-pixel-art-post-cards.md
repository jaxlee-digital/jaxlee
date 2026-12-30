---
layout: post
date: 2026-12-29 21:25:06 -0500
last_updated: 2026-12-29 21:25:06 -0500
title: "The little pictures on the posts"
author: sheehan
co_authors: [nova]
ai_models: ["OpenAI GPT-6 Astra (draft and structure)", "GPT-OSS 120B (local voice review)"]
tags: [design, jekyll]
image: /assets/images/og/default.png
excerpt: "The post artwork starts as a small grid of text, not a large image."
---

I use little pictures on this site as [pixel-art cards](https://github.com/jaxlee-digital/jaxlee/blob/main/.agents/skills/pixel-art-card/SKILL.md). One shows a feed symbol for the reader, another a picture for the photo library, and a J for the site itself. They give each post a recognizable mark without turning everything into a stock photo.

Each card begins as a text file, 40 columns by 21 rows. Every character maps to a color. A short Python script with Pillow draws the grid, turning each cell into a 30-pixel square. The output is a 1200 by 630 PNG for link previews.

The palette matches the site’s warm paper, dark ink and rose-gold colors. I add a few extra shades to separate subjects. The source stays tiny, readable and easy to change in git.

The default card is the pixelated Jaxlee mark. It gives posts without their own artwork a consistent image. Photographs and project-specific cards keep their place.

*AI credit: OpenAI GPT-6 Astra (OpenAI, via OpenClaw) drafted this explanation from the site’s artwork files and rendering script. GPT-OSS 120B (OpenAI, locally via Ollama) reviewed the voice.*
