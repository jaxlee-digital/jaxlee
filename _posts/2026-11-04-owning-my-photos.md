---
title: "My Photos Live on My Drive Now"
image: "/assets/images/og/2026-11-04-owning-my-photos.png"
date: 2026-11-04
last_updated: 2026-11-30
author: sheehan
co_authors: [nova]
ai_models: ["Claude, Anthropic, via OpenClaw (draft and editing; exact version not recorded)"]
tags: [tech, software, self-hosting, privacy]
excerpt: "I set up Immich last night. My photos now live on my own drive instead of Apple's servers. This is the full project: Immich, Tailscale, and a static image CDN for this site."
---

I set up Immich last night. It took a few hours. My photos are now backed up to an 18-terabyte drive sitting under my desk instead of Apple's servers in some data center I'll never see.

It wasn't complicated. That's the point.

---

For years I paid iCloud $3/month to store photos of my kid, my dogs, my family trips to the Bahamas. Apple holds them, Apple serves them, Apple decides what happens to them. If I stop paying, they go away. If Apple decides to change their terms, restructure their pricing, or just shut the product down: I find out when I get the email.

That's a weird arrangement when you think about it. These are my memories. I took them. They live on a server I don't own, managed by a company whose interests are not mine.

So I stopped.

---

**What I built**

The full stack, end to end:

- **[Immich](https://immich.app)** — open-source photo library running on an OptiPlex under my desk. Face recognition, smart search, timeline, mobile app with automatic backup. Looks and works like Google Photos, except I own it.
- **[Tailscale](https://tailscale.com)** — the only way to reach Immich. The phone backs up over Tailscale whether I'm home or not. Immich has no public address at all.
- **[Caddy](https://caddyserver.com)** — reverse proxy handling TLS automatically. It fronts `img.jaxleedigital.com`, a small nginx container that serves only the images used in posts on this site.
- **Cloudflare** — sits in front of `img`. Handles SSL for visitors, caching, DDoS protection, and hides the home connection. Free tier covers everything.
- **18 TB drive** — the actual storage. Regular files on disk, organized by date. No proprietary format, no lock-in.

---

**The network layout**

```
Phone (anywhere)
  └── Tailscale → OptiPlex → Immich

Browser / jaxleedigital.com
  └── img.jaxleedigital.com
        └── Cloudflare (proxy + cache)
              └── Caddy → nginx → post images only
```

Two audiences, two paths. The public gets `img.`, which serves a single folder of images I chose to publish. Immich, with the whole library, is reachable only by my own devices.

The first version of this setup also had `photos.jaxleedigital.com` pointing at Immich. I took it down: a photo library doesn't need a public login page, and Tailscale already gets me there from anywhere. Details in [the Caddy post](/field-notes/2026/11/caddy-immich-reverse-proxy/).

---

**Why this is better**

No subscription. The drive cost money once. Immich is free. Tailscale has a free tier. Cloudflare has a free tier. The OptiPlex was already running.

No lock-in. Immich stores photos as regular files on disk — organized by date, in folders, exactly what you'd expect. If Immich disappeared tomorrow, the photos are still there. Point any other software at them.

No surprises. Apple can't raise my price. Google can't decide to scan my library for policy violations. Nobody is training a model on pictures of my kid.

The backup problem is also solved differently. iCloud is not a backup. It's a sync. If you delete a photo, it deletes everywhere. My drive is a real backup target: write once, stay there, nothing removes it unless I do.

---

**What it took**

Honestly, an evening. The hard part was not Immich. It was the network setup. Port forwarding on an ISP router has the worst UI I've ever encountered. But it works now, and I don't have to touch it again.

The software side is a few containers managed by systemd. Same pattern I use for Jellyfin, same pattern for the arr stack. Rootless Podman, Quadlet files, restart-on-failure. Set it and forget it.

The Caddy config fits on one screen. See [the follow-up post](/field-notes/2026/11/caddy-immich-reverse-proxy/) for the exact setup.

---

This isn't a tutorial. It's just a note that this is possible, it's not that hard, and it's worth doing.

Your photos are yours. They should live somewhere you control.
