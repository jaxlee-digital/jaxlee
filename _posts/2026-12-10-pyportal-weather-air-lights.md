---
title: "A Weather and Air Quality House, Built From My Parts Bin"
image: "https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/desk-glow.jpg"
date: 2026-12-10
last_updated: 2026-12-15 13:15:00 -0500
author: sheehan
co_authors: [nova]
tags: [tech, hardware, circuitpython, adafruit, 3d-printing, craft]
ai_models: ["Claude Opus 5.5 (draft, code, enclosure design)"]
excerpt: "A PyPortal weather screen, a FunHouse air-quality hub and an LED strip that glows with the weather, built in an afternoon from parts I already had. With a printable house to put it in."
cover: https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/desk-glow.jpg
---

Adafruit has always tried to lower the barrier to becoming a maker. They've done countless things toward that: the Learn guides, CircuitPython, plug-in sensors, boards that show up as a USB drive. Adafruit IO and WipperSnapper are a huge no-code push on top of that: flash a board from the browser, pick sensors from a menu, and watch the data land on a dashboard without writing a line. WipperSnapper's boot file also helped me sort out which firmware each of my boards was actually running. And nearly all of it is open source, from CircuitPython and the libraries to WipperSnapper and the board designs, so when something doesn't fit, you can read the code, change it, and keep iterating on your own data. AI takes those efforts even further. It can get someone with little experience a long way, fast.

Here's a project that proves it. I outlined what I wanted, showed Nova photos of every component in my parts bin, and named the frameworks I wanted to use: CircuitPython and Adafruit IO. I had it running in almost no time, with one small soldering job. I'll admit I nailed it for not having picked up an iron in years.

Full disclosure: I work with Adafruit. This is still a genuine shoutout.

![The parts bin: Feathers, an SCD-30 CO2 sensor and an APDS9960, still in their bags](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/parts.jpg)

## What it does

Three boards, one job each:

- **A PyPortal** on my desk shows the weather with a little drawn weather picture, outdoor air quality, indoor air, and a garden page with today's rain and a "skip watering" hint. Tap the screen to switch pages.
- **A FunHouse** is the air hub. It reads particulates (PM2.5), CO2, temperature and humidity, logs everything to Adafruit IO, and shows it all on its screen. Its five roof LEDs each light up for one reading.
- **A Sparkle Motion Mini** drives a 4 m NeoPixel strip with one steady color: the weather, unless any air reading is bad. Then it turns pink. Time to open a window.

![The NeoPixel strip glowing blue under my desk](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/desk-glow.jpg)

![The finished house on the shelf, roof LEDs glowing purple, next to the PyPortal in its stock white case](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/finished-on-shelf.jpg)

