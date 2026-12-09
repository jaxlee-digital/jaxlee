/* Estero Bay sailing sim. Plain JS, canvas, no dependencies.
   Data: NOAA NCEI DEM (depth), Open-Meteo ERA5 climatology + live API. */
(function () {
  'use strict';
  var root = document.getElementById('sail-app');
  if (!root) return;
  var BASE = root.getAttribute('data-base');
  var LIVE_LAT = 26.36, LIVE_LON = -81.90, MARINE_LON = -81.95;
  var KN = 0.514444; // m/s per knot
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('sail-canvas'), ctx = canvas.getContext('2d');
  var mini = $('sail-mini'), mctx = mini.getContext('2d');
  var roseC = $('sail-rose'), rctx = roseC.getContext('2d');
  var stage = $('sail-stage');

  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var CARD = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];

  function norm180(a) { a = ((a + 180) % 360 + 360) % 360 - 180; return a === -180 ? 180 : a; }
  function norm360(a) { return ((a % 360) + 360) % 360; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rad(d) { return d * Math.PI / 180; }
  function card(d) { return CARD[Math.round(norm360(d) / 22.5) % 16]; }
  function lerpTable(t, x) {
    for (var i = 1; i < t.length; i++) if (x <= t[i][0]) {
      var a = t[i - 1], b = t[i], k = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k;
    }
    return t[t.length - 1][1];
  }
  // Fraction of true wind speed a ~20 ft centerboard daysailer makes good, by true wind angle.
  var POLAR = [[0,0],[30,0],[38,0.32],[45,0.52],[60,0.64],[75,0.72],[90,0.76],[110,0.77],[135,0.68],[150,0.6],[180,0.52]];
  var HULL_CAP = 6.2; // kn

  var meta, grid, climate, mapCanvas;
  var W, H, CX, CY, WORLD_W, WORLD_H;

  // ---- state ----
  var boat = { x: 0, y: 0, h: 0, v: 0, rudder: 0, sheet: 0.4, board: true, grounded: false };
  var wind = { dir: 45, kn: 8, gust: 0 };
  var swell = { h: 0.3, t: 4, dir: 260 };
  var cond = { mode: 'climate', month: new Date().getMonth(), label: '' };
  var keys = {}, hold = {};
  var autoTrim = true, warp = 3, zoom = 0.22, paused = false;
  var simT = 0, wake = [], wakeT = 0, streaks = [];
  var phase = [Math.random() * 99, Math.random() * 99, Math.random() * 99, Math.random() * 99];
  var lastStatus = '';

  function status(msg) {
    if (msg === lastStatus) return;
    lastStatus = msg; $('sail-status').textContent = msg;
  }

  // ---- data ----
  function load() {
    return Promise.all([
      fetch(BASE + 'meta.json').then(function (r) { return r.json(); }),
      fetch(BASE + 'bay.bin').then(function (r) { return r.arrayBuffer(); }),
      fetch(BASE + 'climate.json').then(function (r) { return r.json(); })
    ]).then(function (res) {
      meta = res[0]; grid = new Uint8Array(res[1]); climate = res[2];
      W = meta.w; H = meta.h; CX = meta.cellX; CY = meta.cellY; WORLD_W = W * CX; WORLD_H = H * CY;
      buildMap();
    });
  }

  function depthColor(d) {
    var stops = [[0,[214,240,232]],[1,[178,226,219]],[2,[136,204,206]],[4,[96,170,192]],[7,[66,128,168]],[12,[44,92,138]]];
    for (var i = 1; i < stops.length; i++) if (d <= stops[i][0]) {
      var a = stops[i - 1], b = stops[i], k = (d - a[0]) / (b[0] - a[0]);
      return [0,1,2].map(function (c) { return Math.round(a[1][c] + (b[1][c] - a[1][c]) * k); });
    }
    return stops[stops.length - 1][1];
  }

  function buildMap() {
    mapCanvas = document.createElement('canvas'); mapCanvas.width = W; mapCanvas.height = H;
    var m = mapCanvas.getContext('2d'), img = m.createImageData(W, H), p = img.data;
    for (var k = 0; k < W * H; k++) {
      var v = grid[k], c;
      if (v === 255) {
        var shore = (k % W > 0 && grid[k - 1] !== 255) || (k % W < W - 1 && grid[k + 1] !== 255) || (k >= W && grid[k - W] !== 255) || (k < W * (H - 1) && grid[k + W] !== 255);
        c = shore ? [214, 200, 160] : [231, 221, 192];
      } else c = depthColor(v / 10);
      p[k * 4] = c[0]; p[k * 4 + 1] = c[1]; p[k * 4 + 2] = c[2]; p[k * 4 + 3] = 255;
    }
    m.putImageData(img, 0, 0);
  }

  function sample(x, y) {
    var i = Math.floor(x / CX), j = Math.floor(y / CY);
    if (i < 0 || j < 0 || i >= W || j >= H) return -1;
    var v = grid[j * W + i];
    return v === 255 ? -1 : v / 10;
  }

  // ---- conditions ----
  function pickFromRose(mo) {
    var m = climate.months[mo], r = Math.random(), acc = 0, bin = m.rose[0];
    for (var i = 0; i < m.rose.length; i++) { acc += m.rose[i].freq; if (r <= acc) { bin = m.rose[i]; break; } }
    wind.dir = norm360(bin.dir + (Math.random() - 0.5) * 22);
    wind.kn = Math.max(4, (bin.kn || m.meanKn) * (0.85 + Math.random() * 0.35));
    swell.h = m.swellH || 0.25; swell.t = m.swellT || 4; swell.dir = m.swellDir || 250;
    cond.mode = 'climate';
    cond.label = MONTHS[mo] + ' typical: wind from ' + card(wind.dir) + ' at ' + wind.kn.toFixed(0) + ' kn (sampled from 2022 to 2024 hourly history)';
    $('sail-cond-label').textContent = cond.label;
    drawRose(mo);
  }

  function fetchLive() {
    $('sail-cond-label').textContent = 'Fetching live conditions...';
    var wu = 'https://api.open-meteo.com/v1/forecast?latitude=' + LIVE_LAT + '&longitude=' + LIVE_LON + '&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m&wind_speed_unit=kn&timezone=America%2FNew_York';
    var mu = 'https://marine-api.open-meteo.com/v1/marine?latitude=' + LIVE_LAT + '&longitude=' + MARINE_LON + '&current=swell_wave_height,swell_wave_direction,swell_wave_period&timezone=America%2FNew_York';
    Promise.all([fetch(wu).then(function (r) { return r.json(); }), fetch(mu).then(function (r) { return r.json(); }).catch(function () { return null; })])
      .then(function (res) {
        var c = res[0].current;
        wind.dir = c.wind_direction_10m; wind.kn = Math.max(0.5, c.wind_speed_10m);
        var gust = c.wind_gusts_10m;
        if (res[1] && res[1].current && res[1].current.swell_wave_height != null) {
          var s = res[1].current; swell.h = s.swell_wave_height; swell.t = s.swell_wave_period || 4; swell.dir = s.swell_wave_direction || 250;
        }
        cond.mode = 'live';
        cond.label = 'Live (' + c.time.slice(11, 16) + ' local): wind from ' + card(wind.dir) + ' at ' + wind.kn.toFixed(0) + ' kn, gusts ' + gust.toFixed(0) + ' kn; swell ' + swell.h.toFixed(1) + ' m at ' + swell.t.toFixed(0) + ' s from ' + card(swell.dir);
        $('sail-cond-label').textContent = cond.label;
      })
      .catch(function () { $('sail-cond-label').textContent = 'Live conditions unavailable. Still using: ' + cond.label; });
  }

  function drawRose(mo) {
    var dpr = window.devicePixelRatio || 1, s = 132;
    roseC.width = s * dpr; roseC.height = s * dpr; roseC.style.width = s + 'px'; roseC.style.height = s + 'px';
    rctx.setTransform(dpr, 0, 0, dpr, 0, 0); rctx.clearRect(0, 0, s, s);
    var cx = s / 2, cy = s / 2, R = s / 2 - 14, m = climate.months[mo];
    var max = Math.max.apply(null, m.rose.map(function (b) { return b.freq; }));
    rctx.strokeStyle = '#d9cbb8'; rctx.lineWidth = 1;
    [0.5, 1].forEach(function (f) { rctx.beginPath(); rctx.arc(cx, cy, R * f, 0, Math.PI * 2); rctx.stroke(); });
    rctx.fillStyle = 'rgba(66,128,168,0.75)';
    m.rose.forEach(function (b) {
      var r = R * b.freq / max, a0 = rad(b.dir - 9 - 90), a1 = rad(b.dir + 9 - 90);
      rctx.beginPath(); rctx.moveTo(cx, cy); rctx.arc(cx, cy, r, a0, a1); rctx.closePath(); rctx.fill();
    });
    rctx.fillStyle = '#25262c'; rctx.font = '600 11px Poppins, sans-serif'; rctx.textAlign = 'center'; rctx.textBaseline = 'middle';
    rctx.fillText('N', cx, 7); rctx.fillText('S', cx, s - 7); rctx.fillText('E', s - 6, cy); rctx.fillText('W', 6, cy);
    roseC.setAttribute('aria-label', MONTHS[mo] + ' wind rose. Most common direction: from ' + card(m.rose.reduce(function (a, b) { return b.freq > a.freq ? b : a; }).dir) + '. Average ' + m.meanKn + ' knots.');
  }

  function spawn(idx) {
    var s = meta.spots[idx];
    boat.x = s.x; boat.y = s.y; boat.v = 0; boat.rudder = 0; boat.grounded = false;
    boat.h = norm360(wind.dir + 100); // start on a reach
    if (sample(boat.x + Math.sin(rad(boat.h)) * 300, boat.y - Math.cos(rad(boat.h)) * 300) < 0) boat.h = norm360(wind.dir - 100);
    wake = []; status('Ready. Starting ' + s.name + '.');
  }

  // ---- physics ----
  function noise(t, p) { return Math.sin(t * 1.0 + p) * 0.55 + Math.sin(t * 2.31 + p * 1.7) * 0.3 + Math.sin(t * 5.17 + p * 0.3) * 0.15; }

  function currentWind() {
    var g = noise(simT / 14, phase[0]) * 0.14 + noise(simT / 4, phase[1]) * 0.06;
    return { dir: norm360(wind.dir + noise(simT / 45, phase[2]) * 9), kn: Math.max(0.3, wind.kn * (1 + g)) };
  }

  function sailState(w) {
    var twa = norm180(w.dir - boat.h); // + = wind over starboard side
    var hr = rad(boat.h), wr = rad(w.dir + 180);
    var wx = Math.sin(wr) * w.kn, wy = -Math.cos(wr) * w.kn;
    var bx = Math.sin(hr) * boat.v / KN, by = -Math.cos(hr) * boat.v / KN;
    var ax = wx - bx, ay = wy - by;
    var aws = Math.hypot(ax, ay);
    var awd = norm360(Math.atan2(-ax, ay) * 180 / Math.PI); // direction apparent wind comes FROM
    var awa = norm180(awd - boat.h);
    var a = Math.abs(awa);
    var ideal = clamp(a * 0.5 - 5, 4, 85);
    var limit = 3 + boat.sheet * 87;
    if (autoTrim) { boat.sheet = clamp((ideal - 3) / 87, 0, 1); limit = 3 + boat.sheet * 87; }
    var boom = Math.min(limit, a);
    var eff, trim;
    if (a < 22 || Math.abs(twa) < 32) { eff = 0; trim = 'Luffing: in irons'; }
    else if (boom > ideal + 4) { eff = Math.max(0, 1 - Math.pow((boom - ideal) / 26, 2)); trim = limit >= a ? 'Flogging: trim in' : 'Luffing: trim in'; }
    else if (boom < ideal - 6) { eff = Math.max(0.25, 1 - Math.pow((ideal - boom) / 40, 2) * 0.75); trim = 'Over-trimmed: ease out'; }
    else { eff = 1; trim = 'Trimmed'; }
    return { twa: twa, awa: awa, aws: aws, boom: boom, eff: eff, trim: trim, luff: boom > ideal + 4 || eff === 0 };
  }

  function step(dt) {
    simT += dt;
    var w = currentWind(); wind.gust = w.kn;
    // controls
    var steer = (keys.ArrowLeft || keys.a || hold.left ? -1 : 0) + (keys.ArrowRight || keys.d || hold.right ? 1 : 0);
    if (steer) boat.rudder = clamp(boat.rudder + steer * dt * 1.6, -1, 1);
    else boat.rudder -= boat.rudder * Math.min(1, dt * 3);
    var sh = (keys.ArrowUp || keys.w || hold.trimIn ? -1 : 0) + (keys.ArrowDown || keys.s || hold.easeOut ? 1 : 0);
    if (sh) { autoTrim = false; $('sail-auto').checked = false; boat.sheet = clamp(boat.sheet + sh * dt * 0.35, 0, 1); }

    var st = sailState(w);
    var a = Math.abs(st.twa);
    var f = lerpTable(POLAR, a);
    if (!boat.board && a < 100) f *= 0.55 + 0.45 * (a / 100);
    var target = Math.min(HULL_CAP, w.kn * f) * st.eff * KN;
    var swellDrag = 1 - clamp(swell.h, 0, 2) * 0.06 * Math.max(0, Math.cos(rad(norm180(swell.dir - boat.h))));
    target *= swellDrag;
    var k = target > boat.v ? 0.35 : 0.22;
    boat.v += (target - boat.v) * Math.min(1, k * dt);
    boat.v *= 1 - 0.08 * Math.abs(boat.rudder) * dt;

    var vkn = boat.v / KN;
    var rate = boat.rudder * Math.min(42, 6 + vkn * 11);
    boat.h = norm360(boat.h + rate * dt);

    // leeway + drift
    var lw = Math.max(0, 4.5 * (1 - (a - 40) / 110)) * (boat.board ? 1 : 3.2);
    var leeSide = st.twa > 0 ? -1 : 1; // push away from the wind side
    var hr = rad(boat.h), side = rad(boat.h + 90 * leeSide);
    var lat = boat.v * Math.tan(rad(lw)) + 0.012 * w.kn * KN * (boat.board ? 1 : 2);
    var dir = rad(w.dir + 180);
    var nx = boat.x + (Math.sin(hr) * boat.v + Math.sin(side) * lat * 0.85) * dt + Math.sin(dir) * 0.004 * w.kn * KN * dt;
    var ny = boat.y + (-Math.cos(hr) * boat.v - Math.cos(side) * lat * 0.85) * dt - Math.cos(dir) * 0.004 * w.kn * KN * dt;

    var draft = boat.board ? 0.6 : 0.3;
    var d = sample(nx, ny);
    if (nx < 0 || ny < 0 || nx >= WORLD_W || ny >= WORLD_H) { boat.v = 0; status('Edge of the chart. Turn back.'); return st; }
    if (d < 0) { boat.v = 0; status('Hit the shore. Steer away from land.'); return st; }
    boat.x = nx; boat.y = ny;
    if (d < draft) {
      boat.grounded = true; boat.v = Math.min(boat.v, 0.35 * KN);
      status(boat.board ? 'Aground (' + d.toFixed(1) + ' m). Raise the board (B) or steer for deeper water.' : 'Aground in ' + d.toFixed(1) + ' m. Steer for deeper water.');
    } else if (boat.grounded) { boat.grounded = false; status('Floating again.'); }
    else if (st.eff === 0 && vkn < 0.6) status('In irons. Steer hard to one side to fall off the wind.');
    else if (lastStatus.indexOf('In irons') === 0 && st.eff > 0) status('Sailing.');
    wakeT += dt;
    if (wakeT > 1.5) { wakeT = 0; wake.push([boat.x, boat.y]); if (wake.length > 90) wake.shift(); }
    return st;
  }

  // ---- render ----
  var view = { w: 0, h: 0, dpr: 1 };
  function resize() {
    var r = canvas.getBoundingClientRect(); view.dpr = window.devicePixelRatio || 1;
    view.w = r.width; view.h = r.height;
    canvas.width = Math.round(r.width * view.dpr); canvas.height = Math.round(r.height * view.dpr);
    var mw = mini.getBoundingClientRect().width || 120;
    mini.width = Math.round(mw * view.dpr); mini.height = Math.round(mw * (H / W) * view.dpr); mini.style.height = (mw * H / W) + 'px';
  }

  function draw(st) {
    var c = ctx, dpr = view.dpr, vw = view.w, vh = view.h;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#e7ddc0'; c.fillRect(0, 0, vw, vh);
    var ox = boat.x - vw / 2 / zoom, oy = boat.y - vh / 2 / zoom; // world coords of screen origin
    // map
    var sx = ox / CX, sy = oy / CY, sw = vw / zoom / CX, shh = vh / zoom / CY;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(mapCanvas, sx, sy, sw, shh, 0, 0, vw, vh);
    // swell shimmer
    if (swell.h > 0.02) {
      var L = Math.max(12, 1.56 * swell.t * swell.t), cspd = L / swell.t, tr = rad(swell.dir + 180);
      var tx = Math.sin(tr), ty = -Math.cos(tr), gap = 22;
      var amp = clamp(swell.h / 0.8, 0.15, 1);
      c.lineWidth = 1.2;
      for (var py = gap / 2; py < vh; py += gap) for (var px = gap / 2; px < vw; px += gap) {
        var wx = ox + px / zoom, wy = oy + py / zoom, d = sample(wx, wy);
        if (d < 0.3) continue;
        var ph = ((wx * tx + wy * ty) - cspd * simT * (reduceMotion ? 0 : 1)) / L * Math.PI * 2;
        var al = amp * clamp(d / 4, 0, 1) * (0.5 + 0.5 * Math.sin(ph)) * 0.45;
        if (al < 0.03) continue;
        c.strokeStyle = 'rgba(255,255,255,' + al.toFixed(3) + ')';
        c.beginPath(); c.moveTo(px - ty * 6, py + tx * 6); c.lineTo(px + ty * 6, py - tx * 6); c.stroke();
      }
    }
    // wind streaks
    var w = { dir: currentWind().dir, kn: wind.gust };
    var wr = rad(w.dir + 180), wdx = Math.sin(wr), wdy = -Math.cos(wr);
    var nS = reduceMotion ? 0 : 70;
    while (streaks.length < nS) streaks.push({ x: Math.random() * vw, y: Math.random() * vh, life: Math.random() });
    c.strokeStyle = 'rgba(37,38,44,0.22)'; c.lineWidth = 1;
    streaks.forEach(function (s) {
      s.x += wdx * w.kn * 0.9; s.y += wdy * w.kn * 0.9; s.life -= 0.006;
      if (s.life <= 0 || s.x < -20 || s.y < -20 || s.x > vw + 20 || s.y > vh + 20) { s.x = Math.random() * vw; s.y = Math.random() * vh; s.life = 1; }
      var len = 6 + w.kn * 1.2;
      c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - wdx * len, s.y - wdy * len); c.stroke();
    });
    // wake
    if (wake.length) {
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.beginPath();
      wake.forEach(function (p, i) { var X = (p[0] - ox) * zoom, Y = (p[1] - oy) * zoom; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); });
      c.lineTo(vw / 2, vh / 2); c.stroke();
    }
    drawBoat(c, vw / 2, vh / 2, st);
    drawCompass(c, vw - 52, 52, w);
    // scale bar
    var meters = zoom > 0.6 ? 100 : zoom > 0.2 ? 500 : 1000, bar = meters * zoom;
    c.fillStyle = 'rgba(252,242,232,0.85)'; c.fillRect(10, vh - 30, bar + 16, 22);
    c.strokeStyle = '#25262c'; c.lineWidth = 2; c.beginPath(); c.moveTo(18, vh - 14); c.lineTo(18 + bar, vh - 14); c.stroke();
    c.fillStyle = '#25262c'; c.font = '600 11px Poppins, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillText(meters >= 1000 ? (meters / 1000) + ' km' : meters + ' m', 18, vh - 18);
    drawMini();
  }

  function drawBoat(c, x, y, st) {
    var Lpx = Math.max(30, 6.1 * zoom), Bpx = Lpx * 0.36;
    c.save(); c.translate(x, y); c.rotate(rad(boat.h));
    var bob = reduceMotion ? 0 : Math.sin(simT * 2 * Math.PI / Math.max(2, swell.t)) * clamp(swell.h, 0, 1) * 1.5;
    c.translate(0, bob);
    c.fillStyle = '#ffffff'; c.strokeStyle = '#25262c'; c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, -Lpx / 2);
    c.bezierCurveTo(Bpx * 0.6, -Lpx * 0.25, Bpx / 2, Lpx * 0.2, Bpx * 0.42, Lpx / 2);
    c.lineTo(-Bpx * 0.42, Lpx / 2);
    c.bezierCurveTo(-Bpx / 2, Lpx * 0.2, -Bpx * 0.6, -Lpx * 0.25, 0, -Lpx / 2);
    c.closePath(); c.fill(); c.stroke();
    // rudder
    c.strokeStyle = '#25262c'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, Lpx / 2); c.lineTo(Math.sin(-boat.rudder * 0.6) * Lpx * 0.16, Lpx / 2 + Math.cos(boat.rudder * 0.6) * Lpx * 0.16); c.stroke();
    // sail: boom swings to leeward
    var side = st.twa > 0 ? -1 : 1, ang = rad(st.boom) * side, mastY = -Lpx * 0.12, len = Lpx * 0.62;
    var ex = Math.sin(ang) * len, ey = mastY + Math.cos(ang) * len;
    c.strokeStyle = '#db997c'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, mastY);
    if (st.luff && !reduceMotion) {
      var n = 6; for (var i = 1; i <= n; i++) {
        var t = i / n, wob = Math.sin(simT * 22 + i * 1.9) * 3.2 * (1 - Math.abs(t - 0.5) * 1.4);
        c.lineTo(ex * t + Math.cos(ang) * wob, mastY + (ey - mastY) * t - Math.sin(ang) * wob);
      }
    } else {
      var belly = 0.18 * len * (st.eff > 0 ? 1 : 0);
      c.quadraticCurveTo(ex / 2 + Math.cos(ang) * belly * side, mastY + (ey - mastY) / 2 - Math.sin(ang) * belly * side, ex, ey); // belly bulges to leeward
    }
    c.stroke();
    c.fillStyle = '#25262c'; c.beginPath(); c.arc(0, mastY, 2.2, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawCompass(c, x, y, w) {
    c.fillStyle = 'rgba(252,242,232,0.9)'; c.strokeStyle = '#25262c'; c.lineWidth = 1;
    c.beginPath(); c.arc(x, y, 40, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#25262c'; c.font = '600 10px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('N', x, y - 31);
    // wind arrow (blowing toward)
    var a = rad(w.dir + 180);
    c.save(); c.translate(x, y); c.rotate(a);
    c.strokeStyle = '#2c5c8a'; c.fillStyle = '#2c5c8a'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 22); c.lineTo(0, -16); c.stroke();
    c.beginPath(); c.moveTo(0, -24); c.lineTo(-7, -12); c.lineTo(7, -12); c.closePath(); c.fill();
    c.restore();
    // heading tick
    var hh = rad(boat.h);
    c.strokeStyle = '#db997c'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + Math.sin(hh) * 30, y - Math.cos(hh) * 30); c.lineTo(x + Math.sin(hh) * 40, y - Math.cos(hh) * 40); c.stroke();
    c.fillStyle = '#25262c'; c.font = '600 10px Poppins, sans-serif';
    c.fillText(w.kn.toFixed(0) + ' kn', x, y + 52);
  }

  function drawMini() {
    var dpr = view.dpr, mw = mini.width / dpr, mh = mini.height / dpr;
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mctx.imageSmoothingEnabled = true;
    mctx.drawImage(mapCanvas, 0, 0, mw, mh);
    var bx = boat.x / WORLD_W * mw, by = boat.y / WORLD_H * mh;
    var rw = view.w / zoom / WORLD_W * mw, rh = view.h / zoom / WORLD_H * mh;
    mctx.strokeStyle = '#25262c'; mctx.lineWidth = 1; mctx.strokeRect(bx - rw / 2, by - rh / 2, rw, rh);
    mctx.fillStyle = '#db997c'; mctx.beginPath(); mctx.arc(bx, by, 3, 0, Math.PI * 2); mctx.fill();
  }

  function pointOfSail(twa) {
    var a = Math.abs(twa), tack = twa > 0 ? 'starboard tack' : 'port tack';
    if (a < 35) return 'In irons';
    if (a < 55) return 'Close-hauled, ' + tack;
    if (a < 80) return 'Close reach, ' + tack;
    if (a < 105) return 'Beam reach, ' + tack;
    if (a < 155) return 'Broad reach, ' + tack;
    return 'Running, ' + tack;
  }

  var hudT = 1;
  function hud(st) {
    var d = sample(boat.x, boat.y);
    $('h-speed').textContent = (boat.v / KN).toFixed(1) + ' kn';
    $('h-heading').textContent = Math.round(boat.h) + '° ' + card(boat.h);
    $('h-wind').textContent = card(wind.dir) + ' ' + wind.gust.toFixed(0) + ' kn';
    $('h-pos').textContent = pointOfSail(st.twa);
    $('h-trim').textContent = autoTrim ? st.trim + ' (auto)' : st.trim;
    $('h-depth').textContent = d < 0 ? '--' : d.toFixed(1) + ' m';
    $('h-board').textContent = boat.board ? 'Down (0.6 m draft)' : 'Up (0.3 m draft)';
    $('h-sheet').value = Math.round(boat.sheet * 100);
  }

  // ---- loop ----
  var last = 0, lastSt = null;
  function frame(t) {
    var dt = Math.min(0.1, (t - (last || t)) / 1000); last = t;
    if (!paused) {
      var sim = dt * warp, n = Math.max(1, Math.ceil(sim / 0.05));
      for (var i = 0; i < n; i++) lastSt = step(sim / n);
    } else if (!lastSt) lastSt = sailState(currentWind());
    draw(lastSt);
    hudT += dt; if (hudT > 0.2) { hudT = 0; hud(lastSt); }
    requestAnimationFrame(frame);
  }

  // ---- input ----
  var GAME_KEYS = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, a: 1, d: 1, w: 1, s: 1 };
  stage.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (GAME_KEYS[k]) { keys[k] = true; e.preventDefault(); }
    else if (k === 'b') toggleBoard();
    else if (k === 't') { autoTrim = !autoTrim; $('sail-auto').checked = autoTrim; }
    else if (k === 'p' || k === ' ') { e.preventDefault(); togglePause(); }
    else if (k === '+' || k === '=') setZoom(zoom * 1.4);
    else if (k === '-') setZoom(zoom / 1.4);
  });
  stage.addEventListener('keyup', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; });
  stage.addEventListener('blur', function () { keys = {}; });
  canvas.addEventListener('pointerdown', function () { stage.focus(); });
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.2 : 1 / 1.2)); }, { passive: false });

  document.querySelectorAll('[data-hold]').forEach(function (b) {
    var name = b.getAttribute('data-hold');
    var on = function (e) { e.preventDefault(); hold[name] = true; b.setAttribute('aria-pressed', 'true'); };
    var off = function () { hold[name] = false; b.setAttribute('aria-pressed', 'false'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') on(e); });
    b.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') off(); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  function setZoom(z) { zoom = clamp(z, 0.08, 2.5); }
  function toggleBoard() { boat.board = !boat.board; $('sail-board').textContent = boat.board ? 'Raise board' : 'Lower board'; }
  function togglePause() { paused = !paused; $('sail-pause').textContent = paused ? 'Resume' : 'Pause'; status(paused ? 'Paused.' : 'Sailing.'); }

  $('sail-zin').addEventListener('click', function () { setZoom(zoom * 1.4); });
  $('sail-zout').addEventListener('click', function () { setZoom(zoom / 1.4); });
  $('sail-board').addEventListener('click', toggleBoard);
  $('sail-pause').addEventListener('click', togglePause);
  $('sail-auto').addEventListener('change', function (e) { autoTrim = e.target.checked; });
  $('h-sheet').addEventListener('input', function (e) { autoTrim = false; $('sail-auto').checked = false; boat.sheet = e.target.value / 100; });
  $('sail-warp').addEventListener('change', function (e) { warp = +e.target.value; });
  $('sail-month').addEventListener('change', function (e) { cond.month = +e.target.value; pickFromRose(cond.month); });
  $('sail-reroll').addEventListener('click', function () { pickFromRose(cond.month); });
  $('sail-live').addEventListener('click', fetchLive);
  $('sail-spot').addEventListener('change', function (e) { spawn(+e.target.value); stage.focus(); });
  window.addEventListener('resize', resize);

  // ---- boot ----
  load().then(function () {
    var ms = $('sail-month');
    MONTHS.forEach(function (m, i) { var o = document.createElement('option'); o.value = i; o.textContent = m; ms.appendChild(o); });
    ms.value = cond.month;
    var sp = $('sail-spot');
    meta.spots.forEach(function (s, i) { var o = document.createElement('option'); o.value = i; o.textContent = s.name; sp.appendChild(o); });
    pickFromRose(cond.month);
    spawn(0);
    resize();
    lastSt = sailState(currentWind()); hud(lastSt);
    root.classList.add('is-ready');
    requestAnimationFrame(frame);
  }).catch(function (err) {
    status('Could not load chart data.'); if (window.console) console.error(err);
  });
})();
