# Jaxlee

Personal site. Photography, software, woodworking, 3D printing, writing.

## Local dev

```bash
bundle install
bundle exec jekyll serve
# http://127.0.0.1:4000/jaxlee/
```

## Structure

- `_posts/` — blog posts
- `_photography/`, `_software/`, `_woodworking/`, `_3dprinting/` — collection items
- `_layouts/`, `_includes/` — templates
- `assets/css/main.css` — styles
- `_data/nav.yml` — nav order
- `_config.yml` — site config (set `baseurl: ""` when a custom domain is attached)

## Nova

Much of this site is built with Nova, an AI assistant (pronoun: it). Nova is meant to be portable: its personality, memory and skills live in plain files, so it can move to another agent framework or model and stay Nova. Its skills and standards are public in [agent-kit](https://github.com/jaxlee-digital/agent-kit). More: [jaxleedigital.com/authors/nova](https://jaxleedigital.com/authors/nova/).

## Deploy

GitHub Pages builds automatically from the `main` branch.

## New entry

Create a file in the appropriate collection folder:

```
---
title: "Piece title"
date: 2026-04-21
cover: /assets/images/piece-cover.jpg
---

Body in markdown.
```