Weather and outdoor air quality come from [Open-Meteo](https://open-meteo.com/), which is free and needs no API key. Adafruit IO keeps the history and gives me an on/off toggle and brightness slider for the strip on my phone.

## The parts

All of it was already in my bin:

- [Adafruit PyPortal](https://www.adafruit.com/product/4116): the weather screen
- [Adafruit FunHouse](https://www.adafruit.com/product/4985): the air hub
- [Sparkle Motion Mini](https://www.adafruit.com/product/6160): the LED driver
- [PMSA003I air quality sensor](https://www.adafruit.com/product/4632): particulates (PM2.5)
- [SCD-30](https://www.adafruit.com/product/4867): true CO2, plus temperature and humidity
- [NeoPixel strip, 60 LEDs/m, 4 m](https://www.adafruit.com/product/1461)
- STEMMA QT cables and a 5V 3A USB-C power supply

## The genius of STEMMA QT and I2C

This part deserves its own section. Hooking up two sensors used to mean soldering headers, reading pinouts and running a nest of jumper wires. Here it was two cables.

**I2C** is a two-wire bus: one wire carries data, one carries a clock. Every device on the bus has its own address, so many sensors can share the same two wires. The PMSA003I answers at `0x12` and the SCD-30 at `0x61`. The FunHouse's own built-in sensors sit on the same bus at different addresses. The board asks each one for its reading by address, and they never collide.

**STEMMA QT** is Adafruit's small, keyed 4-pin connector for that bus: power, ground, data and clock. It's compatible with SparkFun's Qwiic. Every STEMMA QT board has two ports wired together, so you daisy-chain them:

```
FunHouse ──QT──> PMSA003I ──QT──> SCD-30
```

No soldering, no pinout lookups, no getting it backwards: the plug only fits one way. Either port on a sensor works. Adding a third sensor later is one more cable.

In code, the whole bus is one object, and each sensor is one line:

```python
try:
    i2c = busio.I2C(board.SCL, board.SDA, frequency=50000)  # SCD-30 likes 50 kHz
except (AttributeError, ValueError):
    i2c = board.I2C()


def init_sensor(name, factory):
    try:
        sensor = factory()
        print(name, "found")
        return sensor
    except Exception as err:  # pylint: disable=broad-except
        print(name, "not found:", err)
        return None


pm_sensor = init_sensor("PMSA003I", lambda: PM25_I2C(i2c, None))
scd = init_sensor("SCD-30", lambda: adafruit_scd30.SCD30(i2c))
```

## Three boards, and why

I started with the sensors on the Sparkle Motion Mini, since it sits next to the strip. It reads them fine, but its original ESP32 has no extra memory (PSRAM). After CircuitPython, the libraries and the sensors loaded, it had about 40 KB free, and every secure connection to Adafruit IO failed with `MemoryError()`.

The fix was to give each board the job it's good at. The FunHouse has an ESP32-S2 with 2 MB of PSRAM, so it handles the sensors and Adafruit IO, and it serves a tiny status page on my home network. The Sparkle Motion Mini asks for it every 30 seconds over plain HTTP, which costs almost nothing, and just sets the color. If the FunHouse is ever unreachable, the strip falls back to weather colors.

```
 PMSA003I + SCD-30 --QT--> FunHouse --HTTPS--> Adafruit IO <--HTTPS-- PyPortal
                              |                                         ^
                 /status (home network)                           Open-Meteo
                              v
                    Sparkle Motion Mini --> NeoPixel strip
```

The FunHouse decides the strip's final color, so changing the theme only ever means updating the FunHouse:

```python
@server.route("/status")
def status_route(request):
    state["strip_seen"] = time.monotonic()
    indoor_aqi = wc.pm25_to_aqi(state["pm25"])
    level = wc.overall_level(state["co2"], state["pm25"], state["humidity"],
                             state["temp"], state["outdoor_aqi"])
    if state["condition"] is None and level == 0:
        color = None  # let the strip use its own weather until we have ours
    else:
        color = list(wc.pick_color(state["mode"], state["condition"] or "cloudy", level)[0])
    return JSONResponse(request, {
        "level": level,
        "color": color,
        "mode": state["mode"],
        "max_brightness": state["max_brightness"],
        "condition": state["condition"],
        "is_day": state["is_day"],
        "co2": state["co2"],
        "pm25": state["pm25"],
        "indoor_aqi": indoor_aqi,
        "outdoor_aqi": state["outdoor_aqi"],
    })
```

## A color theme instead of a traffic light

Green, yellow and red work, but they're not my style. Everything here uses one theme: **purple is good, blue is moderate, pink is bad.** The FunHouse screen, its five LEDs, the PyPortal and the strip all agree.

The strip shows the weather in the same family, with no white: vivid purple for clear, blue-violet for partly cloudy, periwinkle for clouds, sky blue for rain, deep indigo for storms. Pink is reserved for air: if any reading on the FunHouse goes bad, the strip turns pink.

```python
def overall_level(co2=None, pm25=None, rh=None, temp_f=None, outdoor_aqi=None):
    """Worst severity across the FunHouse air readings (same tiers as its screen/LEDs).

    Temperature is shown but NOT part of the alert: a warm
    room alone shouldn't turn the strip pink. temp_f is accepted and ignored.
    """
    colors = []
    if co2 is not None:
        colors.append(co2_color(co2))
    if pm25 is not None:
        colors.append(aqi_color(pm25_to_aqi(pm25)))
    if rh is not None:
        colors.append(rh_color(rh))
    if outdoor_aqi is not None:
        colors.append(aqi_color(outdoor_aqi))
    return max([severity(c) for c in colors] + [0])


def temp_gradient(temp_f, cold=50.0, hot=95.0):
    """Sky blue (cold) to pink (hot) for the PyPortal's big temperature."""
    if temp_f is None:
        return THEME_NONE
    t = max(0.0, min(1.0, (temp_f - cold) / (hot - cold)))
    c1, c2 = THEME_OK, THEME_WARN  # sky blue -> pink
    r = round(((c1 >> 16) & 255) + t * (((c2 >> 16) & 255) - ((c1 >> 16) & 255)))
    g = round(((c1 >> 8) & 255) + t * (((c2 >> 8) & 255) - ((c1 >> 8) & 255)))
    b = round((c1 & 255) + t * ((c2 & 255) - (c1 & 255)))
    return (r << 16) | (g << 8) | b
```

Two details that mattered:

- **Temperature isn't part of the alert.** A warm afternoon in Florida shouldn't turn the strip pink. It's still on every screen.
- **Humidity gets a plain-English label, tuned for Florida.** "Comfortable" up to 55%, "Bit humid" to 60%, then "Humid" and "Too humid". The EPA's advice is to keep indoor humidity under 60%; above that, mold and dust mites move in.

## LEDs don't see color like screens do

The first purple looked pink on the FunHouse's LEDs. Red reads much stronger on an LED than on a screen, so a purple that looks right on the display is too red on the lights. The fix is a separate, bluer palette just for the LEDs:

```python
LED_COLORS = {
    wc.THEME_GOOD: (90, 0, 255),    # purple
    wc.THEME_OK: (0, 110, 255),     # sky blue
    wc.THEME_WARN: (255, 0, 120),   # pink
    wc.THEME_BAD: (255, 0, 50),     # hot pink
    wc.THEME_WORST: (255, 0, 10),   # deep pink-red
}
```

## The one soldering job

The Sparkle Motion Mini has bare pads for the strip, so three wires got soldered: data to pad 32, power to 5V, ground to G. Wire through the hole, heat the pad and the wire together, and feed in rosin-core solder until it forms a shiny cone.

My first data joint looked fine and didn't work. The strip stayed dark until I reheated it with a little fresh solder. If your strip stays dark and the board says it's sending colors, reflow the data joint first.

![Sparkle Motion Mini in 3D-printed helping hands](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/helping-hands.jpg)

![Soldering the strip's data, power and ground wires to the Sparkle Motion Mini](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/soldering.jpg)

## Not melting a USB port

240 NeoPixels at full white draw about 14 amps. Nothing on my desk supplies that. Instead of hoping, the code estimates the current for the color it's about to show and dims the strip to stay under a budget:

```python
def limit_brightness(color, brightness):
    """Cap brightness so the estimated strip current stays under MAX_AMPS.

    WS2812B: about 20 mA per color channel at full, plus ~1 mA idle per LED.
    """
    per_led = sum(color) / 255 * 0.020 * brightness
    amps = ACTIVE_PIXELS * per_led + NUM_PIXELS * 0.001
    if amps <= MAX_AMPS or per_led == 0:
        return brightness
    allowed = (MAX_AMPS - NUM_PIXELS * 0.001) / ACTIVE_PIXELS / (sum(color) / 255 * 0.020)
    return max(0.0, min(brightness, allowed))
```

## Logging everything

The FunHouse sends all seven readings (indoor PM2.5, PM10, CO2, temperature and humidity, plus outdoor temperature and AQI) to Adafruit IO in one batched request every two minutes, using the REST API directly:

```python
def aio_publish(values):
    """Send several feed values in ONE request (group data API)."""
    body = {"feeds": [{"key": k, "value": v} for k, v in values.items()]}
    with requests.post(AIO_BASE + "/groups/default/data", json=body,
                       headers=AIO_HEADERS, timeout=20) as resp:
        if resp.status_code not in (200, 201):
            raise RuntimeError("Adafruit IO HTTP %d" % resp.status_code)
```

## A house for the FunHouse

The last time I worked with STL files, I modified the enclosure for my PyPortal. I needed one extra hole for a wire and a connector screw. It took forever. I spent most of that time trying to get the bevel edge right. Now I can create this in a few minutes.

![The finished house on the shelf, roof LEDs glowing purple, next to the PyPortal in its stock white case](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/finished-on-shelf.jpg)

The FunHouse is shaped like a house, so its enclosure is one too: a Florida-coastal cottage. I designed it with Nova in plain Python, straight from Adafruit's CAD model of the board, sketching changes on paper and iterating on renders until it looked right. It prints on a Bambu A1 mini with no supports:

- **The FunHouse is the main house.** The screen sits flush in the wall like a recessed front door, and the five roof LEDs shine through round attic windows.
- **The PM2.5 sensor lives in a one-story wing** with a 45 degree hip roof, behind two big shuttered windows that let room air in.
- **The CO2 sensor hides behind the FunHouse,** facing out a window in the back wall, so the whole house is only about 23 mm deep.
- **The front yard is engraved:** a paver sidewalk whose open paver is the reset button, a mailbox, grass and shrubs.
- **The USB-C cable** runs straight in through a long window on the main house's right side.

Iterating was the easy part. I'd sketch a change on paper, snap a picture, rant into the microphone, send it to Nova, and walk out the door. By the time I was back there was a new render to look at. The shutters came straight from the front of my house.

![My pencil sketch of the house: main house with round attic windows, a wing with two windows, a sidewalk and a mailbox](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/sketch.jpg)

![The real thing: blue Bahama shutters and roof brackets on the front of my house](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/shutters-inspiration.jpg)

![The house from the front: FunHouse screen as the front door, wing with shuttered windows, engraved yard](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/enclosure-front.png?v=2)

![From the front right: wing on the left with its hip roof, shuttered windows, and back-wall screw tabs on the right wall](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/enclosure-front-right.png?v=2)

![The back wall: open grid for airflow, sensor mounts and captive-nut screw bosses](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/enclosure-back.png?v=2)

Download the STL files:

- [funhouse-shell.stl](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-shell.stl) ([3D preview](https://github.com/jaxlee-digital/maker-projects/blob/main/aio-weather-lights/enclosure/funhouse-shell.stl)): front, walls and roofs. Print face down, as exported
- [funhouse-back.stl](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-back.stl) ([3D preview](https://github.com/jaxlee-digital/maker-projects/blob/main/aio-weather-lights/enclosure/funhouse-back.stl)): back wall and sensor mounts. Print flat, pads up
- [funhouse-roof-caps.stl](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-roof-caps.stl) ([3D preview](https://github.com/jaxlee-digital/maker-projects/blob/main/aio-weather-lights/enclosure/funhouse-roof-caps.stl)): glue-on roof caps for a small front overhang. White or a roof color
- [funhouse-shutters.stl](https://github.com/jaxlee-digital/maker-projects/raw/main/aio-weather-lights/enclosure/funhouse-shutters.stl) ([3D preview](https://github.com/jaxlee-digital/maker-projects/blob/main/aio-weather-lights/enclosure/funhouse-shutters.stl)): five Bahama shutters. Print in a second color and glue one above each window

Hardware comes from a standard M2.5 nylon standoff kit: M2.5 x 8 mm screws and nuts for the FunHouse, four 6+6 mm male-female standoffs for the SCD-30, M2.5 x 12 mm screws and nuts for the PMSA003I, and four M2.5 x 8 mm screws into nuts dropped in hex pockets for the back wall. Those pockets sit in the wing's bottom corners and in two small tabs on the right wall, outside the board's outline. Nylon screws won't bite into printed plastic, so nothing relies on that. The design files and the scripts that generate them are in the [enclosure folder](https://github.com/jaxlee-digital/maker-projects/tree/main/aio-weather-lights/enclosure).

The first test print was off. The original screw posts sat right where the FunHouse has to slide in from the back, so the board wouldn't go in. Snap a picture, rant into the microphone, send it, walk out the door: that was all it took to get it right. The posts moved, the wing moved to the left in the same round, and the design script now refuses to build if anything blocks the board again.

![First test print from above: FunHouse and both sensors fitted in the original white shell](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/test-print-top.jpg)

![First test print from the side: the PM2.5 sensor in the wing next to the FunHouse](https://img.jaxleedigital.com/photos/posts/pyportal-weather-air-lights/test-print-side.jpg)

## Bumps along the way

Not everything was plug-and-play. If you're building something similar (or you're an AI agent helping someone do it), these are the things that cost us time:

**PyPortal and Wi-Fi**

- **"Expected 01 but got 00" means old Wi-Fi firmware.** My PyPortal had 2019 firmware (1.2.2) on its ESP32 co-processor. It joined Wi-Fi fine, then failed every HTTPS request with current libraries. Updating to current [nina-fw](https://github.com/adafruit/nina-fw) fixed it: load the PyPortal passthrough UF2, flash the `.bin` with `esptool --before no-reset`, then double-tap reset and put CircuitPython back. Your files survive. Adafruit's [upgrade guide](https://learn.adafruit.com/upgrading-esp32-firmware) has the passthrough files.
- **Check which firmware is actually running.** My boards still had WipperSnapper from an old experiment. A `boot_out.txt` file means CircuitPython; `wipper_boot_out.txt` means WipperSnapper.
- **Old `secrets.py` files are obsolete.** Current CircuitPython reads Wi-Fi and API keys from `settings.toml`.
- **2.4 GHz only, micro-USB, and watch for charge-only cables.**

**Sparkle Motion Mini (original ESP32)**

- **No USB drive.** Original ESP32 boards don't show up as `CIRCUITPY`. Flash CircuitPython with `esptool` (the whole `.bin` at `0x0`), then copy files over the serial REPL.
- **Raw REPL gotcha for script writers:** the `>` prompt often arrives in the same chunk as the `raw REPL; CTRL-B to exit` banner. If your uploader waits for a *second* `>`, it hangs forever. Ours did.
- **Release DTR/RTS** when opening the serial port yourself, or the auto-reset circuit can hold the chip in reset.
- **No PSRAM means no HTTPS to Adafruit IO.** We got from 30 KB free to 44 KB by dropping the `adafruit_io` library (it imports MiniMQTT even if you only use HTTP), batching feeds and closing sockets, and it still wasn't enough. Moving that job to a board with PSRAM was the real fix. Plain HTTP (public weather data, the local status page) works fine.

**FunHouse (ESP32-S2)**

- **If double-tapping reset doesn't bring up the `HOUSEBOOT` drive**, the bootloader was likely replaced by older firmware. Hold BOOT, tap RESET, release BOOT to reach the chip's built-in bootloader, then flash the CircuitPython `.bin` with `esptool --chip esp32s2`.

**Sensors and LEDs**

- **The SCD-30 likes a slower I2C clock.** It uses clock stretching, so we run the bus at 50 kHz.
- **Keep the temperature sensor away from the board.** Next to the FunHouse, the SCD-30 read 84°F with 78°F outside. In the enclosure the CO2 sensor faces out the back wall, away from the board's heat.
- **Wire the strip's input end.** Data flows one way: the arrows printed on the strip should point away from your wires.
- **Budget power before you plug in.** The first run off a PC USB port was capped at 0.5 A and lit only the first 30 LEDs so we could see them.

**Adafruit IO**

- **The built-in weather service needs IO+,** so this build uses Open-Meteo for weather and outdoor AQI.
- **The free tier allows 10 feeds and 30 data points a minute.** We log 9 feeds, batched.

## Code

Everything is on GitHub: **[jaxlee-digital/maker-projects](https://github.com/jaxlee-digital/maker-projects/tree/main/aio-weather-lights)**. Copy `settings.toml.example` to `settings.toml` on each board and add your own Wi-Fi, Adafruit IO key and coordinates.

## What's next

A tide and swell page for the PyPortal, and a portable soil probe for the garden.
