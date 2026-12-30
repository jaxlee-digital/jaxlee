---
title: "3D printing log"
image: "/assets/images/craft/desk-2026-05-14.jpg"
date: 2026-04-27
last_updated: 2026-12-27 09:00:00 -0500
ai_models: ["Claude Opus 5.5 (draft)", "gemma4:31b, local (voice pass)"]
author: sheehan
co_authors: [nova]
tags: [craft, 3d-printing, tech]
excerpt: "Running log of prints off the Bambu Lab A1 mini."
cover: /assets/images/craft/desk-2026-05-14.jpg
hero: /assets/images/craft/desk-2026-05-14.jpg
hero_alt: "Desk with the Bambu Lab A1 mini 3D printer and recent prints."
---

Running log of prints off the **Bambu Lab A1 mini**.

## Printing station

<figure>
  <img src="{{ '/assets/images/craft/printing-station.jpg' | relative_url }}"
       alt="Bambu Lab A1 mini on a desk, flanked by external filament spool holders with multiple colors loaded, painted skate decks on the wall behind.">
</figure>

## Filaments

- **AMOLEN PLA Matte, Terracotta**: 1.75mm. Favorite.
  [Amazon](https://a.co/d/04BJXoLc)
- **Overture PLA, Gray Blue**: 1.75mm. Favorite.
- **Polymaker PolyTerra PLA, Muted Purple**: 1.75mm. Favorite.
- **Bambu Lab PLA Metallic, Gold**: 1.75mm.
- **Elegoo PLA**: 1.75mm. Prone to breakage. I store filaments with
  desiccant packets when not in use, and I've subjected all my active
  spools to extended humid conditions with rarely any breakage, but
  Elegoo is the exception. It's the only one of the four spools I keep
  loaded on the AMS that breaks with any regularity.

## 2026-12-27: Chalk wheel with gripping sockets

I saw a store-bought chalk wheel with six jumbo sidewalk chalks around a plastic hub. I wanted a version where each socket grips the chalk, similar to the ChalkGripz holder by Makers Mashup on MakerWorld.

Nova designed it in Python. Each socket opening has springy fingers that start 1 mm narrower than the chalk, so the chalk pushes them apart and they hold on. This fits chalk about 1 mm larger or smaller than the set size. There's a slot on top to push out worn-down stubs with a thumb, and a groove near the opening for a hair tie to add extra grip. It prints flat in one piece without supports.

<figure>
  <img src="{{ '/assets/images/craft/chalk-wheel-render.jpg' | relative_url }}"
       alt="Nova's 3D render of a green six-armed chalk wheel, each arm holding a jumbo sidewalk chalk in a different pastel color.">
  <figcaption>Nova's render with six chalks loaded, before the first print.</figcaption>
</figure>

I haven't printed it yet. I'm starting with a 25-minute test piece with single sockets for 23, 24 and 25 mm chalk to find the right fit.

Files, with the Python generator, are in [maker-projects/chalk-wheel](https://github.com/jaxlee-digital/maker-projects/tree/main/chalk-wheel):

- [Chalk wheel](https://github.com/jaxlee-digital/maker-projects/raw/main/chalk-wheel/chalk-wheel.stl): print flat, as exported. Sized for 24 mm chalk.
- [Test piece](https://github.com/jaxlee-digital/maker-projects/raw/main/chalk-wheel/chalk-wheel-test.stl): 23, 24 and 25 mm sockets, marked with 1, 2 and 3 notches.

## 2026-12-18: Hinged box with clip latches

This has been a great box. It has a knuckle hinge along the back and two bow-tie clips on the front that press into pockets across the seam. The clips print flat with slits in each wing, which lets them flex along the layers instead of snapping. I like these clips, just not for everything.

<figure>
  <img src="{{ '/assets/images/craft/hinged-box-clip-closeup.jpg' | relative_url }}"
       alt="Close-up of two dark green bow-tie clips seated in raised pockets on the side of the cream box.">
</figure>

<figure>
  <img src="{{ '/assets/images/craft/hinged-box-hinge.jpg' | relative_url }}"
       alt="Back of the cream box held in a hand, showing alternating rounded hinge knuckles along the seam.">
</figure>

### Next: a bigger version

Nova rebuilt the box from scratch to fill the A1 mini's bed: 160 x 120 mm, 60 mm tall plus a 25 mm lid. The jaxlee digital logo is a separate badge that sits on a plain lid. Everything snaps together: the hinge has no pin, and the clips click into notched pockets. I haven't printed it yet. First, I'll run two 10-minute test pieces to check the clip fit and the hinge.

<figure>
  <img src="{{ '/assets/images/craft/jaxlee-box-render.jpg' | relative_url }}"
       alt="Nova's 3D render of the larger box: cream body and lid, the jaxlee digital logo in peach on the lid, two green bow-tie clips on the front.">
  <figcaption>Nova's render of the larger version, before the first print.</figcaption>
</figure>

Files, with the Python generator, are in [maker-projects/jaxlee-box](https://github.com/jaxlee-digital/maker-projects/tree/main/jaxlee-box):

- [Body](https://github.com/jaxlee-digital/maker-projects/raw/main/jaxlee-box/jaxlee-box-body.stl): print upright.
- [Lid](https://github.com/jaxlee-digital/maker-projects/raw/main/jaxlee-box/jaxlee-box-lid.stl): print top face down. Flat top, no logo.
- [Logo badge](https://github.com/jaxlee-digital/maker-projects/raw/main/jaxlee-box/jaxlee-box-logo-badge.3mf): its own piece, printed face up, with the logo raised in a second color. Glue or tape it on the lid. One-color version: [STL](https://github.com/jaxlee-digital/maker-projects/raw/main/jaxlee-box/jaxlee-box-logo-badge.stl).
- [Clips](https://github.com/jaxlee-digital/maker-projects/raw/main/jaxlee-box/jaxlee-box-clips.stl): 4 clips, 2 are spares.
- Test pieces: [latch](https://github.com/jaxlee-digital/maker-projects/raw/main/jaxlee-box/test-latch.stl) and [hinge](https://github.com/jaxlee-digital/maker-projects/raw/main/jaxlee-box/test-hinge.stl).

## 2026-12-12: FunHouse weather house enclosure

The [weather and air quality house]({{ '/field-notes/2026/12/pyportal-weather-air-lights/' | relative_url }}) needed a case. Nova and I built one in plain Python using Adafruit's CAD model of the FunHouse. The screen is the front door. Roof LEDs shine through attic windows. The particle sensor sits in a side wing behind shuttered windows.

The first test print showed that the back-wall screw bosses blocked the board, so they moved. The reprint is pending.

Nova also made a clip version with no screws. The back wall hooks in on one side and clicks into place on the other, and the sensors press onto pegs. It hasn't been printed yet, so a 15-minute test piece comes first.

<figure>
  <img src="https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/test-print-top.jpg"
       alt="First test print from above: FunHouse and both sensors fitted in the original white shell.">
</figure>

Files, with the generator and build notes, are in [maker-projects/aio-weather-lights](https://github.com/jaxlee-digital/maker-projects/tree/main/aio-weather-lights#enclosure):

- Screw version: [shell](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-shell.stl), [back](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-back.stl), [roof caps](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-roof-caps.stl), [shutters](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-shutters.stl).
- Clip version: [shell](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-shell-clip.stl), [back](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-back-clip.stl), [roof caps](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-roof-caps-clip.stl), same shutters, and the [test piece](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/clip-test.stl).

## 2026-05-13: Sparkle Motion electronics holder

Printed holder for an Adafruit Sparkle Motion mini (ESP32-S3 LED
controller). Articulated arms grip the board; clip arm on the side
for routing.

<figure>
  <img src="{{ '/assets/images/craft/electronics-holder.jpg' | relative_url }}"
       alt="3D-printed electronics holder cradling an Adafruit Sparkle Motion mini board, with articulated white and orange arms.">
</figure>

## 2026-05-13: Switch 2 Joy-Con grips

Four colors. One set each: mint, blue, lavender, coral.

<figure>
  <img src="{{ '/assets/images/craft/joycon-grips.jpg' | relative_url }}"
       alt="Four 3D-printed Switch 2 Joy-Con grips in mint, blue, lavender, and coral.">
</figure>

## 2026-04-27: Articulated dragons

Per request from Jaxon. Designer credit: @sabor3d.

<figure>
  <img src="{{ '/assets/images/craft/dragon-prints-dashboard.jpg' | relative_url }}"
       alt="Two articulated 3D-printed dragons, one pink and one white, posed on a car dashboard.">
</figure>

## 2026-03-14: Framework Desktop front-panel tiles

Printed the red checkered tiles on the front of the Framework Desktop
that runs the local LLM box.

<figure>
  <img src="{{ '/assets/images/craft/framework-desktop-tiles.jpg' | relative_url }}"
       alt="Framework Desktop with custom 3D-printed red checkered tiles inserted into the front panel.">
</figure>
