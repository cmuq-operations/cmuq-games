// ============================================================
// AUDIO — music and effects, all synthesised (no sound files)
//
// setMusic(track)   called every frame; costs nothing until the track changes
// playSound(type)   one effect; unknown names are ignored
// toggleMute()      everything -> silent -> effects only -> everything
//
// How it works: every instrument is computed once into a short sample (one per three semitones,
// a few milliseconds of work each, spread out), so a playing note is only a buffer and a gain.
// Tunes are text: melodies in scale degrees, chords by name, rhythms as patterns.
// ============================================================
const Sound = (() => {
  let seed = 1;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; // never Math.random: the game's own dice stay untouched
  const noise = () => rnd() * 2 - 1;
  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // --- Building blocks for computing samples ------------------------------
  // Adds one ringing partial that fades by 60 dB in t60 seconds
  function ring(d, r, f, amp, t60, at = 0) {
    if (f > r * 0.45 || !amp) return;
    const w = TAU * f / r, k = Math.pow(10, -3 / (t60 * r)), a = Math.cos(w) * k, b = Math.sin(w) * k, i0 = Math.floor(at * r);
    let x = 0, y = amp;
    for (let i = i0, n = Math.min(d.length, i0 + Math.ceil(t60 * 1.15 * r)); i < n; i++) { d[i] += x; const z = a * x + b * y; y = a * y - b * x; x = z; }
  }
  // Tunable filter; mode 0 low, 1 band, 2 high
  function filter(r) {
    let s1 = 0, s2 = 0;
    return (x, f, q, mode) => {
      const g = Math.tan(Math.PI * Math.min(f, r * 0.45) / r), k = 1 / q, a = 1 / (1 + g * (g + k)), v3 = x - s2, v1 = a * s1 + g * a * v3, v2 = s2 + g * v1;
      s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
      return mode === 0 ? v2 : mode === 1 ? v1 * k : x - k * v1 - v2;
    };
  }
  const osc = r => { let p = 0; return (f, tri) => { p += f / r; p -= Math.floor(p); return tri ? 4 * Math.abs(p - 0.5) - 1 : Math.sin(TAU * p); }; };
  const ad = (t, a, d) => t < 0 ? 0 : t < a ? t / a : Math.exp((a - t) / d);
  // A puff of filtered noise: pick scrapes, mallet knocks, drum skins
  function puff(d, r, amp, f, q, decay, mode = 1, at = 0, attack = 0.0008) {
    const flt = filter(r), i0 = Math.floor(at * r);
    for (let i = i0, n = Math.min(d.length, i0 + Math.ceil((attack + decay * 7) * r)); i < n; i++) d[i] += amp * flt(noise(), f, q, mode) * ad((i - i0) / r, attack, decay);
  }
  // A plucked string: harmonics shaped by where it is plucked, the upper ones fading sooner
  function pluck(d, r, f, { ring: t60 = 1.2, at = 0.2, tilt = 1.4, loss = 0.2, max = 26, stiff = 0.00005, course = [0], pick = 0.3, tone = 2400 }) {
    t60 *= Math.pow(262 / f, 0.35);
    for (const cents of course) for (let n = 1; n <= max; n++) ring(d, r, f * n * Math.sqrt(1 + stiff * n * n) * Math.pow(2, cents / 1200), Math.abs(Math.sin(n * Math.PI * at)) / Math.pow(n, tilt), t60 / (1 + loss * (n - 1)));
    puff(d, r, pick, tone, 0.8, 0.005);
  }
  const struck = (d, r, f, parts, scale = 0.3) => { const k = Math.pow(262 / f, scale); for (const [ratio, amp, t60] of parts) ring(d, r, f * ratio, amp, t60 * k); };
  // A held sound that loops without a seam: every wobble completes a whole number of turns in the loop
  function sustain(d, r, f, { wave, cents = [0], vib = [0, 0], breath = 0, cut = 7000 }) {
    const L = d.length / r, fq = Math.round(f * L) / L, table = new Float32Array(2049), top = Math.min(cut, r * 0.42);
    for (let n = 1; n * f < top; n++) { const a = wave(n, n * f), ph = n * n * 0.7; if (a) for (let i = 0; i < 2049; i++) table[i] += a * Math.sin(TAU * i * n / 2048 + ph); }
    cents.forEach((c, v) => {
      const g = c ? Math.round(fq * (Math.pow(2, c / 1200) - 1) * L) / L || Math.sign(c) / L : 0, fv = fq + g, depth = vib[0] ? fv * (Math.pow(2, vib[1] / 1200) - 1) / (TAU * vib[0]) : 0, p0 = rnd();
      for (let i = 0; i < d.length; i++) { const t = i / r; let p = fv * t + p0 + (depth ? depth * Math.sin(TAU * (vib[0] * t + v * 0.37)) : 0); p = (p - Math.floor(p)) * 2048; const j = p | 0; d[i] += table[j] + (table[j + 1] - table[j]) * (p - j); }
    });
    if (breath) { const n = Float32Array.from(d, noise), a = filter(r), b = filter(r); for (let pass = 0; pass < 2; pass++) for (let i = 0; i < d.length; i++) { const x = a(n[i], f * 2, 3, 1) + 0.5 * b(n[i], f * 4.5, 1.2, 1); if (pass) d[i] += x * breath; } }
    return fq;
  }
  // A drum skin: a few inharmonic modes, with the pitch settling as it rings
  function skin(d, r, f, t60, bend, tap, tone) {
    [[1, 1, 1], [1.59, 0.45, 0.5], [2.14, 0.28, 0.35], [2.65, 0.16, 0.25]].forEach(([k, a, t]) => {
      let p = 0; const T = t60 * t; for (let i = 0, n = Math.min(d.length, Math.ceil(T * r)); i < n; i++) { const s = i / r; p += f * k * (1 + bend * Math.exp(-s * 26)) / r; d[i] += a * Math.sin(TAU * p) * Math.exp(-6.9 * s / T) * Math.min(1, s * 900); }
    });
    puff(d, r, tap, tone, 0.9, 0.009);
  }
  const jingle = (d, r, amp, t60, lo, hi, count, at = 0) => { for (let i = 0; i < count; i++) ring(d, r, lo + (hi - lo) * rnd(), amp * (0.5 + rnd()) / count * 3, t60 * (0.5 + rnd()), at + rnd() * 0.004); };

  // --- The band ------------------------------------------------------------
  // sec: length of a one-shot; loop: seconds in a held loop; a, r: attack and release; soft: rounds off the first moment; flt: brightness opens, then settles
  const VOICES = {
    oud: { sec: 1.3, make: (d, r, f) => pluck(d, r, f, { ring: 1.15, at: 0.16, tilt: 1.25, loss: 0.2, course: [-2.5, 2], pick: 0.5, tone: 1700, max: 20 }) },
    qanun: { sec: 1.5, make: (d, r, f) => pluck(d, r, f, { ring: 1.5, at: 0.1, tilt: 1.15, loss: 0.16, course: [-1.5, 1.5], pick: 0.3, tone: 3600, max: 16 }) },
    guitar: { sec: 1.6, make: (d, r, f) => pluck(d, r, f, { ring: 1.6, at: 0.27, tilt: 1.7, loss: 0.24, pick: 0.2, tone: 1500, max: 18 }) },
    harp: { sec: 2.2, soft: 0.003, make: (d, r, f) => pluck(d, r, f, { ring: 2.4, at: 0.36, tilt: 2, loss: 0.3, pick: 0.06, tone: 1200, max: 14 }) },
    banjo: { sec: 0.8, make: (d, r, f) => { pluck(d, r, f, { ring: 0.75, at: 0.09, tilt: 0.95, loss: 0.13, pick: 0.6, tone: 2600, max: 18 }); ring(d, r, 330, 0.25, 0.07); } },
    pizz: { sec: 0.5, make: (d, r, f) => pluck(d, r, f, { ring: 0.4, at: 0.3, tilt: 1.6, loss: 0.3, pick: 0.25, tone: 900, max: 14 }) },
    clav: { sec: 0.5, make: (d, r, f) => pluck(d, r, f, { ring: 0.6, at: 0.11, tilt: 0.85, loss: 0.1, pick: 0.25, tone: 3000, max: 18 }) },
    piano: { sec: 1.1, make: (d, r, f) => { pluck(d, r, f, { ring: 1.3, at: 0.13, tilt: 1.45, loss: 0.2, stiff: 0.0004, course: [-1, 1], pick: 0.12, tone: 1800, max: 14 }); } },
    epiano: { sec: 1.8, soft: 0.005, make: (d, r, f) => { struck(d, r, f, [[1, 1, 2.1], [2, 0.22, 1.2], [3, 0.08, 0.7], [4, 0.05, 0.4], [14.2, 0.05, 0.12]]); puff(d, r, 0.05, 1400, 0.8, 0.005); } },
    marimba: { sec: 0.9, make: (d, r, f) => { struck(d, r, f, [[1, 1, 0.85], [3.94, 0.26, 0.16], [9.6, 0.09, 0.05]], 0.5); puff(d, r, 0.22, 1100, 0.8, 0.006); } },
    kalimba: { sec: 1.2, make: (d, r, f) => { struck(d, r, f, [[1, 1, 1.2], [2.01, 0.16, 0.5], [5.42, 0.16, 0.12], [8.7, 0.05, 0.05]], 0.4); puff(d, r, 0.18, 2200, 1.2, 0.006); } },
    glock: { sec: 1.6, make: (d, r, f) => struck(d, r, f, [[1, 1, 1.7], [2.756, 0.28, 0.55], [5.404, 0.12, 0.2]], 0.2) },
    musicbox: { sec: 1.8, soft: 0.002, make: (d, r, f) => struck(d, r, f, [[1, 1, 1.9], [2, 0.12, 0.9], [3.01, 0.14, 0.5], [5.9, 0.05, 0.15]], 0.2) },
    bell: { sec: 3, soft: 0.002, make: (d, r, f) => struck(d, r, f, [[0.5, 0.18, 3], [1, 1, 2.8], [2, 0.6, 2], [2.99, 0.34, 1.3], [4.16, 0.2, 0.8], [5.43, 0.12, 0.4]], 0.2) },
    coin: { sec: 0.8, make: (d, r, f) => struck(d, r, f, [[1, 1, 0.75], [2, 0.35, 0.5], [3, 0.2, 0.3], [5.4, 0.1, 0.1]], 0.1) },
    timp: { sec: 1.3, rate: 22050, make: (d, r, f) => { struck(d, r, f, [[1, 1, 1.3], [1.5, 0.5, 0.9], [1.98, 0.3, 0.7], [2.44, 0.2, 0.5]], 0); puff(d, r, 0.5, 220, 0.8, 0.02, 0); } },
    bass: { sec: 1.2, rate: 22050, r: 0.07, make: (d, r, f) => pluck(d, r, f, { ring: 0.9, at: 0.3, tilt: 1.7, loss: 0.35, pick: 0.15, tone: 600, max: 12 }) },
    synbass: { loop: 0.5, rate: 32000, a: 0.004, r: 0.05, flt: [500, 2600, 420, 0.012, 0.09], make: (d, r, f) => sustain(d, r, f, { wave: n => (n % 2 ? 1 : 0.55) / Math.pow(n, 0.9), cut: 4500 }) },
    strings: { loop: 1, rate: 32000, a: 0.28, r: 0.5, make: (d, r, f) => sustain(d, r, f, { wave: (n, h) => 1 / Math.pow(n, 1.15) / (1 + Math.pow(h / 2600, 2)), cents: [0, -10, 9, -5], vib: [5, 7] }) },
    fiddle: { loop: 1, rate: 32000, a: 0.03, r: 0.09, flt: [900, 3800, 2600, 0.05, 0.2], make: (d, r, f) => sustain(d, r, f, { wave: (n, h) => (1 + 0.7 * Math.exp(-Math.pow((h - 1100) / 420, 2))) / n, cents: [0, 5], vib: [6, 11] }) },
    warm: { loop: 1, rate: 22050, a: 0.4, r: 0.7, make: (d, r, f) => sustain(d, r, f, { wave: (n, h) => (n % 2 ? 1 : 0.4) / Math.pow(n, 1.7), cents: [0, -7, 8], cut: 3000 }) },
    nay: { loop: 1, rate: 32000, a: 0.07, r: 0.14, make: (d, r, f) => sustain(d, r, f, { wave: n => [0, 1, 0.42, 0.2, 0.07, 0.04][n] || 0, vib: [5, 13], breath: 0.24 }) },
    whistle: { loop: 1, rate: 32000, a: 0.025, r: 0.08, make: (d, r, f) => sustain(d, r, f, { wave: n => [0, 1, 0.28, 0.09, 0.03][n] || 0, vib: [6, 9], breath: 0.1 }) },
    lead: { loop: 1, rate: 32000, a: 0.012, r: 0.09, flt: [900, 3600, 1900, 0.03, 0.16], make: (d, r, f) => sustain(d, r, f, { wave: n => 1 / n, cents: [0, 8], vib: [5, 9], cut: 6500 }) },
    chip: { loop: 0.5, rate: 32000, a: 0.003, r: 0.05, make: (d, r, f) => sustain(d, r, f, { wave: n => n % 2 ? 1 / Math.pow(n, 1.25) : 0, cut: 5000 }) },
    brass: { loop: 1, rate: 32000, a: 0.022, r: 0.09, flt: [420, 3300, 1700, 0.055, 0.22], make: (d, r, f) => sustain(d, r, f, { wave: (n, h) => (1 + 0.8 * Math.exp(-Math.pow((h - 1300) / 600, 2))) / Math.pow(n, 0.95), cents: [0, 6, -7], vib: [5, 5], cut: 6500 }) },
    pipes: { loop: 1, rate: 32000, a: 0.012, r: 0.03, make: (d, r, f) => sustain(d, r, f, { wave: (n, h) => (0.35 + Math.exp(-Math.pow((h - 1250) / 700, 2)) + 0.45 * Math.exp(-Math.pow((h - 2700) / 500, 2))) / Math.pow(n, 0.35), cents: [0, 3], cut: 4600 }) },
    drone: { loop: 2, rate: 22050, a: 0.5, r: 0.6, make: (d, r, f) => { const wave = (n, h) => 1 / Math.pow(n, 0.75) / (1 + Math.pow(h / 1500, 2)); const q = sustain(d, r, f, { wave, cents: [0, 4], cut: 3200 }); sustain(d, r, q * 2, { wave: (n, h) => wave(n, h) * 0.7, cents: [0, 3], cut: 3200 }); return q; } },
    // drums and other unpitched things
    kick: { sec: 0.35, make: (d, r) => { const o = osc(r); for (let i = 0; i < d.length; i++) { const t = i / r; d[i] = o(47 + 130 * Math.exp(-t * 34)) * ad(t, 0.002, 0.085); } puff(d, r, 0.25, 1800, 0.8, 0.003); } },
    snare: { sec: 0.28, make: (d, r) => { ring(d, r, 188, 0.6, 0.13); ring(d, r, 331, 0.35, 0.09); puff(d, r, 0.75, 3400, 0.6, 0.045); puff(d, r, 0.25, 6500, 0.7, 0.03, 2); } },
    pipesnare: { sec: 0.16, make: (d, r) => { ring(d, r, 420, 0.4, 0.05); puff(d, r, 0.9, 4200, 0.8, 0.022); } },
    clap: { sec: 0.3, make: (d, r) => { for (const [at, a] of [[0, 0.6], [0.011, 0.5], [0.023, 1]]) puff(d, r, a, 1250, 1.3, at > 0.02 ? 0.05 : 0.005, 1, at); } },
    hat: { sec: 0.09, make: (d, r) => { puff(d, r, 0.8, 8200, 0.9, 0.012, 2); jingle(d, r, 0.12, 0.05, 6500, 11500, 6); } },
    openhat: { sec: 0.4, make: (d, r) => { puff(d, r, 0.7, 7800, 0.9, 0.075, 2); jingle(d, r, 0.14, 0.3, 6200, 11500, 8); } },
    shaker: { sec: 0.13, make: (d, r) => puff(d, r, 0.8, 6200, 1.1, 0.022, 1, 0, 0.022) },
    riq: { sec: 0.3, make: (d, r) => { jingle(d, r, 0.5, 0.2, 5200, 10500, 12); puff(d, r, 0.35, 5200, 1, 0.012); } },
    sleigh: { sec: 0.32, make: (d, r) => { for (const at of [0, 0.018, 0.045]) jingle(d, r, 0.4, 0.2, 3900, 8600, 7, at); } },
    crash: { sec: 2, rate: 32000, make: (d, r) => { puff(d, r, 0.8, 4200, 0.6, 0.27, 2); jingle(d, r, 0.3, 1.5, 3000, 11000, 18); } },
    dum: { sec: 0.6, make: (d, r) => skin(d, r, 74, 0.62, 0.25, 0.3, 500) },
    tak: { sec: 0.2, make: (d, r) => { ring(d, r, 340, 0.5, 0.09); ring(d, r, 610, 0.4, 0.07); ring(d, r, 1130, 0.2, 0.05); puff(d, r, 0.8, 2500, 0.9, 0.012); } },
    ka: { sec: 0.12, make: (d, r) => { ring(d, r, 520, 0.4, 0.05); puff(d, r, 0.7, 3200, 1, 0.008); } },
    ingoma: { sec: 0.8, make: (d, r) => skin(d, r, 66, 0.8, 0.4, 0.5, 700) },
    ingomaMid: { sec: 0.5, make: (d, r) => skin(d, r, 122, 0.45, 0.3, 0.5, 1100) },
    ingomaHigh: { sec: 0.3, make: (d, r) => skin(d, r, 262, 0.22, 0.2, 0.7, 1900) },
    tom: { sec: 0.6, make: (d, r) => skin(d, r, 98, 0.55, 0.6, 0.35, 900) },
    conga: { sec: 0.35, make: (d, r) => skin(d, r, 176, 0.32, 0.12, 0.35, 1100) },
    congaHigh: { sec: 0.25, make: (d, r) => skin(d, r, 256, 0.22, 0.12, 0.6, 1700) },
    clave: { sec: 0.12, make: (d, r) => { ring(d, r, 2350, 1, 0.075); ring(d, r, 3600, 0.25, 0.03); } },
    block: { sec: 0.12, make: (d, r) => { ring(d, r, 860, 1, 0.07); ring(d, r, 1530, 0.4, 0.04); } },
  };

  // --- Sampled parts of the effects: [seconds, r => t => sample] -------------
  // Phones reproduce little below 450 Hz, so every low sound also has something to say between 700 and 2500 Hz
  const PARTS = {
    jump: [0.2, r => { const o = osc(r), f = filter(r); const p = osc(r); return t => ((0.8 * o(250 + 420 * Math.pow(Math.min(t / 0.15, 1), 0.7), true) + 0.4 * p(500 + 840 * Math.pow(Math.min(t / 0.15, 1), 0.7))) * ad(t, 0.006, 0.06)) + 0.2 * f(noise(), 900 + 6000 * t, 1, 1) * ad(t, 0.02, 0.04); }],
    doubleJump: [0.26, r => { const o = osc(r), p = osc(r), f = filter(r); return t => 0.65 * o(420 + 620 * Math.pow(Math.min(t / 0.16, 1), 0.6), true) * ad(t, 0.005, 0.055) + 0.18 * p(1560 + 2200 * t) * ad(t - 0.05, 0.01, 0.05) + 0.3 * f(noise(), 1800 + 9000 * t, 1.2, 1) * ad(t, 0.05, 0.06); }],
    thud: [0.24, r => { const o = osc(r), f = filter(r); return t => o(54 + 150 * Math.exp(-t * 30)) * ad(t, 0.002, 0.06) + 0.5 * f(noise(), 700 * Math.exp(-t * 14) + 160, 0.8, 0) * ad(t, 0.001, 0.04); }],
    squash: [0.24, r => { const o = osc(r), p = osc(r), f = filter(r); return t => { const h = t < 0.07 ? 330 - 2600 * t : 150 + 2900 * (t - 0.07); return 0.55 * o(h, true) * ad(t, 0.003, 0.09) + 0.4 * p(h * 3) * ad(t, 0.004, 0.09) + 1.1 * f(noise(), 1700 - 3500 * t, 1.1, 1) * ad(t, 0.001, 0.035); }; }],
    ouch: [0.36, r => { const o = osc(r), p = osc(r), f = filter(r), g = filter(r); return t => { const h = 430 * Math.exp(-t * 3.6) * (1 + 0.05 * Math.sin(t * 95)); return 0.7 * f(o(h, true) + 0.5 * p(h * 1.5, true), 1700, 0.8, 0) * ad(t, 0.004, 0.11) + 0.7 * g(noise(), 1300, 0.9, 1) * ad(t, 0.001, 0.018); }; }],
    smack: [0.4, r => { const o = osc(r), p = osc(r), q = osc(r), f = filter(r), g = filter(r); return t => o(48 + 190 * Math.exp(-t * 24)) * ad(t, 0.002, 0.1) + 0.35 * p(210 - 260 * t, true) * ad(t, 0.004, 0.07) + 0.8 * f(noise(), 2100 * Math.exp(-t * 12) + 250, 0.9, 0) * ad(t, 0.001, 0.05) + 0.45 * q(1020 * Math.exp(-t * 2.4), true) * ad(t, 0.002, 0.07) + 0.9 * g(noise(), 1900, 0.9, 1) * ad(t, 0.001, 0.04); }],
    boing: [0.5, r => { const o = osc(r), p = osc(r); return t => { const h = (190 + 520 * Math.min(t / 0.2, 1)) * (1 + 0.16 * Math.exp(-t * 7) * Math.sin(TAU * 19 * t)); return (0.8 * o(h, true) + 0.25 * p(h * 2.01)) * ad(t, 0.005, 0.13); }; }],
    crack: [0.6, r => { const f = filter(r), g = filter(r); let e = 0; return t => { if (rnd() < 104 * Math.exp(-t * 5) / r) e = 0.5 + rnd() * 0.5; e *= 1 - 150 / r; return Math.tanh(2.2 * f(noise(), 900 + 700 * e, 1.1, 1) * e) + 0.7 * g(noise(), 190, 0.9, 0) * ad(t, 0.03, 0.16); }; }],
    whoosh: [0.55, r => { const f = filter(r), g = filter(r); return t => { const k = Math.sin(Math.PI * Math.min(t / 0.55, 1)); return (f(noise(), 350 + 1500 * k, 1.6, 1) + 0.25 * g(noise(), 2600 + 1500 * k, 1.2, 1)) * k * k; }; }],
    swish: [0.24, r => { const f = filter(r), o = osc(r); return t => f(noise(), 900 + 9000 * t, 2, 1) * ad(t, 0.05, 0.045) + 0.18 * o(300 + 1700 * t, true) * ad(t, 0.02, 0.05); }],
    growl: [0.6, r => { const o = osc(r), p = osc(r), f = filter(r), g = filter(r); return t => { // a spring being wound: the rumble, and a ratchet that small speakers can carry
      const k = t / 0.6, beat = Math.sin(TAU * (9 * t + 14 * t * t)), body = f(o(82 + 150 * k * k, true) + 0.6 * p(124 + 226 * k * k, true) + 0.25 * noise(), 420 + 1500 * k, 1.8, 0) * (0.65 + 0.35 * beat);
      return (body + 1.5 * g(noise(), 950 + 1150 * k, 2.2, 1) * Math.pow(Math.max(0, beat), 2)) * Math.min(1, t * 9) * Math.min(1, (0.6 - t) * 14); }; }],
    roar: [1.1, r => { const o = osc(r), p = osc(r), f = filter(r), g = filter(r), n = filter(r); return t => { const h = 92 + 46 * Math.sin(Math.min(t / 0.9, 1) * Math.PI) + 5 * Math.sin(t * 160), x = o(h, true) + 0.7 * p(h * 1.51, true) + 0.7 * noise(), e = Math.min(1, t * 14) * Math.min(1, (1.1 - t) * 3); return (f(x, 480 + 500 * Math.sin(Math.min(t, 1) * Math.PI), 3, 1) * 1.4 + g(x, 1250, 3, 1) * 0.5 + n(x, 220, 0.8, 0) * 0.6) * e; }; }],
    clang: [1.1, r => { const d = new Float32Array(Math.ceil(1.1 * r)); for (const [f, a, t] of [[523, 0.5, 0.9], [811, 0.6, 0.75], [1290, 0.7, 0.6], [1873, 0.45, 0.45], [2710, 0.4, 0.3], [3920, 0.25, 0.18], [5230, 0.15, 0.1]]) ring(d, r, f, a, t); puff(d, r, 0.8, 3800, 0.9, 0.006); return t => d[Math.round(t * r)]; }],
    dust: [0.16, r => { const o = osc(r), f = filter(r), g = filter(r); return t => 0.8 * o(62 + 70 * Math.exp(-t * 45)) * ad(t, 0.003, 0.03) + 0.5 * f(noise(), 620, 0.8, 0) * ad(t, 0.004, 0.03) + 0.35 * g(noise(), 1300, 0.9, 1) * ad(t, 0.003, 0.022); }],
    paw: [0.07, r => { const o = osc(r), f = filter(r); return t => 0.5 * o(150 - 500 * t) * ad(t, 0.002, 0.012) + 0.5 * f(noise(), 1500, 0.9, 1) * ad(t, 0.001, 0.009); }],
    splash: [0.95, r => { const f = filter(r), g = filter(r), drops = []; for (let i = 0; i < 9; i++) drops.push({ at: 0.12 + rnd() * 0.55, f: 480 + rnd() * 900, o: osc(r), a: 0.12 + rnd() * 0.16 }); return t => { let x = f(noise(), 700 + 3200 * Math.exp(-t * 6), 0.8, 1) * ad(t, 0.012, 0.16) + 0.6 * g(noise(), 300, 0.8, 0) * ad(t, 0.004, 0.07); for (const p of drops) if (t > p.at) { const s = t - p.at; if (s < 0.12) x += p.a * p.o(p.f * (1 + s * 7)) * ad(s, 0.003, 0.022); } return x; }; }],
    cheer: [1.9, r => { const f = [filter(r), filter(r), filter(r)], g = filter(r), folk = []; let clap = 0, sway = 0; for (let i = 0; i < 11; i++) folk.push({ o: osc(r), f: 210 + rnd() * 330, at: rnd() * 0.3, w: 4 + rnd() * 3, up: 0.25 + rnd() * 0.5 }); return t => { let v = 0; for (const p of folk) { const s = t - p.at; if (s > 0) v += p.o(p.f * (1 + p.up * Math.min(s * 2.4, 1) - 0.12 * s) * (1 + 0.02 * Math.sin(s * p.w * 6)), true); } sway += (rnd() - 0.5 - sway * 0.02) * 0.03; if (rnd() < 34 / r) clap = 0.6 + rnd() * 0.4; clap *= 1 - 120 / r; const x = v * 0.11 + noise() * 0.5; return (f[0](x, 760, 2.6, 1) + 0.8 * f[1](x, 1180, 3, 1) + 0.35 * f[2](x, 2700, 2, 1)) * (0.85 + sway) * Math.min(1, t * 7) * Math.min(1, (1.9 - t) * 1.1) + 0.35 * g(noise(), 1500, 1.2, 1) * clap * Math.min(1, (1.9 - t) * 1.3); }; }],
    engine: [0.5, r => { const o = osc(r), p = osc(r), f = filter(r); return t => f(o(58, true) + 0.7 * p(87.2, true) + 0.35 * noise(), 420, 0.9, 0) * (0.6 + 0.4 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 29 * t), 2)) * Math.pow(Math.sin(Math.PI * t / 0.5), 0.7); }],
    click: [0.06, r => { const o = osc(r), p = osc(r); return t => 0.7 * o(1180) * ad(t, 0.001, 0.008) + 0.4 * p(620) * ad(t, 0.001, 0.012); }],
    page: [0.42, r => { const f = filter(r), g = filter(r); let c = 0; return t => { if (rnd() < 90 / r) c = rnd(); c *= 1 - 700 / r; const k = Math.sin(Math.PI * Math.min(t / 0.3, 1)); return f(noise(), 2100 + 3400 * k, 1.1, 1) * (0.55 * k * k + 0.5 * c * (1 - t / 0.42)) + 0.6 * g(noise(), 1500, 1, 1) * ad(t - 0.29, 0.004, 0.02); }; }],
    paint: [0.42, r => { const f = filter(r), o = osc(r); return t => { const k = Math.sin(Math.PI * t / 0.42), w = 0.6 + 0.4 * Math.sin(TAU * (6 * t + 9 * t * t)); return f(noise(), 700 + 1500 * k * w, 2.4, 1) * k * w + 0.14 * o(260 + 240 * w) * k * w; }; }],
    steam: [0.95, r => { const f = filter(r), g = filter(r); return t => (f(noise(), 5200 - 1800 * t, 0.9, 1) + 0.4 * g(noise(), 1300, 1, 1)) * Math.min(1, t * 22) * Math.pow(Math.max(0, 1 - t / 0.95), 1.4) * (0.9 + 0.1 * Math.sin(t * 130)); }],
    thunder: [2.8, r => { const f = filter(r), g = filter(r), h = filter(r), rolls = []; for (let i = 0; i < 7; i++) rolls.push([0.08 + rnd() * 1.4, 0.35 + rnd() * 0.65]); let b = 0; return t => { b = b * 0.985 + noise() * 0.15; let e = 0.25 * ad(t, 0.02, 0.9); for (const [at, a] of rolls) e += a * ad(t - at, 0.07, 0.24) * 0.6; return (f(b * 3, 170, 0.8, 0) * 1.5 + 0.35 * g(noise(), 420, 0.8, 0)) * e * Math.min(1, (2.8 - t) * 2) + h(noise(), 1300, 0.6, 1) * (2 * ad(t, 0.002, 0.08) + 1.6 * e * e) * Math.min(1, (2.8 - t) * 2); }; }],
    shimmer: [1.3, r => { const d = new Float32Array(Math.ceil(1.3 * r)); for (let i = 0; i < 26; i++) ring(d, r, 2600 + rnd() * 6000, 0.12, 0.35 + rnd() * 0.3, rnd() * 0.7); return t => d[Math.floor(t * r)] * Math.min(1, (1.3 - t) * 4); }],
  };
  for (const name in PARTS) VOICES['x' + name] = { sec: PARTS[name][0], rate: /thunder|engine|roar|cheer/.test(name) ? 22050 : /smack|splash|crack/.test(name) ? 32000 : 44100, make: (d, r) => { const fn = PARTS[name][1](r); for (let i = 0; i < d.length; i++) d[i] = fn(i / r); } };

  // --- Effects: [loudness, importance 0-3, shortest gap in ms, how far the music dips, echo, play(p)] ---
  // p.part(name, pitch, gain, delay) plays a sample; p.note(voice, step, gain, delay, length) plays a note of the scene's own scale,
  // so coins, relics and flags are always in tune with the music
  let coinRun = 0, lastCoin = -9;
  // Sounds that can come round again and again (four vents on one screen, a boss throwing a handful) are clear the first time,
  // then step back, and recover after a rest: [seconds to recover, quietest they get]
  const WEARY = { warn: [5, 0.45], steam: [5, 0.4], throw: [1.5, 0.45], whoosh: [2.5, 0.45], land: [1, 0.5] };
  const FX = {
    jump: [0.56, 1, 40, 0, 0, p => p.part('jump', p.vary(0.07))],
    doubleJump: [0.51, 1, 40, 0, 0.1, p => p.part('doubleJump', p.vary(0.07))],
    bounce: [0.68, 2, 60, 0, 0.1, p => { p.part('boing', p.vary(0.05)); p.part('dust', 1, 0.6); }],
    land: [0.41, 0, 90, 0, 0, p => p.part('dust', p.vary(0.14))],
    step: [0.22, 0, 70, 0, 0, p => p.part('paw', p.vary(0.2), 0.8 + rnd() * 0.3)],
    coin: [0.63, 2, 35, 0, 0.15, p => {
      coinRun = p.now - lastCoin < 0.75 ? coinRun + 1 : 0; lastCoin = p.now;
      const k = coinRun < 8 ? coinRun : 5 + coinRun % 3; // climbs the scale, then dances at the top
      p.note('coin', k + 6, 0.75); p.note('coin', k + 8, 1, 0.065);
    }],
    shield: [0.40, 2, 80, 0.15, 0.4, p => { for (let i = 0; i < 6; i++) p.note('harp', i + 2, 0.8, i * 0.045); p.note('glock', 10, 0.5, 0.27); p.part('shimmer', 1, 0.35, 0.1); }],
    relic: [0.41, 3, 150, 0.45, 0.6, p => { [0, 2, 4, 5, 7, 9].forEach((s, i) => { p.note('glock', s + 3, 0.7, i * 0.085); p.note('harp', s, 0.8, i * 0.085); }); p.note('bell', 5, 0.55, 0.5); p.part('shimmer', 1, 0.6, 0.2); }],
    checkpoint: [0.45, 2, 150, 0.2, 0.35, p => { p.part('whoosh', 1.5, 0.45); p.note('bell', 3, 0.8, 0.04); p.note('bell', 5, 1, 0.17); p.note('glock', 10, 0.4, 0.17); }],
    stomp: [0.87, 2, 50, 0, 0, p => { p.part('thud', p.vary(0.06)); p.part('squash', p.vary(0.1), 0.8); }],
    hit: [0.74, 3, 80, 0.4, 0, p => { p.part('ouch', p.vary(0.05)); p.part('thud', 0.9, 0.7); }],
    bossHit: [0.84, 3, 60, 0.3, 0.15, p => { p.part('smack', p.vary(0.05)); p.part('squash', 0.7, 0.4, 0.02); }],
    bossDefeat: [0.76, 3, 300, 0.12, 0.35, p => {
      if (!/ending|buggy|scrapbook/.test(p.scene)) { p.key = 60; p.scale = SCALE.major; } // the victory tune follows, and it is in C
      p.part('smack', 0.8, 0.7); [0, 2, 3, 5].forEach((s, i) => { p.note('brass', s, 0.62, i * 0.1, i < 3 ? 0.11 : 0.6); p.note('glock', s + 5, 0.4, i * 0.1); }); p.note('timp', -5, 0.8, 0.3); p.part('shimmer', 1, 0.5, 0.3); }],
    clang: [0.63, 2, 80, 0.1, 0.25, p => p.part('clang', p.vary(0.05))],
    crumble: [0.57, 1, 90, 0, 0, p => p.part('crack', p.vary(0.12))],
    whoosh: [0.26, 1, 150, 0, 0.1, p => p.part('whoosh', p.vary(0.14))],
    throw: [0.33, 1, 60, 0, 0, p => p.part('swish', p.vary(0.12))],
    charge: [0.64, 2, 120, 0, 0, p => p.part('growl', p.vary(0.05))],
    warn: [0.43, 2, 450, 0, 0, p => { p.note('chip', 8, 0.8, 0, 0.07); p.note('chip', 8, 1, 0.13, 0.09); }],
    rage: [0.79, 3, 400, 0.4, 0.3, p => { p.part('roar', p.vary(0.04)); p.part('thunder', 1.7, 0.35); }],
    splash: [0.47, 2, 120, 0, 0.15, p => p.part('splash', p.vary(0.08))],
    cheer: [0.49, 2, 500, 0.2, 0.2, p => p.part('cheer', p.vary(0.04))],
    bell: [0.61, 2, 90, 0.1, 0.5, p => p.note('bell', 5, 1)],
    engine: [0.30, 0, 110, 0, 0, p => p.part('engine', p.vary(0.04))], // calls every 15 frames or so blend into one hum
    click: [0.37, 1, 30, 0, 0, p => p.part('click', p.vary(0.04))],
    page: [0.27, 1, 90, 0, 0.1, p => p.part('page', p.vary(0.08))],
    paint: [0.36, 1, 90, 0, 0.05, p => p.part('paint', p.vary(0.14))],
    spray: [0.32, 1, 60, 0, 0, p => p.part('swish', 0.8 * p.vary(0.12))],
    splat: [0.56, 1, 60, 0, 0.1, p => { p.part('squash', 1.3 * p.vary(0.1)); p.part('splash', 1.7, 0.6); }],
    steam: [0.22, 1, 450, 0, 0.1, p => p.part('steam', p.vary(0.08))],
    thunder: [1.20, 2, 400, 0.25, 0.3, p => p.part('thunder', p.vary(0.1))],
  };

  // ========================================================================
  // THE SCORE — all original. One idea runs through everything, "Scotty's call":
  //     1 - 5 - 6~8 - 5 | 3 5 6~3 - 2     (~ is a quick Scottish snap: a short note, then a long one, like a bark)
  // It is all from the five-note scale, so it can be sung in a major key, a maqam, a boss's minor or on the pipes.
  //
  // Melody: scale degree, then :length in steps (2 if left out; 8 = the octave, 5, = low 5, b/# bend it, - rests, % repeats quickly, ^ adds a grace note).
  // Channel: [voice, kind, loudness, left-right, echo, register, options]
  //   m melody (register shifts it) - b bass: 1 3 5 7 8 are chord notes, 0 the fifth below - a broken chords: 0 1 2 3... climb the chord
  //   s whole-chord stabs - p held chords - d drums: X loud, x, o soft. Patterns repeat until the section ends; . rests, - holds.
  // Options: rage 1 only in the boss's second half; echo repeats each note quietly some steps later
  // ========================================================================
  const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], mixo: [0, 2, 4, 5, 7, 9, 10], hijaz: [0, 1, 4, 5, 7, 8, 10] };
  const CALL = '1:4 5:4 6:1 8:3 5:4 | 3 5 6:1 3:3 2:8';

  // --- Title: the call travels the whole route, one instrument per campus, and comes home to the pipes
  const titleTune = [CALL, '1:4 5:4 6:1 8:3 9:4 | 9 8 6:1 5:3 2:4 -:4', '1:4 5:4 6:1 8:3 5:4 | 3 5 6:1 8:3 6:8', '8 6 5 3 2 3 5:1 3:3 | 2:1 1:3 1:4 -:8'];
  // Melodies that return later in their tune
  const DOHA = CALL + '| 3 2 3:1 4:3 5:4 4 3 | 2:4 3:1 2:3 1:8 | 4:4 8:4 7:1 8:3 6:4 | 5 6 5:1 4:3 3:8 | 2 4 5:1 4:3 3:4 5 3 | 2 3 2:1 1:3 1:8';
  const KIGALI = '1:3 5:3 6:1 8:2 5:3 | 3:2 5:1 6:1 3:2 2:6 | 4:2 3:1 4:3 6:1 8:2 6:3 | 5:2 3:1 2:9 | 1:3 5:3 6:1 8:2 9:3 | 10:2 9:1 8:3 6:1 5:2 6:3 | 8:2 6:1 5:3 3:1 5:2 2:3 | 2:1 1:2 1:9';
  const MIAMI = CALL + '| 4:3 6:3 8 9:1 8:3 6:4 | 5:3 #7:3 9 8:1 #7:3 5:4 | 1:4 5:4 6:1 8:3 10:4 | 10:3 8:3 6 9:4 7:4 | 8:3 6:3 4 5:1 6:3 #7:4 | 8:6 -:10';
  const BOSS = CALL + '| 4:4 8:4 10:1 11:3 8:4 | 9 8 #7:1 9:3 5:8 | 1:4 5:4 6:1 8:3 5:4 | 3 5 6:1 8:3 7:4 9:4 | 10:3 9:1 8:4 #7:3 9:1 5:4 | 8:6 - 5:1 6:1 #7 8:4';
  const BUGGY = '1 1 5 5 6:1 8:3 5 3 | 3 5 6:1 3:3 2:4 3 2 | 4 4 8 8 9:1 8:3 6 4 | 5 6 5:1 3:3 2:8 | 1 1 5 5 6:1 8:3 9 10 | 11 10 9 8 10 9 8 5 | 6 8 6 4 5 7 9 7 | 8:1 9:3 8:4 -:8';
  const TUNES = {
    title: {
      bpm: 112, key: 67, scale: 'major', vol: 0.84, form: 'I A B C D',
      ch: {
        oud: ['oud', 'm', 0.58, -0.15, 0.25, 0], mar: ['marimba', 'm', 0.61, 0.15, 0.25, 0], syn: ['lead', 'm', 0.24, 0, 0.25, 0, { echo: [3, 0.3] }], brs: ['brass', 'm', 0.33, -0.05, 0.25, 0], fid: ['fiddle', 'm', 0.33, 0.05, 0.35, 0], pip: ['pipes', 'm', 0.21, 0, 0.3, 0],
        glo: ['glock', 'm', 0.17, 0.3, 0.4, 12], gtr: ['guitar', 'a', 0.24, -0.35, 0.2, 55], mlt: ['marimba', 'a', 0.22, 0.4, 0.2, 67], cnt: ['strings', 'm', 0.20, 0.2, 0.4, 0],
        str: ['strings', 'p', 0.074, 0, 0.4, 55], drn: ['drone', 'm', 0.11, 0, 0.2, -24], bas: ['bass', 'b', 0.42, 0, 0.03, 38],
        kik: ['kick', 'd', 0.40, 0, 0], snr: ['snare', 'd', 0.30, 0.05, 0.15], clp: ['clap', 'd', 0.21, -0.1, 0.2], shk: ['shaker', 'd', 0.11, 0.3, 0.05], hat: ['hat', 'd', 0.11, -0.25, 0], tmb: ['riq', 'd', 0.11, 0.25, 0.1], crs: ['crash', 'd', 0.14, 0.1, 0.2],
      },
      I: { n: 4, c: 'G|C|Em|D9s', glo: '1:4 5:4 6:1 8:3 5:4 | -:16 | 3 5 6:1 3:3 2:8 | -:16', gtr: '0.1.2.1.3.2.1.2.', str: 1, shk: '|||x.x.x.x.x.x.x.x.', bas: '1-------5-......|1-------........', kik: '|||x.......x.x.x...' },
      A: { n: 8, c: 'G|Em D|C|D|G|Em C|C D|G', oud: titleTune.slice(0, 2).join('|') + '|-:64', mar: '-:64|' + titleTune.slice(2).join('|'), gtr: '0.1.2.1.3.2.1.2.', str: 1, bas: '1--...5.1--...5.|1--...5.1--...3.', kik: 'x.......x.......|x.......x.....x.', shk: 'o.x.o.x.o.x.o.x.', tmb: '....x.......x...', mlt: '................|................|................|................|0.2.1.3.2.1.3.2.' },
      B: { n: 8, c: 'G|Em D|C|D|G|Em C|C D|G', syn: titleTune.slice(0, 2).join('|') + '|-:64', brs: '-:64|' + titleTune.slice(2).join('|'), glo: '-:32|-:12 5:1 6:1 8 | -:8 9 8 6 5 |-:64', mlt: '0.2.1.3.2.1.3.2.|3.1.2.0.1.2.3.1.', gtr: '..0...1...0...1.', str: 1, bas: '1..1..8.5..5..1.|1..1..5.1..1..3.', kik: 'x.....x.x.......|x.....x.x.x.....', snr: '....x.......x...', clp: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', shk: 'oooooooooooooooo', crs: 'x|||||||', fill: { snr: '....x.......xoxx' } },
      C: { n: 8, c: 'Em|Bm|C|G|Am|Em|C|D', fid: '6:6 5 3:8 | 2:6 3 5:8 | 6:6 5 6:4 8:4 | 5:12 -:4 | 4:6 3 4:4 6:4 | 3:6 2 3:4 5:4 | 1:4 2:4 3:4 5:4 | 5:4 6:4 9:8', cnt: '3,:16|5,:16|1,:16|3,:16|4,:16|3,:16|4,:8 6,:8|2:16', str: 1, gtr: '0.1.2.3.2.1.2.1.', glo: '-:48|-:8 8 9 10 12 | -:48 | -:8 6 8 9 12', bas: '1-----5-1---....|1-----3-1---....', kik: 'x...............|x.........x.....', shk: 'o...o...o...o...', fill: { snr: '........x.xxxxxx', kik: 'x...x...x...x...' } },
      D: { n: 8, c: 'G|Em D|C|D|G|Em C|C D|G', pip: '1:4 5:4^ 6:1 8:3 5:4 | 3^ 5 6:1 3:3 2:8 | 1:4 5:4^ 6:1 8:3 9:4^ | 9 8 6:1 5:3 2:4 -:4 | 1:4^ 5:4^ 6:1 8:3 5:4 | 3 5 6:1 8:3 6:8 | 8^ 6 5 3 2 3^ 5:1 3:3 | 2:1 1:3 1:8 -:4', drn: '1:128', glo: '-:16|-:8 9 8 6 5|-:16|-:8 9 8 9 12|-:16|-:8 6 8 9 8|-:32', brs: '3,:8 5,:8 | 3,:8 2,:8 | 4,:8 6,:8 | 5,:8 7,:8 | 5,:8 3,:8 | 6,:8 4,:8 | 6,:8 7,:8 | 5,:12 -:4', gtr: '0.12..1.0.12..1.', mlt: '0.2.1.3.2.1.3.2.', str: 1, bas: '1...8...5...8...|1...8...5...3...', kik: 'x...x...x...x...', snr: 'o.xoo.x.o.xoo.xx', clp: '....x.......x...', shk: 'o.x.o.x.o.x.o.x.', tmb: '..x...x...x...x.', crs: 'x||||x|||', fill: { kik: 'x.......x.......', snr: 'o.xoo.x.x.......' } },
    },

    // --- Doha: maqam Hijaz on D for the oud and qanun, a Gulf khaleeji rhythm, and a middle that turns to Nahawand
    doha: {
      bpm: 100, key: 62, scale: 'hijaz', vol: 0.85, form: 'I A B C D E',
      ch: {
        oud: ['oud', 'm', 0.63, -0.12, 0.22, 0], low: ['oud', 'm', 0.30, -0.12, 0.15, -12], qan: ['qanun', 'm', 0.33, 0.32, 0.3, 0], nay: ['nay', 'm', 0.30, 0.08, 0.45, 0],
        qar: ['qanun', 'a', 0.19, 0.42, 0.35, 62], str: ['strings', 'p', 0.069, 0, 0.4, 50], drn: ['warm', 'm', 0.14, 0, 0.3, -12], bas: ['bass', 'b', 0.39, 0, 0.03, 38],
        dum: ['dum', 'd', 0.57, -0.05, 0.1], tak: ['tak', 'd', 0.42, 0.12, 0.18], ka: ['ka', 'd', 0.31, 0.2, 0.12], riq: ['riq', 'd', 0.11, 0.35, 0.12], clp: ['clap', 'd', 0.19, -0.3, 0.25],
      },
      I: { n: 4, c: 'D5', oud: '1:6 2:1 3:1 4:4 3:4 | 2:4 1:1 2:3 1:8 | 5:6 6:1 5:1 4 3 2 3 | 2:1 1:3 1:12', drn: '1:64', dum: '||x.......x.......|x..x....x..x..x.', riq: '||o...o...o...o...|o.ooo.ooo.ooo.oo' },
      A: { n: 8, c: 'D|D Cm|D|Eb D|Gm|D|Cm D|Eb D', oud: DOHA, drn: '1:48|-:16|4,:16|1:16|-:32', bas: '1.....5.1.....5.', dum: 'x..x....x..x....', tak: '......x.......x.', ka: '..o.o..o..o.o..o', riq: 'o.ooo.ooo.ooo.oo' },
      B: { n: 8, c: 'D|D Cm|D|Eb D|Gm|D|Cm D|Eb D', oud: DOHA, low: CALL + '|-:96', qan: '-:24 9:1 8:1 7 6 5 | -:24 8:1 7:1 6 5 3 | -:24 8:1 9:1 10 9 8 | -:16 | -:8 5:8%', str: 1, bas: '1..1..5.1..1..8.', dum: 'x..x....x..x....', tak: '......x.......x.', ka: '..o.oo.o..o.oo.o', riq: 'o.oxo.oxo.oxo.ox', clp: '......o.......x.' },
      C: { n: 8, c: 'Gm|Cm|F|Bb|Eb|Cm|D|D', nay: '8:6 7 6:8 | 9:6 8 7:8 | 7:6 6 5:4 7:4 | 8:6 7:1 8:1 6:8 | 6:6 5 4:8 | 4 5 6:4 7:4 9:4 | 8:4 9:1 8:3 7 6 5:4 | 4:1 5:3 3:12', oud: '-:16|-:12 4 5 | 6 5 b3:4 -:8 |-:12 4 5 | 6 7 8:4 -:8|-:16|-:8 3 4 5:1 6:1 7 | 8 7 6 5 4 3 2:1 3:3', qar: '0.1.2.1.3.1.2.1.', str: 1, bas: '1-----5-8---5---', dum: 'x.......x.......', tak: '......o...o...o.', riq: 'o...o...o...o...' },
      D: { n: 8, c: 'D|D|Cm|D|D|Gm|Eb|Eb D', oud: '1:1 1:1 5 1:1 1:1 6 5 4 3:4 | -:16 | 2:1 2:1 4 2:1 2:1 5 4 3 2:4 | -:16 | 1:1 1:1 5 1:1 1:1 6 5 4 3:4 | 4:1 4:1 8 4:1 4:1 9 8 7 6:4 | 9:1 8:1 9 8 7 6:1 5:1 6 5 4 | 2 3 2:1 1:3 1:8', low: '1:1 1:1 5 1:1 1:1 6 5 4 3:4 | -:48 | 1:1 1:1 5 1:1 1:1 6 5 4 3:4 | -:48', qan: '-:16 | 8:1 9:1 8 7 6 5:1 6:1 5 4 3 | -:16 | 8:1 9:1 8 7 6 5:1 4:1 3 2 1 | -:32 | 9:4% 7:4% 6:4% 4:4% | -:8 8:8%', bas: '1.....1.1...5...', dum: 'x.......x.......', tak: '..x...o.....x...', ka: '....o.o.oo.o..oo', riq: 'o.oxo.oxo.oxo.ox', clp: '....x..x....x...', drn: '1:32|-:16|1:32|-:48' },
      E: { n: 8, c: 'D|D Cm|D|Eb D|Gm|D|Cm D|Eb D', oud: DOHA, nay: '1:4 5:4 6:1 8:3 5:4 | 3:4 6:4 5:8 | 3:8 5:8 | 6:4 4:4 3:8 | 8:8 7:4 6:4 | 5:8 8:8 | 7:4 6:4 5:8 | 4:4 6:4 5:8', qan: '-:48|-:8 8:1 7:1 6 5 3|-:48|-:8 8:8%', qar: '..0...1...2...1.', low: '1:4 5:4 6:1 8:3 5:4 |-:112', str: 1, bas: '1..1..5.1..1..8.', dum: 'x..x....x..x....', tak: '......x.......xo', ka: 'o.o.oo.oo.o.oo.o', riq: 'o.oxo.oxo.oxo.ox', clp: '......x.......x.' },
    },

    // --- Kigali: two marimbas that interlock, ikembe thumb piano, flute, and a row of ingoma drums, in 12/8
    kigali: {
      bpm: 114, beat: 3, key: 65, scale: 'major', vol: 0.76, form: 'I A B C D E',
      ch: {
        ma: ['marimba', 'a', 0.32, -0.45, 0.18, 60], mb: ['marimba', 'a', 0.33, 0.45, 0.18, 65], ike: ['kalimba', 'm', 0.46, 0, 0.25, 0], mar: ['marimba', 'm', 0.57, -0.1, 0.2, 0], flu: ['nay', 'm', 0.27, 0.1, 0.4, 0], glo: ['glock', 'm', 0.19, 0.3, 0.4, 0],
        str: ['warm', 'p', 0.082, 0, 0.35, 53], bas: ['bass', 'b', 0.40, 0, 0.03, 36],
        dlo: ['ingoma', 'd', 0.44, 0, 0.12], dmi: ['ingomaMid', 'd', 0.37, -0.25, 0.15], dhi: ['ingomaHigh', 'd', 0.22, 0.28, 0.15], shk: ['shaker', 'd', 0.11, -0.35, 0.05], clp: ['clap', 'd', 0.20, 0.15, 0.25],
      },
      I: { n: 4, c: 'F|Bb|F|C', ma: '0.1.2.0.1.2.', mb: '|.2.0.1.2.0.1', ike: '1:3 5:3 6:1 8:2 5:3 | -:12 | 3:2 5:1 6:1 3:2 2:6 | 5:1 6:1 8:1 9:2 8:1 5:3 -:3', bas: '||1........5..|1.....1..3..', shk: '||x.xx.xx.xx.x', dlo: '|||x.....x..x.x', dhi: '|||o.oo.oo.oxxx' },
      A: { n: 8, c: 'F|Dm C|Bb|C|F|Dm|Bb C|F', ike: KIGALI, ma: '0.1.2.0.1.2.', mb: '.2.0.1.2.0.1', bas: '1.....1..5..|1.....1..3..', dlo: 'x.....x..x..|x.....x.x...', dmi: '...x.x...x.x', shk: 'o.xo.xo.xo.x' },
      B: { n: 8, c: 'F|Dm C|Bb|C|F|Dm|Bb C|F', ike: KIGALI, mar: '3:3 8:3 8:1 10:2 8:3 | 5:2 8:1 8:1 5:2 5:6 | 6:2 5:1 6:3 8:1 10:2 8:3 | 7:2 5:1 5:3 7:2 9:1 7:3 | 3:3 8:3 8:1 10:2 12:3 | 12:2 11:1 10:3 8:1 8:2 8:3 | 10:2 8:1 8:3 5:1 7:2 5:3 | 5:1 3:2 3:9', glo: '-:36|-:3 9:2 10:1 9:3 5:3|-:36|-:3 8:2 9:1 10:3 12:3', str: 1, ma: '0.1.2.0.1.2.', mb: '.2.0.1.2.0.1', bas: '1..1..5..1..|1..1..5..3..', dlo: 'x..o..x..x..|x..o..x.x..x', dmi: '..xx.x..xx.x', dhi: 'xoooxoxoooxo', shk: 'o.xo.xo.xo.x', clp: '...x.....x..' },
      C: { n: 8, c: 'Dm|Bb|F|C|Dm|Bb|Gm C|F', flu: '10:5 9:1 8:6 | 6:3 8:3 9:1 8:5 | 10:5 9:1 8:3 5:3 | 9:9 -:3 | 10:5 12:1 10:6 | 9:3 8:3 6:1 8:5 | 4:3 6:3 5:1 7:2 9:3 | 8:9 -:3', ike: '-:36 | -:3 5:1 6:1 5:1 3:2 2:1 5:3 | -:36 | -:3 5:1 6:1 8:1 9:2 8:1 5:3', str: 1, ma: '0..1..2..1..', mb: '.2..3..2..3.', bas: '1--------5--|1--------3--', dlo: 'x........x..', shk: '...o..o..o..', clp: '...o.....o..' },
      D: { n: 8, c: 'F|F|Bb|F|Dm|Dm|C|C', mar: '8:1 6:2 5:3 -:6 | -:12 | 8:1 6:2 4:3 -:6 | -:12 | 10:1 8:2 6:3 -:6 | -:12 | 9:1 7:2 5:3 -:6 | -:12', ike: '-:6 8:1 6:2 5:3 | 3:1 5:2 6:3 8:6 | -:6 8:1 6:2 4:3 | 3:1 5:2 6:3 5:6 | -:6 10:1 8:2 6:3 | 5:1 6:2 8:3 10:6 | -:6 9:1 7:2 5:3 | 7:1 9:2 10:3 9:6', bas: '1...........|1.....5..5..', dlo: 'x.xx..x.xx..|x.xx.xx..xxx', dmi: '.x..xx.x..xx|.x..x.xxx.x.', dhi: 'xooxooxooxoo|xooxooxxxxxx', clp: '...x..x..x..', shk: 'oooooooooooo' },
      E: { n: 8, c: 'F|Dm C|Bb|C|F|Dm|Bb C|F', ike: KIGALI, glo: '8:3 12:3 -:6 | -:12 | 8:3 11:3 -:6 | -:12 | 8:3 12:3 -:6 | -:36', flu: '8:9 5:3 | 6:6 5:6 | 4:6 6:6 | 7:6 9:6 | 8:9 5:3 | 6:6 8:6 | 8:6 7:6 | 8:9 -:3', str: 1, ma: '0.1.2.0.1.2.', mb: '.2.0.1.2.0.1', bas: '1..1..5..1..|1..1..5..3..', dlo: 'x..x..x..x..|x..x..x.x..x', dmi: '..xx.x..xx.x', dhi: 'xoxoxoxoxoxo', shk: 'o.xo.xo.xo.x', clp: '...x.....x..', fill: { dlo: 'x.xx.xx.xx.x', dhi: 'xoxoxoxxxxxx' } },
    },

    // --- Silicon Valley: sunny synth funk with a clavinet, a busy bass and a computer thinking out loud
    valley: {
      bpm: 108, swing: 0.12, key: 64, scale: 'major', vol: 0.75, form: 'I A B C D E',
      ch: {
        syn: ['lead', 'm', 0.25, 0, 0.22, 0, { echo: [3, 0.28] }], dbl: ['epiano', 'm', 0.33, 0.15, 0.2, 0], clv: ['clav', 's', 0.18, -0.4, 0.08, 59], epi: ['epiano', 's', 0.20, 0.35, 0.2, 57], chp: ['chip', 'a', 0.073, 0.45, 0.25, 71], brs: ['brass', 's', 0.17, 0.2, 0.2, 59],
        str: ['warm', 'p', 0.083, 0, 0.3, 56], bas: ['synbass', 'b', 0.27, 0, 0, 33],
        kik: ['kick', 'd', 0.50, 0, 0], snr: ['snare', 'd', 0.31, 0, 0.12], clp: ['clap', 'd', 0.24, 0.08, 0.2], hat: ['hat', 'd', 0.11, 0.25, 0], oph: ['openhat', 'd', 0.078, 0.25, 0.05], shk: ['shaker', 'd', 0.084, -0.3, 0], crs: ['crash', 'd', 0.11, 0, 0.2],
      },
      I: { n: 4, c: 'AM7|C#m7 B|F#m7|B9s', bas: '1..1..8..7.5.1..|1.....8.1.....3.', epi: 'x-------..x---..|x-------x---x---', clv: '||..x..x.x..x..x.x', chp: '0123210123212321', kik: '||x.....x...x.....|x.....x...x.....', hat: '||x.x.x.x.x.x.x.x.', fill: { snr: '........x..x.xxx' } },
      A: { n: 8, c: 'AM7|C#m7 B|F#m7|B9s|AM7|G#m7 C#m7|F#m7 B|E', syn: CALL + '| 4:3 6:3 8 - 8:1 6:1 5 4 | 5:3 2:3 5 -:8 | 1:3 5:3 6 8:4 9:4 | 10:3 9:3 8 6:4 5:4 | 4:3 6:3 8 9:3 7:3 5 | 8:1 6:3 8:4 -:8', clv: '..x..x.x..x..x.x|..x..x....x..x..', bas: '1..1..8..7.5.1..|1..1..8.1..1..5.', kik: 'x.....x...x.....|x.....x.x..x....', snr: '....x.......x...|....x.......x..o', hat: 'x.xxx.x.x.xxx.x.', oph: '..............x.' },
      B: { n: 8, c: 'AM7|C#m7 B|F#m7|B9s|AM7|G#m7 C#m7|F#m7 B|E', syn: '1:3 5:3 6 8:4 5:4 | 3 5 6:1 3:3 2:4 -:4 | 4:3 6:3 8 - 8:1 9:1 8 6 | 5:3 2:3 5 -:4 6:1 5:1 2 | 1:3 5:3 6 8:4 9:4 | 10:3 9:3 8 6:4 5:4 | 4:3 6:3 8 9:3 7:3 5 | 8:1 6:3 8:4 -:8', dbl: CALL + '|-:32|1:4 5:4 6:1 8:3 9:4|-:48', clv: '..x..x.x..x..x.x|..x..x....x..x..', brs: '............x.x.|................|............x.x.|........x..x..x-', epi: 'x-----..........|x-----..x-----..', bas: '1.11..8..7.5.13.|1.1...8.1.1...5.', kik: 'x..x..x...x.....|x..x..x.x..x....', snr: '....x..o....x...|....x..o.o..x..o', clp: '....x.......x...', hat: 'x.xxx.x.x.xxx.x.', oph: '..............x.', shk: 'oooooooooooooooo', crs: 'x|||||||' },
      C: { n: 8, c: 'C#m7|B|E|A|C#m7|B|A|B', syn: '6:4 7 8:6 7:4 | 5:4 6 7:6 5:4 | 3:4 5 5:6 8:4 | 8:6 6 4:4 6:4 | 6:4 8 10:6 8:4 | 9:4 7 9:6 7:4 | 8:3 6:3 8 10:4 9 8 | 9:12 -:4', str: 1, chp: '0123212301232123', epi: 'x-------..x---..', bas: '1--.1.8.1--.5.7.|1--.1.8.1--.5.3.', kik: 'x...x...x...x...', clp: '....x.......x...', hat: '..x...x...x...x.', shk: 'o.ooo.ooo.ooo.oo', fill: { snr: '....x...x.x.xxxx' } },
      D: { n: 8, c: 'E7|A9|E7|A B|E7|A9|C#m7|B9s', syn: '- 5:1 6:1 8 6:1 8:1 - 5 6:1 5:1 3 | 4:3 6:3 8 b10:3 8:1 6 - | - 5:1 6:1 8 6:1 8:1 - b10 10:1 8:1 6 | 8:3 6:3 5 2:1 5:1 7 -:4 | - 5:1 6:1 8 6:1 8:1 - 5 6:1 5:1 3 | 4:3 6:3 8 b10:3 8:1 6 - | 6:3 8:3 10 12:3 10:3 8 | 9:8 -:8', clv: 'x..x..x.x..x..x.|..x..x.x..x..x.x', brs: '................|............x..x|................|........x..x..x-', bas: '1.1..81..7.8.1..|1.1..81..5.7.8..', kik: 'x..x..x...x..x..', snr: '....x..o.o..x..o', clp: '....x.......x...', hat: 'xxx.xxx.xxx.xxx.', oph: '...x...x...x...x', fill: { kik: 'x.x...x.x.......', snr: '....x..o.oxxxxxx' } },
      E: { n: 8, c: 'AM7|C#m7 B|F#m7|B9s|AM7|G#m7 C#m7|F#m7 B|E', syn: CALL + '| 4:3 6:3 8 - 8:1 6:1 5 4 | 5:3 2:3 5 -:4 6:1 5:1 2 | 1:3 5:3 6 8:4 9:4 | 10:3 9:3 8 6:4 5:4 | 4:3 6:3 8 9:3 7:3 5 | 8:1 6:3 8:4 -:8', dbl: '3:4 8:4 8:1 10:3 8:4 | 5 8 8:1 5:3 5:4 -:4 | 6:3 8:3 10 -:8 | -:16 | 3:3 8:3 8 10:4 11:4 | 12:3 9:3 12 10:4 8:4 | 6:3 8:3 10 11:3 9:3 7 | 5:4 5:4 -:8', chp: '0123212301232123', str: 1, clv: '..x..x.x..x..x.x|..x..x....x..x..', brs: '................|........x.......|............x.x.|........x..x..x-', bas: '1.11..8..7.5.13.|1.1...8.1.1...5.', kik: 'x..x..x...x.....|x..x..x.x..x....', snr: '....x..o....x...|....x..o.o..x..o', clp: '....x.......x...', hat: 'x.xxx.x.x.xxx.x.', oph: '..............x.', shk: 'oooooooooooooooo', crs: 'x||||x|||' },
    },

    // --- Miami: warm electro in C minor, a son clave underneath, brass answering the synth, and sunset chords in the middle
    miami: {
      bpm: 114, key: 60, scale: 'minor', vol: 0.77, form: 'I A B C D E',
      ch: {
        syn: ['lead', 'm', 0.25, 0, 0.25, 0, { echo: [3, 0.28] }], trp: ['brass', 'm', 0.32, 0.08, 0.28, 0], hrn: ['brass', 's', 0.20, -0.2, 0.22, 60], pno: ['piano', 'a', 0.29, 0.35, 0.18, 67], epi: ['epiano', 'm', 0.42, -0.2, 0.3, 0],
        str: ['warm', 'p', 0.081, 0, 0.35, 55], bas: ['synbass', 'b', 0.24, 0, 0, 36],
        kik: ['kick', 'd', 0.52, 0, 0], clp: ['clap', 'd', 0.20, 0, 0.25], clv: ['clave', 'd', 0.18, -0.4, 0.25], shk: ['shaker', 'd', 0.11, 0.35, 0.05], hat: ['openhat', 'd', 0.11, 0.2, 0.05], cgl: ['conga', 'd', 0.34, -0.25, 0.12], cgh: ['congaHigh', 'd', 0.27, -0.3, 0.12], crs: ['crash', 'd', 0.100, 0, 0.25],
      },
      I: { n: 4, c: 'Cm|Ab Bb|Fm7|G7', clv: 'x..x..x...x.x...', bas: '1-----..1...5.1.|1-....1-....1.3.', str: 1, epi: '1:4 5:4 6:1 8:3 5:4 | -:16 | 3 5 6:1 3:3 2:8 | -:16', shk: '||o.x.o.x.o.x.o.x.', kik: '||x...x...x...x...', cgl: '|||......x.....x.xx', cgh: '|||..x..x..x.x..x..' },
      A: { n: 8, c: 'Cm|Ab Bb|Fm7|G7|Cm|Ab Bb|Fm7 G7|Cm', syn: MIAMI, clv: 'x..x..x...x.x...', bas: '1..1..8...1.5.8.|1..1..8.1..1..5.', kik: 'x...x...x...x...', clp: '....x.......x...', shk: 'o.x.o.x.o.x.o.x.', cgl: 'x.....x...x...xx', cgh: '..xx....x...xx..', hat: '..x...x...x...x.' },
      B: { n: 8, c: 'Cm|Ab Bb|Fm7|G7|Cm|Ab Bb|Fm7 G7|Cm', trp: MIAMI, hrn: '........x..x....|................|........x..x....|....x..x..x.....|........x..x....|................|................|....x..x....x---', pno: '0.2.3..2.3.2..3.|..2.3..1.3.2..3.', syn: '-:32 | -:8 11:1 12:1 11 9 8 | -:80', str: 1, clv: 'x..x..x...x.x...', bas: '1..1..8...1.5.8.|1..1..8.1..1..5.', kik: 'x...x...x...x...', clp: '....x.......x...', shk: 'oooooooooooooooo', cgl: 'x.....x...x...xx', cgh: '..xx....x...xx..', hat: '..x...x...x...x.', crs: 'x|||||||' },
      C: { n: 8, c: 'Eb|Bb|Cm7|Ab|Eb|Bb|Ab|G7', syn: '5:6 4 3:4 5:4 | 7:6 6 5:4 4:4 | 3:6 4 5:4 8:4 | 8:8 7:4 6:4 | 10:6 9 8:1 7:3 5:4 | 9:6 8 7:4 4:4 | 8:6 7 6:4 8:4 | #7:8 9:8', epi: '-:12 7 8 | -:12 5 4 | -:12 10 9 | -:8 10:4 8:4 | -:12 7 10 | -:12 9 7 | -:12 10 12 | 11:8 -:8', str: 1, pno: '0...1...2...1...', bas: '1-----5-8-----5-', kik: 'x...x...x...x...', shk: 'o...o...o...o...', clv: 'o..o..o...o.o...', cgl: '......x.......xx', cgh: '..x.........x...' },
      D: { n: 8, c: 'Cm|Cm|Fm7|Fm7|Ab|Bb|G7|G7', syn: '1:1 3:1 5 -:1 5:1 6:1 5:1 4 3 -:4 | -:16 | 4:1 6:1 8 -:1 8:1 9:1 8:1 6 4 -:4 | -:16 | 6:1 8:1 10 -:1 10:1 11:1 10:1 8 6 -:4 | 7:1 9:1 11 -:1 11:1 12:1 11:1 9 7 -:4 | -:32', trp: '-:96 | 5 #7 9 11 12:1 11:3 9:4 | #7:8 -:8', hrn: '................|x..x..x...x.x...|................|x..x..x...x.x...|............x.x.|............x.x.|................|........x..x..x-', pno: '................|0.2.3..2.3.2..3.', bas: '1.1..18.....5.7.|1.1..18...1.5.8.', kik: 'x...x...x...x...', clp: '....x.......x...', clv: 'x..x..x...x.x...', cgl: 'x..x..x...x.x.xx', cgh: '.xx.xx.x.x.x.x..', shk: 'o.x.o.x.o.x.o.x.', fill: { kik: 'x...x...x.......', cgl: 'x..x..x.x.x.x.xx' } },
      E: { n: 8, c: 'Cm|Ab Bb|Fm7|G7|Cm|Ab Bb|Fm7 G7|Cm', syn: MIAMI, trp: '3:8 5:4 3:4 | 5:4 8:4 9:4 7:4 | 8:8 6:4 8:4 | 9:8 #7:8 | 3:8 5:4 5:4 | 8:3 10:3 8 7:4 9:4 | 10:3 8:3 6 5:1 6:3 5:4 | 5:6 -:10', hrn: '................|................|................|................|................|................|................|....x..x....x---', pno: '0.2.3..2.3.2..3.|..2.3..1.3.2..3.', str: 1, clv: 'x..x..x...x.x...', bas: '1..1..8...1.5.8.|1..1..8.1..1..5.', kik: 'x...x...x...x...', clp: '....x.......x...', shk: 'oooooooooooooooo', cgl: 'x.....x...x...xx', cgh: '..xx....x...xx..', hat: '..x...x...x...x.', crs: 'x||||x|||' },
    },

    // --- Pittsburgh: bells and sleigh bells first, then the pipe band marches in through the snow
    pittsburgh: {
      bpm: 104, key: 69, scale: 'mixo', vol: 0.89, form: 'I A B C D',
      ch: {
        bel: ['bell', 'm', 0.47, 0.1, 0.4, 0], glo: ['glock', 'm', 0.31, 0.3, 0.4, 12], pip: ['pipes', 'm', 0.24, 0, 0.28, 0], pi2: ['pipes', 'm', 0.17, 0.25, 0.28, 0], drn: ['drone', 'm', 0.15, 0, 0.18, -24],
        cel: ['fiddle', 'm', 0.23, -0.15, 0.35, -12], hrp: ['harp', 'a', 0.21, -0.35, 0.3, 57], str: ['strings', 'p', 0.083, 0, 0.4, 57], bas: ['bass', 'b', 0.43, 0, 0.03, 33],
        slb: ['sleigh', 'd', 0.094, 0.3, 0.12], snr: ['pipesnare', 'd', 0.24, -0.1, 0.18], kik: ['ingoma', 'd', 0.36, 0, 0.1], tmp: ['timp', 'b', 0.39, 0.1, 0.25, 38], crs: ['crash', 'd', 0.10, 0, 0.25],
      },
      I: { n: 4, c: 'A5|A5|D/A|A5', bel: '1:4 5:4 6:1 8:3 5:4 | -:16 | 6:8 4:8 | 3:8 -:8', drn: '1:64', slb: '|x...x...x...x...|x.o.x.o.x.o.x.o.|x.o.x.o.x.o.x.o.', hrp: '|0...1...2...3...|0.1.2.3.2.1.2.1.|0.1.2.3.4.3.2.1.' },
      A: { n: 8, c: 'A|A G|D|A G|A|G D|A G|A', glo: CALL + '| 4:3 5:1 6:1 8:3 6:4 4:4 | 5:1 3:3 1:4 2:8 | 1:4 5:4 6:1 8:3 9:4 | 9:1 7:3 4:4 6:1 8:3 6:4 | 5:1 8:3 5:1 3:3 4:1 2:3 7,:4 | 2:1 1:3 1:12', cel: '1:8 3:8 | 5:8 4:8 | 6:8 4:8 | 3:8 2:8 | 3:8 5:8 | 4:8 6:8 | 5:8 2:8 | 3:12 -:4', hrp: '0.1.2.3.2.1.2.1.|0.1.2.1.0.1.2.1.', str: 1, bas: '1-------5---....|1-------1---....', slb: 'x.o.x.o.x.o.x.o.' },
      B: { n: 8, c: 'A|D|A|G|A|D|G|A', pip: '8:3^ 6:1 5:1 3:3 1:1 3:3 5:4 | 6:3^ 8:1 6:1 4:3 6:4 8:4^ | 5:3^ 6:1 5:1 3:3 1:4 3 5 | 4:1 2:3 7,:4 2:4 4:4^ | 8:3^ 6:1 5:1 3:3 1:1 3:3 5:4 | 6:3^ 5:1 4:1 6:3 8:8^ | 7:3 6:1 4:1 2:3 4:1 7:3 4:4 | 5:1 3:3 1:1 2:3 1:8', drn: '1:128', bas: '1...5...1...5...', tmp: '1.......1.....1.', kik: 'x.......x.....x.', snr: 'X.xxo.x.X.xxoxxo|X.xxo.x.Xoxoxoxo', slb: 'x...x...x...x...', glo: '-:48 | -:8 11 9 7 9 | -:48 | -:8 8 10 12:4', crs: 'x|||||||' },
      C: { n: 8, c: 'F#m|D|A|Em|F#m|D|Bm|G', bel: '6:6 5 3:8 | 4:6 5 6:8 | 5:6 6 8:8 | 7:6 5 2:8 | 6:4 8:4 10:8 | 8:6 6 4:8 | 2:4 4:4 6:4 8:4 | 9:8 7:8', cel: '3:16|1:16|3:16|2:16|3:16|4:16|4:8 6:8|7:8 9:8', hrp: '0.1.2.3.4.3.2.1.', str: 1, bas: '1-----------....', slb: 'o...o...o...o...', fill: { snr: 'o.o.o.o.xoxoxxxx' } },
      D: { n: 12, c: 'A|A G|D|A G|A|G D|A G|A|A|D|G|A', pip: '1:4^ 5:4 6:1 8:3 5:4^ | 3 5 6:1 3:3 2:8^ | 4:3^ 5:1 6:1 8:3 6:4 4:4^ | 5:1 3:3 1:4 2:8^ | 1:4^ 5:4 6:1 8:3 8:4^ | 7:1 7:3 4:4 6:1 8:3 6:4 | 5:1 8:3 5:1 3:3 4:1 2:3 7,:4 | 2:1 1:3 1:12^ | 8:3^ 6:1 5:1 3:3 1:1 3:3 5:4 | 6:3^ 8:1 6:1 4:3 6:4 8:4^ | 7:3 6:1 4:1 2:3 4:1 7:3 4:4 | 5:1 3:3 2:1 1:3 1:8', pi2: '-:64 | 3:4 3:4 4:1 6:3 5:4 | 5:1 5:3 2:4 4:1 6:3 4:4 | 3:1 5:3 3:1 1:3 2:1 7,:3 7,:4 | 7,:1 1:3 1:12 | 3:4 5:4 3:4 3:4 | 4:8 6:8 | 4:8 2:8 | 3:8 1:8', drn: '1:192', bel: '1:16 | 3:8 2:8 | 4:16 | 3:8 2:8 | 5:16 | 7:8 6:8 | 5:8 4:8 | 1:16 | 8:16 | 6:16 | 7:16 | 5:16', str: 1, bas: '1...5...1...5...|1...5...1...3...', tmp: '1.......1.....1.', kik: 'x.......x.....x.', snr: 'X.xxo.x.X.xxoxxo|X.xxo.x.Xoxoxoxo', slb: 'x.o.x.o.x.o.x.o.', crs: 'x||||x|||x|||', fill: { snr: 'X.xxo.x.X.......', kik: 'x.......x.......' } },
    },

    // --- The bosses: comic menace in D minor. The second half adds the channels marked rage and speeds up, without a break
    boss: {
      bpm: 146, rageBpm: 160, key: 62, scale: 'minor', vol: 0.79, form: 'I A B C D',
      ch: {
        brs: ['brass', 'm', 0.25, 0, 0.18, 0], low: ['brass', 'm', 0.24, -0.15, 0.15, -12], piz: ['pizz', 'm', 0.61, 0.15, 0.2, 0], pz2: ['pizz', 'm', 0.38, -0.25, 0.2, -12], blk: ['block', 'd', 0.32, 0.35, 0.15], fid: ['fiddle', 'm', 0.31, 0.1, 0.28, 0],
        stb: ['strings', 's', 0.31, 0.2, 0.2, 57, { a: 0.02, r: 0.1 }], str: ['strings', 'p', 0.074, 0, 0.3, 53], bas: ['synbass', 'b', 0.24, 0, 0, 33], tmp: ['timp', 'b', 0.38, 0.05, 0.2, 38],
        kik: ['kick', 'd', 0.49, 0, 0], snr: ['snare', 'd', 0.32, 0, 0.12], tom: ['tom', 'd', 0.35, -0.15, 0.12], hat: ['hat', 'd', 0.13, 0.25, 0], crs: ['crash', 'd', 0.11, 0, 0.2],
        ghi: ['glock', 'm', 0.17, 0.3, 0.3, 12, { rage: 1 }], osc: ['chip', 'a', 0.094, -0.4, 0.15, 69, { rage: 1 }], kk2: ['kick', 'd', 0.34, 0, 0, 0, { rage: 1 }], ht2: ['hat', 'd', 0.13, -0.25, 0, 0, { rage: 1 }], tm2: ['tom', 'd', 0.34, 0.25, 0.12, 0, { rage: 1 }], hrn: ['brass', 's', 0.20, 0.25, 0.2, 57, { rage: 1 }],
      },
      I: { n: 4, c: 'Dm|Dm|Bb|A7', bas: '1.1.8.1.7.1.5.7.', tmp: '1...............|1.......1...1...', kik: 'x...x...x...x...', brs: '1:4 5:4 6:1 8:3 5:4 | -:32 | -:8 5:1 6:1 #7 8:4', stb: '|........x..x....|x..x..x.........|x..x..x...x.x...', hat: 'x.x.x.x.x.x.x.x.', crs: 'x|||', tom: '|||........x.x.xxxx', kk2: '..x...x...x...x.', ht2: '.x.x.x.x.x.x.x.x', osc: '0123012301230123' },
      A: { n: 8, c: 'Dm|Bb A|Gm|A7|Dm|Bb C|Gm A7|Dm', brs: BOSS, ghi: BOSS, stb: '..x...x...x...x.|..x...x...x...x.', bas: '1.1.8.1.7.1.5.7.|1.1.8.1.1.1.5.3.', tmp: '1.......1.......', kik: 'x...x...x...x...', snr: '....x.......x...|....x.......x.xx', hat: 'x.x.x.x.x.x.x.x.', crs: 'x|||||||', kk2: '..x...x...x...x.', ht2: '.x.x.x.x.x.x.x.x', osc: '0123012301230123', tm2: '|||......x.x.x.x.x.|' },
      B: { n: 8, c: 'Dm|Dm|Eb|Dm|Gm|Dm|Bb|A7', piz: '1 1 3 - 5 4 3 2 | 1 3 1 5, 1 -:6 | b2 b2 4 - 6 5 4 3 | 5 4 3 2 1 -:6 | 4 4 6 - 8 7 6 5 | 4 5 6 5 3 -:6 | 8 7 6 5 4 3 4 6 | 5:4 #7:4 9:3 10:1 9:4', pz2: '1:4 5:4 1:4 5:4 | 1:4 5:4 1:4 -:4 | b2:4 6:4 b2:4 6:4 | 1:4 5:4 1:4 -:4 | 4:4 8:4 4:4 8:4 | 1:4 5:4 1:4 -:4 | 6:4 4:4 6:4 4:4 | 5:4 9:4 5:4 -:4', blk: 'x...o...x...o...|x...o...x.xxx.x.', ghi: '-:24 8:1 8:3 -:4 | -:32 | -:24 5:1 5:3 -:4 | -:32', bas: '1...5...1...5...|1...5...1.......', kik: 'x.......x.......', snr: '..............oo|........o..o....', hat: 'x...x...x...x...', stb: '................|............x...', kk2: '....x.......x...', ht2: '..x...x...x...x.', osc: '0.1.2.3.2.1.2.1.', fill: { snr: '........x.x.xxxx', tom: '....x..x........' } },
      C: { n: 8, c: 'Bb|C|Dm|Dm|Bb|C|A7|A7', fid: '10:6 9 8:8 | 9:6 8 7:8 | 8:4 5:4 10:4 8:4 | 12:8 10:4 8:4 | 10:6 11 12:4 10:4 | 11:6 10 9:4 7:4 | 9:4 #7:4 5:4 #7:4 | 9 10 9 8 #7:8', brs: '-:32 | -:8 5:1 6:3 5:4 | -:8 5:1 6:3 8:4 | -:32 | 5,:8 #7,:8 | 2:8 5:8', low: '6:16|7:16|8:16|5:16|6:16|7:16|5:16|5:16', str: 1, bas: '1.1.8.1.1.1.8.1.', tmp: '1.......1...1...', kik: 'x...x...x...x...', snr: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', crs: 'x||||x|||', kk2: '..x...x...x...x.', ht2: '.x.x.x.x.x.x.x.x', osc: '3210321032103210', hrn: 'x..x..x.........', tm2: '..............xx', fill: { tom: 'x..x..x.x.x.xxxx', snr: '....x.......xxxx' } },
      D: { n: 8, c: 'Dm|Bb A|Gm|A7|Dm|Bb C|Gm A7|Dm', brs: CALL + '| 4:4 8:4 10:1 11:3 8:4 | 9 8 #7:1 9:3 5:8 | 1:4 5:4 6:1 8:3 5:4 | 3 5 6:1 8:3 7:4 9:4 | 10:3 9:1 8:4 #7:3 9:1 5:4 | 8:4 -:4 8:4 -:4', low: '8:4 5:4 3:1 5:3 1:4 | 6:8 5:8 | 4:4 8:4 6:1 8:3 4:4 | 5:8 #7:8 | 8:4 5:4 3:1 5:3 1:4 | 6:8 7:8 | 4:8 5:8 | 8:4 -:4 8:4 -:4', fid: '12:8 10:8 | 10:8 9:8 | 11:8 13:8 | 12:8 11:4 #7:4 | 12:8 10:8 | 10:8 11:8 | 13:8 12:4 #7:4 | 8:4 -:12', ghi: '-:32|-:12 13:1 11:3|-:12 12:4|-:32|-:32', piz: '-:112 | -:8 5 4 3 2', stb: '..x...x...x...x.', str: 1, bas: '1.1.8.1.7.1.5.7.|1.1.8.1.1.1.5.3.', tmp: '1.......1.......', kik: 'x...x...x...x...', snr: '....x.......x...|....x..o....x.xx', hat: 'x.x.x.x.x.x.x.x.', crs: 'x||||x|||', kk2: '..x...x...x...x.', ht2: '.x.x.x.x.x.x.x.x', osc: '0123012301230123', hrn: 'x...........x.x.', fill: { kik: 'x...x...x.......', snr: '....x...x...oxxx', hat: 'x.x.x...........', kk2: '..x.............', ht2: '.x.x............', osc: '01230123........' } },
    },

    // --- The buggy race: banjo rolls, whistle and handclaps, and a lift of a whole tone for the last lap
    buggy: {
      bpm: 158, key: 62, scale: 'major', vol: 0.82, form: 'I A B C D E',
      ch: {
        whi: ['whistle', 'm', 0.25, 0.05, 0.25, 12], fid: ['fiddle', 'm', 0.26, -0.1, 0.2, 0], ban: ['banjo', 'a', 0.24, 0.35, 0.1, 57], bjm: ['banjo', 'm', 0.47, 0.2, 0.12, 0], gtr: ['guitar', 's', 0.21, -0.35, 0.1, 52],
        str: ['strings', 'p', 0.067, 0, 0.3, 57], bas: ['bass', 'b', 0.39, 0, 0.02, 38],
        kik: ['kick', 'd', 0.42, 0, 0], snr: ['snare', 'd', 0.22, 0, 0.1], clp: ['clap', 'd', 0.22, -0.1, 0.2], shk: ['shaker', 'd', 0.074, 0.3, 0.05], tmb: ['riq', 'd', 0.11, -0.3, 0.1], blk: ['block', 'd', 0.30, 0.4, 0.15], crs: ['crash', 'd', 0.088, 0, 0.2],
      },
      I: { n: 4, c: 'D|D|G|A', blk: 'x..x..x.x..x..x.', kik: 'x...x...x...x...', ban: '|0.2.1.3.2.1.3.2.', whi: '-:32 | 1:4 5:4 6:1 8:3 5:4 | 5 6 7 8 9:4 -:4', fill: { snr: 'x..x..x.xxxxxxxx' }, gtr: '||....x.......x...' },
      A: { n: 8, c: 'D|Bm A|G|A|D|G D|G A|D', bjm: BUGGY, gtr: '....x.......x...', bas: '1...5...1...5...|1...5...1...3...', kik: 'x.......x.......', snr: '....x.......x...', shk: 'x.o.x.o.x.o.x.o.' },
      B: { n: 8, c: 'D|Bm A|G|A|D|G D|G A|D', whi: BUGGY, fid: '3:8 5:4 3:4 | 5:4 3:4 5:8 | 6:8 4:8 | 7:4 5:4 7:8 | 3:8 5:4 6:4 | 6:8 5:8 | 4:8 7,:8 | 1:8 -:8', ban: '0.2.1.3.2.1.3.2.|3.1.2.0.1.2.3.1.', gtr: '....x.......x...', bas: '1...5...1...5...|1...5...1.1.3...', kik: 'x...x...x...x...', snr: '....x.......x..o', clp: '....x.......x...', shk: 'x.o.x.o.x.o.x.o.', tmb: '..x...x...x...x.', crs: 'x|||||||' },
      C: { n: 8, c: 'Bm|G|D|A|Bm|G|A|A7', fid: '6:3 8:3 10 9 8 6 8 | 4:3 6:3 8 9 8 6 4 | 5:3 8:3 10 12 10 8 5 | 9:8 7 9 12:4 | 10:3 10:3 10 9 8 6 8 | 11:3 11:3 11 10 9 8 6 | 9 8 7 5 7 9 12 9 | 10:1 9:3 5:4 5:1 6:1 7 9:4', str: 1, ban: '0.2.1.3.2.1.3.2.', gtr: '..x...x...x...x.', bas: '1.....1.5...5...', kik: 'x...x...x...x...', snr: '..x...x...x...x.', shk: 'oooooooooooooooo', fill: { snr: 'x.x.x.x.xxxxxxxx' } },
      D: { n: 8, c: 'D|D|G|D|D|D|A|A7', bjm: '1 1 5 5 6:1 8:3 5:4 | -:16 | 4 4 8 8 9:1 8:3 6:4 | -:16 | 1 3 5 3 6 5 3 5 | 8 6 5 3 5 3 2 1 | -:32', whi: '-:16 | 1 1 5 5 6:1 8:3 5:4 | -:16 | 1 1 5 5 6:1 8:3 5:4 | -:32 | 9 7 5 7 9 7 9 11 | 12:4 11:4 9:4 7:4', clp: 'x...x...x...x...|x...x...x.x.x...', kik: 'x...x...x...x...', bas: '1...............|1.......5...1...', blk: '..x...x...x...x.', tmb: '|||||..x...x...x...x.|..x...x...x...x.|xxxxxxxxxxxxxxxx', gtr: '||||||x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.x.', fill: { snr: '........xxxxxxxx' } },
      E: { n: 8, up: 2, c: 'D|Bm A|G|A|D|G D|G A|D', whi: BUGGY, bjm: '1 1 5 5 6:1 8:3 5 3 | 3 5 6:1 3:3 2:4 3 2 | 4 4 8 8 9:1 8:3 6 4 | 5 6 5:1 3:3 2:8 | 1 1 5 5 6:1 8:3 9 10 | 11 10 9 8 10 9 8 5 | 6 8 6 4 5 7 9 7 | 8:1 9:3 8:4 8:4 -:4', fid: '5:8 8:8 | 8:4 6:4 7:8 | 8:8 6:8 | 9:8 7:8 | 5:8 8:8 | 6:8 5:8 | 8:8 7:8 | 5:4 8:4 8:4 -:4', ban: '0.2.1.3.2.1.3.2.|3.1.2.0.1.2.3.1.', str: 1, gtr: '....x.......x...', bas: '1...5...1...5...|1...5...1.1.3...', kik: 'x...x...x...x...', snr: '....x.......x..o', clp: '....x.......x...', shk: 'xoxoxoxoxoxoxoxo', tmb: '..x...x...x...x.', crs: 'x||||x|||', fill: { kik: 'x...x...x.......', snr: '....x...x.......', ban: '0.2.1.3.2.......', bas: '1...5...1.......' } },
    },

    // --- Victory: the call as a fanfare in the very first bar, since after a boss it is only heard for three seconds
    victory: {
      bpm: 124, key: 60, scale: 'major', vol: 0.82, form: 'A B C',
      ch: {
        brs: ['brass', 'm', 0.25, 0, 0.28, 0], br2: ['brass', 'm', 0.20, -0.2, 0.28, 0], glo: ['glock', 'm', 0.22, 0.3, 0.35, 12], whi: ['whistle', 'm', 0.29, 0.1, 0.3, 12], pip: ['pipes', 'm', 0.22, 0.05, 0.28, 12], mlt: ['marimba', 'a', 0.22, 0.4, 0.2, 60],
        str: ['strings', 'p', 0.078, 0, 0.4, 55], hrp: ['harp', 'a', 0.19, -0.35, 0.3, 60], bas: ['bass', 'b', 0.41, 0, 0.03, 36], tmp: ['timp', 'b', 0.38, 0.1, 0.25, 36],
        kik: ['kick', 'd', 0.40, 0, 0], snr: ['snare', 'd', 0.20, 0, 0.15], clp: ['clap', 'd', 0.20, -0.1, 0.2], tmb: ['riq', 'd', 0.098, 0.3, 0.1], crs: ['crash', 'd', 0.12, 0, 0.25],
      },
      A: { n: 8, c: 'C|Am G|F|G|C|Am F|Dm G|C', brs: CALL + '| 4:3 5:1 6:4 8:4 6:4 | 9:4 7:1 9:3 5:8 | 1:4 5:4 6:1 8:3 10:4 | 10:3 9:1 8:4 6:1 8:3 6:4 | 4 6 9:1 8:3 7 9 12:1 9:3 | 8:1 10:3 8:12', br2: '3,:4 1:4 3:1 3:3 3:4 | 1 3 3:1 1:3 7,:8 | 1:3 1:1 4:4 4:4 4:4 | 7:4 5:1 5:3 2:8 | 3,:4 1:4 3:1 3:3 5:4 | 8:3 5:1 3:4 4:1 4:3 4:4 | 2 4 4:1 6:3 5 5 7:1 7:3 | 5:1 5:3 5:12', glo: '1:4 5:4 6:1 8:3 5:4 | -:112', str: 1, hrp: '................|0.1.2.3.4.3.2.1.', bas: '1.......5...1...|1...5...1...5...', tmp: '1.......1...1.1.|1.......1.......', kik: 'x.......x.......', snr: 'o.xoo.x.o.xoo.xx', tmb: '....x.......x...', crs: 'x||||x|||' },
      B: { n: 8, c: 'F|G|Em|Am|Dm|G|C|G', whi: '6:3 8:3 6 5:4 4:4 | 5:3 7:3 5 4:4 2:4 | 3:3 5:3 7 5:4 3:4 | 8:3 7:1 8:4 6:8 | 4:3 6:3 8 9:4 8:4 | 7:3 9:3 7 5:4 7:4 | 8:3 10:3 8 5:4 3:4 | 2:4 3:4 5:8', mlt: '0.2.1.3.2.1.3.2.', str: 1, hrp: '..0...1...2...1.', bas: '1..1..5.1..1..5.', kik: 'x.....x.x.......', clp: '....x.......x...', tmb: 'x.x.x.x.x.x.x.x.', glo: '-:60 8 9 | 10:8 -:56', fill: { snr: '........x.xxxxxx' } },
      C: { n: 8, c: 'C|Am G|F|G|C|Am F|Dm G|C', brs: CALL + '| 4:3 5:1 6:4 8:4 6:4 | 9:4 7:1 9:3 5:8 | 1:4 5:4 6:1 8:3 10:4 | 10:3 9:1 8:4 6:1 8:3 6:4 | 4 6 9:1 8:3 7 9 12:1 9:3 | 8:1 10:3 8:8 -:4', pip: '1:4^ 5:4 6:1 8:3 5:4^ | 3 5 6:1 3:3 2:8 | 4:3^ 5:1 6:4 8:4^ 6:4 | 5:4 2:1 5:3 5:8^ | 1:4^ 5:4 6:1 8:3 8:4^ | 8:3 6:1 5:4 6:1 8:3 6:4 | 4 6 6:1 8:3 5 5 7:1 7:3 | 8:4^ 8:8 -:4', whi: '-:112 | -:8 8 5 6 7', mlt: '0.2.1.3.2.1.3.2.', str: 1, hrp: '0.1.2.3.4.3.2.1.', bas: '1...5...1...5...', tmp: '1.......1.......|1.......1...1.1.', kik: 'x...x...x...x...', snr: 'o.xoo.x.o.xoo.xx', clp: '....x.......x...', tmb: '..x...x...x...x.', crs: 'x||||x|||', fill: { snr: 'o.x.x...o.xxxxxx', kik: 'x...x...x.......' } },
    },

    // --- Commencement: the pipes lead the procession for four bars (12 seconds, up to the moment the caps fly), then everybody plays
    ending: {
      bpm: 79, key: 62, scale: 'major', vol: 0.87, form: 'I J A B C D',
      ch: {
        pip: ['pipes', 'm', 0.22, 0, 0.35, 0], drn: ['drone', 'm', 0.13, 0, 0.2, -24], fid: ['strings', 'm', 0.39, -0.08, 0.4, 0, { a: 0.12, r: 0.3 }], hrn: ['brass', 'm', 0.22, -0.2, 0.35, -12, { a: 0.06 }], brs: ['brass', 'm', 0.25, 0.1, 0.35, 0, { a: 0.04 }], bel: ['bell', 'm', 0.41, 0.25, 0.45, 0], glo: ['glock', 'm', 0.20, 0.3, 0.45, 12],
        hrp: ['harp', 'a', 0.28, -0.3, 0.35, 57], str: ['strings', 'p', 0.077, 0, 0.45, 54], bas: ['bass', 'b', 0.39, 0, 0.05, 38], cel: ['strings', 'b', 0.14, 0, 0.3, 38, { a: 0.15 }], tmp: ['timp', 'b', 0.39, 0.05, 0.3, 38],
        snr: ['pipesnare', 'd', 0.25, -0.1, 0.25], kik: ['ingoma', 'd', 0.34, 0, 0.15], crs: ['crash', 'd', 0.100, 0, 0.35],
      },
      I: { n: 4, c: 'D|Bm A|G|A', pip: '1:4^ 5:4 6:1 8:3 5:4^ | 3 5 6:1 3:3 2:8^ | 4:4^ 6:4 8:6^ 6 | 5:6^ 3 2:8', drn: '1:64', bel: '1:16 | 3:8 2:8 | 6:16 | 5:8 9:8', str: 1, cel: '1---------------|1-------1-------', hrp: '0...1...2...3...|0.1.2.3.2.1.2.1.|0.1.2.3.4.3.2.1.|0.1.2.3.4.3.2.1.', tmp: '1...............|1...............|1.......1.......|1...1...1.1.1111', fill: { snr: 'o...o.o.o.o.xxxx' } },
      J: { n: 4, c: 'D|Bm G|Em A|D', brs: '1:4 5:4 6:1 8:3 10:4 | 10:3 9:1 8:4 6:4 8:4 | 4:4 6:4 5:1 3:3 2:4 | 1:14 -', pip: '1:4^ 5:4 6:1 8:3 8:4^ | 6:3 5:1 3:4^ 6:4 8:4^ | 4:4 6:4 5:1 3:3 2:4^ | 1:16^', fid: '10:8 12:8 | 10:8 11:8 | 9:8 7:8 | 8:16', hrn: '8:8 5:8 | 6:8 4:8 | 6:8 7:8 | 8:16', drn: '1:64', bel: '8:16|8:8 6:8|4:8 7:8|8:16', glo: '8 5 6 8 10 8 6 5 | -:48', hrp: '0.1.2.3.4.3.2.1.', str: 1, cel: '1-------1-------', tmp: '1.......1...1...', kik: 'x.......x.......', snr: 'x.xoo.xox.xoo.xx', crs: 'x|||', fill: { snr: 'x...............', kik: 'x...............', tmp: '1...............' } },
      A: { n: 8, c: 'D|Bm A|G|A|D|Bm G|Em A|D', fid: CALL + '| 4:4 6:4 8:6 6 | 5:6 3 2:8 | 1:4 5:4 6:1 8:3 10:4 | 10:3 9:1 8:4 6:4 8:4 | 4:4 6:4 5:1 3:3 2:4 | 1:12 -:4', hrp: '0.1.2.3.4.3.2.1.', str: 1, bas: '1-------5-------|1-------1-------', glo: '-:60 8 9 | 10:4 -:44 | -:8 5 6 8:4' },
      B: { n: 8, c: 'D|Bm A|G|A|D|Bm G|Em A|D', pip: '1:4^ 5:4 6:1 8:3 5:4^ | 3 5 6:1 3:3 2:8^ | 4:4^ 6:4 8:6^ 6 | 5:6^ 3 2:8 | 1:4^ 5:4 6:1 8:3 8:4^ | 6:3 5:1 3:4^ 6:4 8:4^ | 4:4 6:4 5:1 3:3 2:4^ | 1:12 -:4', drn: '1:128', hrn: '3:8 5:8 | 5:8 7:8 | 6:8 8:8 | 7:8 5:8 | 8:8 5:8 | 6:8 4:8 | 6:8 7:8 | 8:12 -:4', str: 1, cel: '1---------------|1-------1-------', tmp: '1...........1...', hrp: '0...1...2...1...', kik: 'x.......x.......', snr: '................|........o.oxo.xx' },
      C: { n: 8, c: 'G|D/F#|Em|A|G|D|Em A|A7', fid: '6:6 5 4:4 6:4 | 5:6 3 1:8 | 2:4 4:4 6:4 4:4 | 5:12 -:4 | 8:6 6 4:4 6:4 | 10:6 9 8:4 5:4 | 6:4 4:4 5:4 2:4 | 7:8 9:8', hrn: '4:8 6:8 | 5:8 3:8 | 4:8 2:8 | 5:8 7:8 | 6:8 4:8 | 5:8 8:8 | 6:8 7:8 | 5:8 7:8', bel: '-:48|-:12 9:4 | -:48 | -:8 12:8', hrp: '0.1.2.3.4.3.2.1.', str: 1, cel: '1-------1-------', bas: '1-------5-------', tmp: '|||||||1...1...1.1.1111', fill: { snr: 'o...o...o.o.oxxx' } },
      D: { n: 8, c: 'D|Bm A|G|A|D|Bm G|Em A|D', pip: '1:4^ 5:4 6:1 8:3 5:4^ | 3 5 6:1 3:3 2:8^ | 4:4^ 6:4 8:6^ 6 | 5:6^ 3 2:8 | 1:4^ 5:4 6:1 8:3 8:4^ | 6:3 5:1 3:4^ 6:4 8:4^ | 4:4 6:4 5:1 3:3 2:4^ | 1:16^', brs: '1:4 5:4 6:1 8:3 5:4 | 3 5 6:1 3:3 2:8 | 4:4 6:4 8:6 6 | 5:6 3 2:8 | 1:4 5:4 6:1 8:3 10:4 | 10:3 9:1 8:4 6:4 8:4 | 4:4 6:4 5:1 3:3 2:4 | 1:14 -', fid: '8:8 10:8 | 10:8 9:8 | 11:8 13:8 | 12:8 9:8 | 10:8 12:8 | 10:8 11:8 | 9:8 7:8 | 8:16', hrn: '3:8 5:8 | 5:8 7:8 | 6:8 8:8 | 7:8 5:8 | 8:8 5:8 | 6:8 4:8 | 6:8 7:8 | 8:16', drn: '1:128', bel: '1:16|3:8 2:8|6:16|5:16|8:16|8:8 6:8|4:8 7:8|8:16', hrp: '0.1.2.3.4.3.2.1.', str: 1, cel: '1-------1-------', tmp: '1.......1...1...', kik: 'x.......x.......', snr: 'x.xoo.xox.xoo.xx', crs: 'x||||x|||', fill: { snr: 'x...............', kik: 'x...............', tmp: '1...............' } },
    },

    // --- Game over and the Pass/No Pass choice: the call at half speed, hopeful rather than sad
    quiet: {
      bpm: 76, key: 63, scale: 'major', vol: 1.09, form: 'A B',
      ch: { epi: ['epiano', 'm', 0.57, -0.05, 0.4, 0], box: ['musicbox', 'm', 0.30, 0.25, 0.5, 12], hrp: ['harp', 'a', 0.27, -0.3, 0.4, 58], str: ['warm', 'p', 0.11, 0, 0.4, 55], bas: ['bass', 'b', 0.38, 0, 0.05, 39] },
      A: { n: 8, c: 'Eb|Cm7|AbM7|Bb|Eb/G|Ab|Fm7 Bb|Eb', epi: '1:8 5:8 | 6 8:6 5:8 | 3:4 5:4 6 3:6 | 2:16 | 1:8 5:8 | 6 8:6 9:8 | 8:4 6:4 5:4 2:4 | 1:16', hrp: '0...1...2...1...', str: 1, bas: '1---------------|1-----------5---', box: '-:48 | -:8 5 6 8:4 | -:48 | -:4 5 8 9:4 -:4' },
      B: { n: 8, c: 'Cm|Gm|Ab|Eb|Fm|Cm|AbM7|Bb', epi: '5:8 4:4 3:4 | 2:12 3:4 | 4:8 3:4 1:4 | 5:16 | 6:8 5:4 4:4 | 3:8 5:8 | 6:4 5:4 3:4 1:4 | 2:16', box: '-:48 | -:4 5 6 8:4 5:4 | -:32 | -:8 10:4 8:4 | 9:4 7:4 5:8', hrp: '0.1.2.1.3.1.2.1.', str: 1, bas: '1-----------5---' },
    },

    // --- The scrapbook: a small waltz for music box, thumb piano and guitar
    scrapbook: {
      bpm: 100, bar: 12, key: 65, scale: 'major', vol: 0.94, form: 'A B',
      ch: { box: ['musicbox', 'm', 0.55, 0.1, 0.4, 0], kal: ['kalimba', 'm', 0.63, -0.15, 0.3, 0], nay: ['nay', 'm', 0.12, 0.1, 0.5, 0], gtr: ['guitar', 'a', 0.29, -0.3, 0.25, 53], str: ['warm', 'p', 0.081, 0, 0.4, 53], bas: ['bass', 'b', 0.36, 0, 0.05, 36], shk: ['shaker', 'd', 0.11, 0.3, 0.1] },
      A: { n: 16, c: 'F|F|Dm|C|Bb|F|Gm|C|F|F/A|Dm|C|Bb|C|F|F', box: '1:4 5:4 6:1 8:3 | 5:8 3:4 | 5:4 6:1 3:3 1:4 | 2:12 | 4:4 6:4 8:4 | 8 6 5:8 | 4:4 3 4 6:4 | 5:12 | 1:4 5:4 6:1 8:3 | 9:8 8:4 | 8:4 6:1 5:3 3:4 | 5:4 2:8 | 4:4 3 4 6:4 | 5:4 6 5 2:4 | 2:1 1:11 | -:12', kal: '-:36 | -:4 5 6 7:4 | -:36 | -:4 7 6 5 2 | -:36 | -:4 9 7 5:4 | -:36 | 5 6 8 9 10:4', gtr: '....0.1.2.1.', bas: '1-------....', str: 1 },
      B: { n: 16, c: 'Dm|Am|Bb|F|Gm|Dm|Bb|C|Dm|Am|Bb|F|Gm|C|F|C', kal: '6:6 5 3:4 | 5:8 3:4 | 4:6 5 6:4 | 5:12 | 4:4 6:4 9:4 | 8:6 6 3:4 | 4:4 5:4 6:4 | 5:4 7:4 9:4 | 10:6 9 8:4 | 10:4 7:4 5:4 | 6:6 8 6:4 | 5:12 | 4 5 6 4 2:4 | 2:4 3 2 5,:4 | 1:12 | -:12', nay: '8:12 | 7:12 | 6:12 | 8:12 | 9:12 | 8:12 | 6:12 | 7:12 | 8:12 | 7:12 | 6:12 | 8:12 | 9:8 6:4 | 7:12 | 8:12 | -:12', box: '-:36 | -:4 10 9 8 5 | -:36 | -:12 | -:36 | -:4 12 10 8 5 | -:24 | 8 5 6 3 5:4 | 2 3 5:8', gtr: '0...1.2.3.2.', bas: '1-------5---', str: 1, shk: '....o...o...' },
    },
  };

  // --- Reading the score: text in, a list of notes for every step out ---------
  const PITCH = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const CHORD = { '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 9: [0, 4, 7, 10, 14], '9s': [0, 5, 7, 10, 14] };
  const pitchOf = s => PITCH[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
  function readChord(s) {
    const [, root, kind, low] = /^([A-G][b#]?)(m7|m|M7|9s|9|7|5|)(?:\/([A-G][b#]?))?$/.exec(s);
    return { root: pitchOf(root), low: pitchOf(low || root), tones: CHORD[kind] };
  }
  const inScale = (scale, i) => scale[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7);
  function voicing(ch, up, from) { // every chord sits in the same octave, so harmonies glide instead of jumping
    const tones = ch.tones.length > 3 ? ch.tones.slice(1) : ch.tones; // the bass has the root
    return tones.map(t => from + (((ch.root + up + t - from) % 12) + 12) % 12).sort((a, b) => a - b);
  }
  const compiled = {};
  function compile(id) {
    if (compiled[id]) return compiled[id];
    const tune = TUNES[id], scale = SCALE[tune.scale], beat = tune.beat || 4, bar = tune.bar || beat * 4, sections = tune.form.split(' ').map(k => tune[k]);
    const total = sections.reduce((n, s) => n + s.n, 0) * bar, steps = Array.from({ length: total }, () => []);
    const add = (step, c, midi, len, vel, grace) => { const [, , , , , , o = {}] = tune.ch[c]; steps[step % total].push({ c, midi, len, vel, grace, rage: !!o.rage }); };
    seed = 4242;
    let start = 0;
    for (const s of sections) {
      const chords = s.c.split('|').map(b => b.trim().split(/\s+/).map(readChord)), up = s.up || 0;
      const chordAt = (b, i) => { const list = chords[b % chords.length]; return list[Math.floor(i * list.length / bar)]; };
      for (const c in tune.ch) {
        const [voice, kind, , , , reg = 0, o = {}] = tune.ch[c], part = s[c], fill = s.fill && s.fill[c];
        if (part === undefined && !fill) continue;
        if (kind === 'm') {
          let at = start;
          for (const word of part.split(/[\s|]+/)) {
            if (!word) continue;
            const [, , bend, deg, low, , n, mark] = /^(-|([b#]?)(\d+)(,?))(:(\d+))?([%^]?)$/.exec(word), len = +(n || 2);
            if (deg) {
              const i = +deg - 1 - (low ? 7 : 0), midi = tune.key + up + reg + inScale(scale, i) + (bend === '#' ? 1 : bend === 'b' ? -1 : 0), vel = ((at - start) % beat ? 0.88 : 1) * (0.95 + rnd() * 0.1);
              if (mark === '%') for (let k = 0; k < len; k++) add(at + k, c, midi, 1, vel * (k % 2 ? 0.5 : 0.7));
              else add(at, c, midi, len, vel, mark === '^' ? tune.key + up + reg + inScale(scale, i + 1) : 0);
              if (o.echo) add(at + o.echo[0], c, midi, Math.min(len, 3), vel * o.echo[1]);
            }
            at += len;
          }
          if (at !== start + s.n * bar) (tune.errors = tune.errors || []).push(`${c} is ${(at - start) / bar} bars, not ${s.n}`);
        } else if (kind === 'p') {
          for (let b = 0; b < s.n; b++) { const list = chords[b % chords.length], len = bar / list.length; list.forEach((ch, k) => { for (const midi of voicing(ch, up, reg)) add(start + b * bar + k * len, c, midi, len, 0.94 + rnd() * 0.12); }); }
        } else {
          const bars = (part || '').split('|');
          for (let b = 0; b < s.n; b++) {
            const row = fill && b === s.n - 1 ? fill : bars[b % bars.length];
            if (row && row.length !== bar && row !== 'x') (tune.errors = tune.errors || []).push(`${c} pattern "${row}" is ${row.length} steps`);
            for (let i = 0; i < row.length; i++) {
              const x = row[i]; if (x === '.' || x === '-') continue;
              let hold = 1; while (row[i + hold] === '-') hold++;
              let gap = 1; while (i + gap < bar && row[i + gap] === '.') gap++;
              const at = start + b * bar + i, vel = (i % beat ? 0.86 : i ? 0.97 : 1.05) * (0.94 + rnd() * 0.12);
              if (kind === 'd') { add(at, c, 0, 1, vel * (x === 'X' ? 1.3 : x === 'o' ? 0.5 : 1)); continue; }
              const ch = chordAt(b, i);
              if (kind === 's') { for (const midi of voicing(ch, up, reg)) add(at, c, midi, hold, vel); continue; }
              if (kind === 'a') { const v = voicing(ch, up, reg); add(at, c, v[+x % v.length] + 12 * Math.floor(+x / v.length), hold > 1 ? hold : Math.min(gap, 2), vel); continue; }
              const low = reg + (((ch.low + up - reg) % 12) + 12) % 12, base = reg + (((ch.root + up - reg) % 12) + 12) % 12, fifth = ch.tones[1] === 7 ? 7 : ch.tones[2]; // bass
              add(at, c, { 1: low, 0: base - 5, 3: base + ch.tones[1], 5: base + fifth, 7: base + (ch.tones[3] || (ch.tones[1] === 3 || tune.scale === 'mixo' ? 10 : 9)), 8: low + 12 }[x], hold > 1 ? hold : Math.min(gap, VOICES[voice].loop ? 2 : 6), vel);
            }
          }
        }
      }
      start += s.n * bar;
    }
    const need = new Map(); // samples in the order they are first heard
    steps.forEach((list, i) => { for (const e of list) { const voice = tune.ch[e.c][0], key = sampleKey(voice, e.midi); if (!need.has(key)) need.set(key, { key, voice, midi: e.midi, bar: Math.floor(i / bar) }); } });
    return compiled[id] = { tune, steps, bar, beat, total, need: [...need.values()] };
  }

  // --- The sample bank -------------------------------------------------------
  const bank = new Map();
  const zoneOf = midi => Math.round(midi / 3) * 3;
  const sampleKey = (voice, midi) => midi ? voice + zoneOf(midi) : voice;
  const part = name => ({ key: 'x' + name, voice: 'x' + name, midi: 0 });
  function sample(voice, midi) {
    const key = sampleKey(voice, midi);
    let s = bank.get(key);
    if (s) return s;
    const v = VOICES[voice], r = v.rate || (midi ? 32000 : 44100), d = new Float32Array(Math.ceil((v.loop || v.sec) * r));
    for (let i = 0, h = 0; i <= key.length; i++) { h = (h * 31 + (key.charCodeAt(i) || 7)) % 100003; seed = h + 1; }
    const z = zoneOf(midi), base = v.make(d, r, hz(z));
    let top = 0; const win = Math.floor(r * 0.05); // even out loudness: the loudest twentieth of a second is the same for all
    for (let i = 0; i < d.length; i += win) { let e = 0; for (let j = i, n = Math.min(d.length, i + win); j < n; j++) e += d[j] * d[j]; top = Math.max(top, Math.sqrt(e / win)); }
    let peak = 0; for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    const g = Math.min(0.25 / (top || 1), 1 / (peak || 1)), soft = (v.soft || 0) * r, tail = Math.min(d.length, Math.floor(r * 0.012));
    for (let i = 0; i < d.length; i++) d[i] *= v.loop ? g : g * Math.min(1, (d.length - 1 - i) / tail, soft ? i / soft : 1);
    s = { d, r, base: v.loop && base ? base : hz(z), buffer: null };
    bank.set(key, s);
    return s;
  }
  function bufferOf(ctx, s) {
    if (!s.buffer) { s.buffer = ctx.createBuffer(1, s.d.length, s.r); s.buffer.getChannelData(0).set(s.d); s.d = null; }
    return s.buffer;
  }

  // --- The mixing desk: tunes and effects -> gentle limiter -> soft ceiling just under full scale
  function makeRig(ctx) {
    const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    const roof = ctx.createWaveShaper(), curve = new Float32Array(4097);
    for (let i = 0; i < 4097; i++) { const x = i / 2048 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.62 ? a : 0.62 + 0.24 * Math.tanh((a - 0.62) / 0.24)); }
    roof.curve = curve; roof.connect(ctx.destination);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -7; limiter.knee.value = 6; limiter.ratio.value = 12; limiter.attack.value = 0.003; limiter.release.value = 0.18;
    limiter.connect(gain(LIMITER_TRIM, roof));
    const master = gain(1, limiter), fx = gain(1, master), duck = gain(1, master), shine = ctx.createBiquadFilter(), music = gain(1, shine);
    shine.type = 'highshelf'; shine.frequency.value = 3200; shine.gain.value = 4; shine.connect(duck);
    const room = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 1.5), air = ctx.createBuffer(2, n, ctx.sampleRate); // a small hall
    seed = 99;
    for (let c = 0; c < 2; c++) { const d = air.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; y += (noise() - y) * (0.62 * Math.exp(-t * 2.2) + 0.06); d[i] = y * Math.exp(-t * 4.6) * Math.min(1, t * 90); } }
    room.buffer = air;
    const wetMusic = gain(1, room), wetFx = gain(1, room); room.connect(gain(0.9, master)); // effects and music share it
    return { ctx, gain, master, fx, duck, music, wetMusic, wetFx };
  }
  const LIMITER_TRIM = 0.85; // the browser's compressor adds a little loudness of its own

  function sound(rig, out, voice, midi, t, len, vel, o = {}) { // one note
    const ctx = rig.ctx, v = VOICES[voice], s = sample(voice, midi), src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = bufferOf(ctx, s);
    src.playbackRate.value = (midi ? hz(midi) / s.base : 1) * (o.pitch || 1);
    const r = o.r || v.r || 0.06;
    if (v.loop) {
      const a = Math.min(o.a || v.a, len * 0.7), end = t + Math.max(len, a);
      src.loop = true;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + a); g.gain.setValueAtTime(vel, end); g.gain.linearRampToValueAtTime(0, end + r);
      if (v.flt) { // brightness opens, then settles
        const f = ctx.createBiquadFilter(), [f0, f1, f2, up, down] = v.flt, k = Math.pow(2, (midi - 60) / 24) * (0.7 + 0.3 * Math.min(1, vel * 3));
        f.type = 'lowpass'; f.Q.value = voice === 'synbass' ? 3 : 0.8;
        f.frequency.setValueAtTime(f0 * k, t); f.frequency.exponentialRampToValueAtTime(f1 * k, t + up); f.frequency.exponentialRampToValueAtTime(f2 * k, t + up + down);
        src.connect(f); f.connect(g);
      } else src.connect(g);
      src.start(t, rnd() * v.loop); src.stop(end + r + 0.01);
    } else {
      g.gain.value = vel;
      src.connect(g); src.start(t);
      if (o.damp || v.r) { g.gain.setValueAtTime(vel, t + len); g.gain.linearRampToValueAtTime(0, t + len + r); src.stop(t + len + r + 0.01); }
    }
    g.connect(out);
    return g;
  }

  // --- The sequencer ---------------------------------------------------------
  function startTune(rig, id, t, { step = 0, rage = false, fade = 0.02 } = {}) {
    const score = compile(id), ctx = rig.ctx, bus = rig.gain(0, rig.music), wet = rig.gain(0, rig.wetMusic);
    for (const g of [bus, wet]) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(score.tune.vol, t + fade); }
    return { id, score, bus, wet, step, time: t, faded: t + fade, rage, ch: {} };
  }
  function channel(rig, song, c) {
    if (song.ch[c]) return song.ch[c];
    const [, , vol, pan, echo] = song.score.tune.ch[c], g = rig.gain(vol, null);
    let out = g;
    if (pan && rig.ctx.createStereoPanner) { out = rig.ctx.createStereoPanner(); out.pan.value = pan; g.connect(out); }
    out.connect(song.bus);
    if (echo) { const send = rig.gain(echo, song.wet); out.connect(send); }
    return song.ch[c] = g;
  }
  function pump(rig, song, until) { // hand over every note that begins before `until`
    const { score } = song, tune = score.tune;
    while (song.time < until) {
      const dt = 60 / ((song.rage && tune.rageBpm) || tune.bpm) / score.beat, t = song.time + (tune.swing && song.step % 2 ? tune.swing * dt : 0);
      for (const e of score.steps[song.step]) {
        if (e.rage && !song.rage) continue;
        const [voice, kind, , , , , o] = tune.ch[e.c], out = channel(rig, song, e.c), len = e.len * dt * (kind === 'p' || e.len > 7 ? 1 : 0.93);
        const opt = kind === 's' ? { damp: true, ...o } : o, late = kind === 'd' ? 0 : ((e.vel * 977) % 1) * 0.006; // nobody plays exactly together
        if (e.grace) { sound(rig, out, voice, e.grace, t, 0.035, e.vel, o); sound(rig, out, voice, e.midi, t + 0.045, len - 0.045, e.vel, o); }
        else sound(rig, out, voice, e.midi, t + late, len, e.vel, opt);
      }
      song.time += dt;
      song.step = (song.step + 1) % score.total;
    }
  }
  // Fades glide from wherever the level is (never read .value: some browsers don't report an automated level)
  const glide = (param, to, at, seconds) => param.setTargetAtTime(to, at, seconds / 4);
  function endTune(rig, song, seconds) {
    const now = rig.ctx.currentTime, t = Math.max(now, song.faded);
    for (const g of [song.bus, song.wet]) glide(g.gain, 0, t, seconds);
    setTimeout(() => { song.bus.disconnect(); song.wet.disconnect(); }, (t - now + seconds) * 1000 + 500);
  }

  // --- The conductor: wakes 25 times a second, computes samples a little at a time, keeps a quarter second of music in hand
  const AHEAD = 0.25;
  let rig = null, want = null, scene = 'title', playing = null, held = null, todo = [], queued = '', timer = 0, clockSeen = 0, clockStuck = 0;
  const split = track => track === 'bossRage' ? ['boss', true] : [TUNES[track] ? track : 'title', false];
  function wish(track, on) { // called every frame
    if (track !== scene && track) scene = track;
    want = on && track ? track : null;
    if (!timer) timer = setInterval(tick, 40);
  }
  const COMMON = ['jump', 'doubleJump', 'thud', 'squash', 'ouch', 'dust', 'boing', 'smack', 'swish', 'whoosh', 'crack', 'paw'];
  const opening = id => compile(id).need.filter(n => n.bar < 2);
  let lastNeed = [];
  function computeSome(budget) {
    const id = split(scene)[0];
    if (queued !== id) { // what this scene needs, opening bars first
      queued = id;
      const need = compile(id).need, soon = ['boss', 'victory', 'quiet'].flatMap(opening); // these may be wanted at any moment
      const keep = new Set([...need, ...soon, ...lastNeed].map(n => n.key));
      for (const key of bank.keys()) if (!keep.has(key) && !VOICES[key]) bank.delete(key); // instruments from two scenes ago
      lastNeed = need;
      todo = [...opening(id), ...COMMON.map(part), ...need, ...Object.keys(PARTS).map(part), ...soon];
    }
    const t0 = performance.now();
    while (todo.length && performance.now() - t0 < budget) { const n = todo.shift(); if (!bank.has(n.key)) sample(n.voice, n.midi); }
  }
  const openingReady = id => opening(id).every(n => bank.has(n.key));
  function tick() {
    if (document.hidden) return;
    if (want || (rig && !muted)) computeSome(playing || !rig ? 3 : 8); // hurry only while there is nothing to hear yet
    if (!rig || rig.ctx.state !== 'running') return;
    const ctx = rig.ctx, now = ctx.currentTime;
    if (now === clockSeen) { if (++clockStuck > 50) { clockStuck = -500; const p = ctx.suspend(); if (p && p.then) p.then(() => ctx.resume()).catch(() => {}); } } else { clockSeen = now; clockStuck = 0; } // some phones stop the clock after a call
    const [id, rage] = want ? split(want) : [null, false];
    if (playing && playing.id !== id) {
      if (!id) held = { id: playing.id, step: playing.step }; // paused: remember the place
      if (!id || openingReady(id)) { endTune(rig, playing, !id || id === 'boss' ? 0.35 : id === 'victory' ? 0.2 : 0.9); playing = null; }
    }
    if (!playing && id && openingReady(id)) {
      const back = held && held.id === id, bar = compile(id).bar;
      playing = startTune(rig, id, now + 0.06, { rage, step: back ? Math.floor(held.step / bar) * bar : 0, fade: back ? 0.5 : id === 'boss' || id === 'victory' ? 0.02 : 0.35 });
      held = null;
    }
    if (!playing) return;
    if (rage && !playing.rage) sound(rig, channel(rig, playing, 'crs'), 'crash', 0, Math.max(now, playing.time), 1, 1.2);
    if (playing.id === id) playing.rage = rage;
    if (playing.time < now) playing.time = now + 0.05; // after a stall, carry on from here instead of cramming in what was missed
    pump(rig, playing, now + AHEAD);
  }

  // --- Effects ---------------------------------------------------------------
  const live = [], lastPlayed = {}, worn = {};
  function effect(type) {
    const def = FX.hasOwnProperty(type) && FX[type];
    if (!def || !rig || rig.ctx.state !== 'running') return;
    const ctx = rig.ctx, now = ctx.currentTime, [vol, rank, gapMs, dip, echo, play] = def;
    if (now - (lastPlayed[type] === undefined ? -9 : lastPlayed[type]) < gapMs / 1000) return;
    for (let i = live.length - 1; i >= 0; i--) if (live[i].until < now) live.splice(i, 1);
    if (live.length >= 12) { // a crowd: the least important, oldest one makes room
      let k = 0; live.forEach((s, i) => { if (s.rank < live[k].rank) k = i; });
      if (live[k].rank > rank) return;
      const g = live.splice(k, 1)[0].out.gain; g.cancelScheduledValues(now); g.setTargetAtTime(0, now, 0.012);
    }
    lastPlayed[type] = now;
    let ease = 1;
    if (WEARY[type]) { const [rest, floor] = WEARY[type], w = worn[type] || (worn[type] = { n: 0, at: now }); w.n *= Math.exp((w.at - now) / rest); w.at = now; ease = Math.max(floor, Math.pow(0.72, w.n)); w.n++; }
    const out = rig.gain(vol * ease, rig.fx), tune = TUNES[split(scene)[0]];
    if (echo) out.connect(rig.gain(echo, rig.wetFx));
    let until = now;
    const p = {
      now, scene, key: 55 + ((tune.key - 55) % 12), scale: SCALE[tune.scale],
      vary: amount => 1 + (rnd() * 2 - 1) * amount,
      part(name, pitch = 1, gain = 1, at = 0) { sound(rig, out, 'x' + name, 0, now + at, 9, gain, { pitch }); until = Math.max(until, now + at + PARTS[name][0] / pitch); },
      note(voice, step, gain = 1, at = 0, len = 0.3) { // five safe notes per octave; steps may be negative
        const five = p.scale === SCALE.major || p.scale === SCALE.mixo ? [0, 1, 2, 4, 5] : [0, 2, 3, 4, 6];
        sound(rig, out, voice, p.key + p.scale[five[((step % 5) + 5) % 5]] + 12 * Math.floor(step / 5), now + at, len, gain); until = Math.max(until, now + at + Math.min(1, VOICES[voice].sec || len));
      },
    };
    play(p);
    live.push({ out, rank, until });
    if (dip && playing) { const d = rig.duck.gain; d.cancelScheduledValues(now); glide(d, 1 - dip, now, 0.06); glide(d, 1, Math.min(until, now + 0.7), 0.6); }
  }

  // Leaving the page: fade, then stop the clock, so that everything is still in its place on return
  function hush(hidden) {
    if (!rig) return;
    const ctx = rig.ctx, g = rig.master.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t);
    if (hidden) { glide(g, 0, t, 0.25); setTimeout(() => { if (document.hidden && ctx.state === 'running') ctx.suspend().catch(() => {}); }, 400); }
    else { wake(ctx); glide(g, 1, t, 0.6); }
  }
  const wake = ctx => { const p = ctx.state !== 'running' && ctx.state !== 'closed' && ctx.resume(); if (p && p.catch) p.catch(() => {}); };
  document.addEventListener('visibilitychange', () => hush(document.hidden));
  window.addEventListener('pageshow', () => { if (!document.hidden) hush(false); });
  return { wish, effect, wake, out: () => rig && rig.ctx.state === 'running' ? rig.fx : null, open(ctx) { rig = makeRig(ctx); ctx.onstatechange = () => { if (!document.hidden) wake(ctx); }; }, close() { rig = playing = null; }, lab: { TUNES, VOICES, PARTS, FX, SCALE, compile, makeRig, startTune, pump, sound, sample, bank, get state() { return { rig, want, playing, held, live, todo }; }, useRig(r, s) { rig = r; if (s) scene = s; } } };
})();

// ============================================================
// WHAT THE GAME CALLS
// ============================================================
let audioCtx = null;
function initAudio() { // browsers allow sound only after a key press or tap, so every one of them calls this
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (audioCtx && audioCtx.state === 'closed') { audioCtx = null; Sound.close(); }
    if (!audioCtx && AC) { audioCtx = new AC(); Sound.open(audioCtx); }
    if (audioCtx) Sound.wake(audioCtx);
  } catch (err) {
    audioCtx = null; // no sound available: the game still plays
  }
}
function playSound(type) {
  if (!audioCtx || muted) return;
  try { Sound.effect(type); } catch (err) { /* a lost sound must never stop the game */ }
}
// For the few places that build a sound of their own: connect it here, never to audioCtx.destination, so that it passes through
// the same limiter as everything else. Null means stay silent (no sound available, not awake yet, or effects switched off).
function soundOut() { return audioCtx && !muted ? Sound.out() : null; }
// Called every frame with the scene's tune: a city id, or title, boss, bossRage, buggy, victory, ending, quiet, scrapbook
function setMusic(track) {
  Sound.wish(track, !paused && !muted && soundMode !== 'effects');
}

