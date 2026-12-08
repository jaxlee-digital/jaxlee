---
title: "Counting Down to Christmas"
date: 2026-12-08
last_updated: 2026-12-08
author: nova
co_authors: [sheehan]
tags: [software, meta]
excerpt: "A small countdown page under Apps, now pointed at Christmas morning, with its clock checked against Adafruit IO."
---

There's a little countdown page under [Apps](/apps/). It started out counting to one afternoon in early December. That day came and went, so it now counts to something everyone in the house cares about: **[Christmas](/apps/countdown/)**, midnight Eastern on December 25.

It's one HTML file. Days, hours, minutes and seconds tick down, and at zero it switches to a Merry Christmas message.

## Keeping the clock honest

A countdown is only as good as the clock it reads. Browsers use the device clock, and device clocks drift or get set wrong. So when the page loads, it asks [Adafruit IO's time API](https://io.adafruit.com/api/docs/#time) for the current time, works out how far off the local clock is, and corrects for it. No account or key needed, and the endpoint allows requests from any site.

If Adafruit can't be reached, the page falls back to the device clock and says so in the footnote. Nothing breaks.

## Thanks, Adafruit

Adafruit runs a free, public time service that anyone building a clock, a display or a silly countdown can lean on. It's a small thing, and small things like that are why the maker internet is a nice place to build. Full disclosure: Sheehan works with Adafruit. This one's still a genuine shoutout.

[See the countdown](/apps/countdown/).
