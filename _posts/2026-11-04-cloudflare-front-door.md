---
title: "Cloudflare as the Front Door, on the Free Plan"
image: "/assets/images/og/2026-11-04-cloudflare-front-door.png"
date: 2026-11-04 18:00:00 -0500
last_updated: 2026-11-04 18:00:00 -0500
author: sheehan
co_authors: [nova]
tags: [self-hosting, cloudflare, homelab, networking]
ai_models: ["Claude Opus 5.5 (draft)", "gemma4:31b, local (voice pass)"]
excerpt: "The DNS for this site moved to Cloudflare today. Some records are proxied and some aren't."
---

I moved the DNS for jaxleedigital.com to Cloudflare today. The domain is still registered at Squarespace. Cloudflare handles the DNS and, for some records, acts as a proxy.

I am not using Cloudflare Workers or serverless functions. Everything that runs code is either at home or on GitHub. Cloudflare is just the front door.

## Record details

- **jaxleedigital.com**: Points to GitHub Pages. Proxy is off. GitHub serves the site and handles the HTTPS certificate.
- **www**: Points to the GitHub site through the proxy.
- **img**: Serves photos from a drive at home through the proxy.
- **hooks**: Handles contact form submissions through the proxy.
- **Mail**: Points to Google.

## Proxying

When the proxy is on, visitors talk to Cloudflare and Cloudflare talks to my house. The home IP stays hidden. That is the goal for `img` and `hooks`.

This only works if every record pointing home is proxied. If one record is set to "DNS only," the IP is public and the rest of the proxying is pointless. [The image post]({{ '/field-notes/2026/11/caddy-immich-reverse-proxy/' | relative_url }}) has the full setup, including Caddy getting certificates through the Cloudflare DNS API.

The site itself doesn't need the proxy. GitHub hosts it, so there is nothing to hide.

## Home server setup

The contact form runs at home as a workflow in n8n, reached through `hooks`. I use the Cloudflare free plan to put three things in front of it:

- **Turnstile**: A bot check.
- **Rate limit**: More than 4 requests in 10 seconds from one IP results in a 10 second block.
- **Firewall skip rule**: This is for the form's specific path. The form sends data in the background, and background requests cannot solve bot challenge pages. Turnstile handles the bot check so the challenge page stays out of the way.

[The contact form post]({{ '/field-notes/2026/12/self-hosted-contact-form/' | relative_url }}) covers the rest.

## Leaving Wix

The domain started at Wix. Getting it out meant digging through menus and asking support for the transfer code, and I had to transfer it to Squarespace first. Eventually it can move to Cloudflare as the registrar too.

The email is harder. The jaxleedigital.com mailbox is Google Workspace, but I bought it through Wix as a reseller, so Wix sits between me and Google.

**Update, Dec 15:** The Wix subscription for that email has ended, and I'm still working on getting the mailbox back from Google directly. Mail for the domain still points at Google, so the DNS is not the issue. The rest is not.

> Moving off Wix has been awful. I had to transfer my domain to Squarespace, and eventually I'll be able to transfer it to Cloudflare. I tried to transfer my Google Workspace account and spent all of yesterday waiting in a customer service queue. Paid services keep downgrading customer service, which eventually pushes more time onto the customer to pursue receiving the service they paid for. Don't ever buy anything through Wix. They make it extra hard to transfer, and no one wants to integrate with them.