// M or the sound button: sound on and off. N or the pause screen: music on and off. The choice is remembered.
const SOUND_LABEL = { all: ['SND', 'Sound on'], silent: ['OFF', 'Sound off'], effects: ['SFX', 'Effects only'] };
let soundMode = 'all';
function setSoundMode(mode) {
  soundMode = SOUND_LABEL[mode] ? mode : 'all';
  muted = soundMode === 'silent';
  const btn = document.getElementById('muteBtn');
  btn.textContent = SOUND_LABEL[soundMode][0];
  btn.setAttribute('aria-label', SOUND_LABEL[soundMode][1] + ', tap to change');
}
let soundBefore = 'all'; // what unmuting returns to
function toggleMute() {
  if (!muted) soundBefore = soundMode === 'effects' ? 'effects' : 'all';
  setSoundMode(muted ? soundBefore : 'silent');
  store.set('sound', soundMode); store.set('soundBefore', soundBefore);
  say(SOUND_LABEL[soundMode][1]); menuVersion++;
}
function musicOn() { return !muted && soundMode !== 'effects'; }
function toggleMusic() {
  setSoundMode(musicOn() ? 'effects' : 'all');
  store.set('sound', soundMode);
  say(musicOn() ? 'Music on' : 'Music off'); menuVersion++;
}
setSoundMode(store.get('sound')); if (store.get('soundBefore') === 'effects') soundBefore = 'effects';
