/* Tambouille · moteur de synthèse procédurale.
   Chaque son est une "recette" {gen, p} rendue en Float32Array mono 44,1 kHz.
   Aucun échantillon externe : tout est calculé. */
(function () {
  const SR = 44100, TAU = Math.PI * 2;
  const LP = 0, BP = 1, HP = 2;
  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
  const NN = ['Do', 'Do#', 'Ré', 'Ré#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
  const noteName = n => NN[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 1);

  function rng(seed) {
    let a = (Math.imul(seed | 0, 2654435761) >>> 0) || 1;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  // Filtre à variable d'état (TPT), fréquence modifiable à chaque échantillon
  function svf() {
    let s1 = 0, s2 = 0;
    return (x, f, q, m) => {
      const g = Math.tan(Math.PI * Math.min(Math.max(f, 20), SR * 0.45) / SR), k = 1 / q;
      const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
      const v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
      s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
      return m === LP ? v2 : m === BP ? v1 : x - k * v1 - v2;
    };
  }
  function blep(t, dt) { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; }
  // Oscillateur : 0 sinus, 1 scie, 2 carré, 3 triangle
  function Osc(p0) {
    let p = p0 || 0;
    return (f, w) => {
      const dt = Math.min(Math.abs(f) / SR, 0.49); let y;
      if (w === 0) y = Math.sin(TAU * p);
      else if (w === 1) y = 2 * p - 1 - blep(p, dt);
      else if (w === 2) y = (p < 0.5 ? 1 : -1) + blep(p, dt) - blep((p + 0.5) % 1, dt);
      else y = 4 * Math.abs(p - 0.5) - 1;
      p += dt; if (p >= 1) p -= 1;
      return y;
    };
  }
  const sat = (x, d) => d <= 0.001 ? x : Math.tanh(x * (1 + d * 6)) / Math.tanh(1 + d * 6);
  const arr = s => new Float32Array(Math.max(64, Math.ceil(s * SR)));
  const N = r => r() * 2 - 1;

  // Somme de partiels sinusoïdaux amortis (oscillateur récursif, très rapide)
  function partials(o, t0, parts, decay, amp) {
    const s0 = Math.max(0, Math.floor(t0 * SR));
    for (const [f, a, dm] of parts) {
      const w = TAU * f / SR; if (w >= Math.PI * 0.95 || a === 0) continue;
      const c = 2 * Math.cos(w); let y1 = -Math.sin(w), y2 = -Math.sin(2 * w), e = amp * a;
      const de = Math.exp(-1 / (decay * (dm || 1) * SR));
      for (let i = s0; i < o.length && e > 1e-5; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; o[i] += y * e; e *= de; }
    }
  }
  // Rafale de bruit filtrée et amortie
  function burst(o, r, t0, decay, f, q, amp, mode) {
    const s0 = Math.max(0, Math.floor(t0 * SR)), n = Math.ceil(decay * 6 * SR), fl = svf();
    const de = Math.exp(-1 / (decay * SR)); let e = amp;
    for (let i = s0; i < Math.min(o.length, s0 + n); i++) { o[i] += fl(N(r), f, q, mode === undefined ? BP : mode) * e; e *= de; }
  }
  function fades(o, fi, fo) {
    const a = Math.floor(fi * SR), b = Math.floor(fo * SR), L = o.length;
    for (let i = 0; i < a && i < L; i++) o[i] *= i / a;
    for (let i = 0; i < b && i < L; i++) o[L - 1 - i] *= i / b;
  }
  function finish(o, fadeIn) {
    let pk = 0; for (let i = 0; i < o.length; i++) { const a = Math.abs(o[i]); if (a > pk) pk = a; }
    if (!(pk > 0)) return o;
    let end = o.length; const th = pk * 0.0008;
    while (end > SR * 0.04 && Math.abs(o[end - 1]) < th) end--;
    const out = end + 256 < o.length ? o.slice(0, end + 256) : o;
    const g = 0.9 / pk, fi = Math.floor((fadeIn === undefined ? 0.0015 : fadeIn) * SR), fo = Math.min(Math.floor(0.01 * SR), out.length >> 2);
    for (let i = 0; i < out.length; i++) { let v = out[i] * g; if (i < fi) v *= i / fi; const rr = out.length - 1 - i; if (rr < fo) v *= rr / fo; out[i] = v; }
    return out;
  }
  function reader(src) {
    return x => { x *= SR; const i = Math.floor(x); if (i < 0 || i >= src.length - 1) return 0; const f = x - i; return src[i] * (1 - f) + src[i + 1] * f; };
  }
  // Source "voix" pour les scratchs
  function voiceSrc(r, tone) {
    const o = arr(1.2), os = Osc(), f1 = svf(), f2 = svf(), f3 = svf();
    for (let i = 0; i < o.length; i++) {
      const t = i / SR, f = tone * (1 + 0.04 * Math.sin(TAU * 5 * t)) * (1 + 0.15 * Math.exp(-t / 0.05));
      const x = os(f, 1) + N(r) * 0.3;
      o[i] = (f1(x, 750, 6, BP) + 0.8 * f2(x, 1150, 7, BP) + 0.4 * f3(x, 2600, 8, BP)) * Math.min(1, t / 0.01) * (0.6 + 0.4 * Math.exp(-t / 0.3));
    }
    return o;
  }
  // Source "morceau" pour rewind / arrêt vinyle
  function musicSrc(r) {
    const o = arr(2.4), oscs = [Osc(), Osc(.3), Osc(.6), Osc(.1)], lp = svf(), notes = [48, 55, 60, 63].map(mtof);
    for (let i = 0; i < o.length; i++) {
      const t = i / SR, b = t % 0.6;
      let y = 0; for (let k = 0; k < 4; k++) y += oscs[k](notes[k], 1);
      y = lp(y, 1600, 1, LP) * 0.25;
      y += Math.sin(TAU * 55 * b * (1 + 2 * Math.exp(-b / 0.03))) * Math.exp(-b / 0.12) * 0.9;
      const h = t % 0.3; y += N(r) * Math.exp(-h / 0.02) * 0.15;
      o[i] = y;
    }
    return o;
  }

  const CH = [[0], [0, 4, 7], [0, 3, 7], [0, 4, 7, 10], [0, 3, 7, 10], [0, 4, 7, 11], [0, 7, 12], [0, 3, 7, 10, 14], [0, 5, 7]];
  const CHL = ['Note seule', 'Majeur', 'Mineur', '7', 'm7', 'Maj7', 'Quinte', 'm9', 'Sus4'];
  const P = (k, l, min, max, d, u, st) => ({ k, l, min, max, d, u: u || '', st: st || (u === 'note' || max - min >= 20 ? 1 : +(((max - min) / 100).toPrecision(2))) });
  const C = (k, l, o, d) => ({ k, l, o, d: d || 0 });

  const GEN = {};
  GEN.kick = { l: 'Grosse caisse', cat: 'Batterie', ps: [P('freq', 'Hauteur', 30, 120, 52, 'Hz'), P('punch', 'Attaque', 1, 8, 4), P('pdecay', 'Chute du ton', .01, .2, .045, 's'), P('decay', 'Durée', .1, 2, .5, 's'), P('click', 'Clic', 0, 1, .3), P('drive', 'Saturation', 0, 1, .2)],
    r(p, r) { const o = arr(p.decay * 1.25 + .03), hp = svf(); let ph = 0;
      for (let i = 0; i < o.length; i++) { const t = i / SR; ph += p.freq * (1 + (p.punch - 1) * Math.exp(-t / p.pdecay)) / SR;
        let y = Math.sin(TAU * ph) * Math.exp(-4.6 * t / p.decay); y += p.click * hp(N(r), 2500, .7, HP) * Math.exp(-t * 400) * .8; o[i] = sat(y, p.drive); }
      return finish(o, .0003); } };
  GEN.snare = { l: 'Caisse claire', cat: 'Batterie', ps: [P('tone', 'Hauteur', 120, 350, 190, 'Hz'), P('body', 'Corps', 0, 1, .5), P('decay', 'Durée', .05, .6, .2, 's'), P('snap', 'Timbre', 1000, 9000, 3500, 'Hz'), P('noise', 'Timbre (bruit)', 0, 1, .7)],
    r(p, r) { const o = arr(p.decay * 1.3 + .04), f1 = svf(), f2 = svf(); let a = 0, b = 0;
      for (let i = 0; i < o.length; i++) { const t = i / SR, fd = 1 + .35 * Math.exp(-t / .012); a += p.tone * fd / SR; b += p.tone * 1.62 * fd / SR;
        const tone = (Math.sin(TAU * a) + .45 * Math.sin(TAU * b)) * Math.exp(-t / .055) * p.body;
        let n = f1(N(r), p.snap * .35, .6, HP); n = .6 * n + .5 * f2(n, p.snap, .9, BP);
        o[i] = sat(tone + n * Math.exp(-4.6 * t / p.decay) * p.noise * 1.3, .25); }
      return finish(o, .0003); } };
  GEN.clap = { l: 'Clap', cat: 'Batterie', ps: [P('decay', 'Durée', .05, .6, .18, 's'), P('tone', 'Timbre', 600, 3000, 1200, 'Hz'), P('spread', 'Écart des mains', .004, .03, .011, 's')],
    r(p, r) { const o = arr(p.decay + .1), bp = svf(), hp = svf(), sp = p.spread;
      for (let i = 0; i < o.length; i++) { const t = i / SR; let e = 0;
        for (let k = 0; k < 3; k++) { const d = t - k * sp; if (d >= 0) e = Math.max(e, Math.exp(-d / .0055) * (k === 2 ? 1 : .85)); }
        const d2 = t - 2 * sp; if (d2 > 0) e = Math.max(e, .55 * Math.exp(-4.6 * d2 / p.decay));
        o[i] = hp(bp(N(r), p.tone, 1.6, BP), 500, .7, HP) * e; }
      return finish(o, .0002); } };
  GEN.hat = { l: 'Charleston / cymbale', cat: 'Batterie', ps: [P('decay', 'Durée', .02, 3, .06, 's'), P('tone', 'Timbre', 3000, 12000, 7000, 'Hz'), P('metal', 'Métal', 0, 1, .6)],
    r(p, r) { const fr = [205.3, 304.4, 369.6, 522.7, 540, 800].map(f => f * p.tone / 7000 * 1.6), ph = new Float64Array(6);
      const o = arr(p.decay * 1.15 + .02), h1 = svf(), h2 = svf(), b1 = svf();
      for (let i = 0; i < o.length; i++) { const t = i / SR; let m = 0;
        for (let k = 0; k < 6; k++) { ph[k] += fr[k] / SR; if (ph[k] >= 1) ph[k] -= 1; m += ph[k] < .5 ? 1 : -1; }
        const x = p.metal * m / 6 * 1.5 + (1 - p.metal) * N(r);
        let y = h2(h1(x, p.tone, .9, HP), p.tone * .8, .7, HP); y += .4 * b1(x, p.tone * 1.35, 2, BP);
        o[i] = y * Math.min(1, t / .0006) * Math.exp(-4.6 * t / p.decay); }
      return finish(o, .0002); } };
  GEN.tom = { l: 'Tom', cat: 'Batterie', ps: [P('freq', 'Hauteur', 50, 400, 140, 'Hz'), P('decay', 'Durée', .1, 1.2, .4, 's'), P('pdrop', 'Chute du ton', 0, 1, .4), P('noise', 'Peau (bruit)', 0, 1, .15)],
    r(p, r) { const o = arr(p.decay * 1.2 + .03), lp = svf(); let ph = 0;
      for (let i = 0; i < o.length; i++) { const t = i / SR; ph += p.freq * (1 + p.pdrop * Math.exp(-t / .045)) / SR;
        let y = Math.sin(TAU * ph) * Math.exp(-4.6 * t / p.decay) + .35 * Math.sin(TAU * ph * 1.5) * Math.exp(-t / .04);
        y += p.noise * lp(N(r), p.freq * 6, .7, LP) * Math.exp(-t / .03); o[i] = sat(y, .15); }
      return finish(o, .0003); } };
  const PERC = ['Rimshot', 'Cloche', 'Bloc bois', 'Conga', 'Shaker', 'Claves', 'Triangle', 'Djembé grave', 'Djembé claqué', 'Güiro', 'Tabla', 'Timbale', 'Agogo'];
  GEN.perc = { l: 'Percussion', cat: 'Batterie', ps: [C('kind', 'Type', PERC, 0), P('pitch', 'Hauteur', -12, 12, 0, 'demi-tons', 1), P('decay', 'Longueur', .3, 3, 1, '×')],
    r(p, r) { const k = p.kind, pm = Math.pow(2, p.pitch / 12), dm = p.decay, b1 = svf(), b2 = svf();
      const len = [.12, .6, .2, .5, .2, .25, 1.6, .7, .3, .35, .8, .6, .5][k] * dm + .03, o = arr(len); let a = 0, b = 0, c = 0;
      for (let i = 0; i < o.length; i++) { const t = i / SR; let y = 0;
        if (k === 0) y = .6 * Math.sin(TAU * 1700 * pm * t) * Math.exp(-t / (.006 * dm)) + b1(N(r), 2200 * pm, 4, BP) * Math.exp(-t / (.012 * dm)) * 1.2 + .5 * Math.sin(TAU * 480 * pm * t) * Math.exp(-t / (.015 * dm));
        else if (k === 1) { a = (a + 540 * pm / SR) % 1; b = (b + 800 * pm / SR) % 1; y = b1((a < .5 ? 1 : -1) + (b < .5 ? 1 : -1), 850 * pm, 1.8, BP) * (.6 * Math.exp(-t / (.02 * dm)) + .4 * Math.exp(-t / (.18 * dm))); }
        else if (k === 2) y = (Math.sin(TAU * 900 * pm * t) + .35 * Math.sin(TAU * 2430 * pm * t)) * Math.exp(-t / (.03 * dm)) + N(r) * Math.exp(-t / .001) * .3;
        else if (k === 3) { c += 330 * pm * (1 + .15 * Math.exp(-t / .01)) / SR; y = Math.sin(TAU * c) * Math.exp(-t / (.12 * dm)) + b1(N(r), 1800 * pm, 1.5, BP) * Math.exp(-t / .006) * .6; }
        else if (k === 4) { const at = .03 * dm; y = b1(N(r), 6500 * pm, .9, HP) * (t < at ? t / at : Math.exp(-(t - at) / (.04 * dm))); }
        else if (k === 5) y = Math.sin(TAU * 2500 * pm * t) * Math.exp(-t / (.05 * dm));
        else if (k === 7) { c += 82 * pm * (1 + .5 * Math.exp(-t / .02)) / SR; y = Math.sin(TAU * c) * Math.exp(-t / (.16 * dm)) + b1(N(r), 500 * pm, 1.2, BP) * Math.exp(-t / .012) * .6; }
        else if (k === 8) { c += 390 * pm / SR; y = (Math.sin(TAU * c) + .5 * Math.sin(TAU * c * 1.59) + .35 * Math.sin(TAU * c * 2.14)) * Math.exp(-t / (.035 * dm)) * .6 + b1(N(r), 3200 * pm, 1.2, BP) * Math.exp(-t / (.02 * dm)); }
        else if (k === 9) { const L = .3 * dm, g = (t * 55 / dm) % 1; y = t < L ? b1(N(r), (3200 + 2500 * t / L) * pm, 2.5, BP) * Math.exp(-g * 5) * (.4 + .6 * t / L) : 0; }
        else if (k === 10) { c += 185 * pm * (1 - .22 * Math.exp(-t / .07)) / SR; y = (Math.sin(TAU * c) + .4 * Math.sin(TAU * c * 2.01) * Math.exp(-t / .08) + .25 * Math.sin(TAU * c * 3.02) * Math.exp(-t / .05)) * Math.exp(-t / (.2 * dm)) + b1(N(r), 2500, 1.5, BP) * Math.exp(-t / .004) * .5; }
        else if (k === 11) { c += 310 * pm * (1 + .08 * Math.exp(-t / .02)) / SR; y = (Math.sin(TAU * c) + .55 * Math.sin(TAU * c * 1.593) + .4 * Math.sin(TAU * c * 2.295) + .25 * Math.sin(TAU * c * 3.6)) * Math.exp(-t / (.11 * dm)) + b1(N(r), 4500, 1, BP) * Math.exp(-t / .015) * .7; }
        else if (k === 12) { const f = 880 * pm; y = (Math.sin(TAU * f * t) + .6 * Math.sin(TAU * f * 2.74 * t) * Math.exp(-t / .05) + .3 * Math.sin(TAU * f * 5.2 * t) * Math.exp(-t / .02)) * Math.exp(-t / (.12 * dm)); }
        else { const f = 1800 * pm; y = (Math.sin(TAU * f * t) + .5 * Math.sin(TAU * f * 3.01 * t) + .35 * Math.sin(TAU * f * 5.03 * t) + .2 * Math.sin(TAU * f * 7.1 * t)) * Math.exp(-t / (.6 * dm)) * Math.min(1, t / .001); }
        o[i] = y; }
      return finish(o, .0002); } };

  const BW = ['Sinus', 'Scie', 'Carré', '808', 'Pincée'];
  GEN.bass = { l: 'Basse', cat: 'Basse', ps: [C('wave', 'Forme', BW, 1), P('note', 'Note', 24, 60, 36, 'note'), P('cutoff', 'Filtre', 80, 6000, 900, 'Hz'), P('reso', 'Résonance', .5, 8, 1.5), P('env', 'Ouverture', 0, 1, .4), P('decay', 'Durée', .1, 3, .6, 's'), P('drive', 'Saturation', 0, 1, .2), P('glide', 'Glissé', -12, 12, 0, 'demi-tons', 1), P('gtime', 'Temps du glissé', .02, .5, .07, 's')],
    r(p, r) { const w = p.wave, o = arr(p.decay * 1.15 + .03), lp = svf(), os = Osc(), sub = Osc();
      for (let i = 0; i < o.length; i++) { const t = i / SR; let f = mtof(p.note + p.glide * Math.exp(-t / p.gtime)); if (w === 3) f *= 1 + 1.2 * Math.exp(-t / .018);
        let y = w === 0 || w === 3 ? os(f, 0) : os(f, w === 4 ? 1 : w);
        if (w === 1 || w === 2 || w === 4) { y = .75 * y + .5 * sub(f, 0); const fe = w === 4 ? Math.exp(-t / .035) : Math.exp(-t / .18); y = lp(y, Math.min(p.cutoff * (1 + p.env * 10 * fe), 16000), p.reso, LP); }
        const a = Math.min(1, t / .003) * (w === 3 ? Math.exp(-4.6 * t / p.decay) : Math.exp(-2.3 * t / p.decay));
        o[i] = sat(y * a, Math.min(1, p.drive + (w === 3 ? .35 : 0))); }
      return finish(o, .001); } };
  GEN.piano = { l: 'Piano', cat: 'Piano', ps: [P('note', 'Note', 36, 96, 60, 'note'), C('chord', 'Accord', CHL, 0), P('bright', 'Brillance', 0, 1, .5), P('decay', 'Durée', .4, 6, 2.5, 's'), P('hammer', 'Marteau', 0, 1, .3)],
    r(p, r) { const o = arr(Math.min(p.decay * 1.5, 8) + .05), notes = CH[p.chord].map(x => x + p.note), lp = svf(), nv = Math.sqrt(notes.length);
      for (const m of notes) { const f0 = mtof(m), kd = p.decay * Math.max(.25, 1.4 - (m - 40) / 60), B = .0002 + .0001 * Math.max(0, (m - 60) / 12);
        for (let k = 1; k <= 16; k++) { const fk = k * f0 * Math.sqrt(1 + B * k * k); if (fk > SR * .42) break;
          const amp = Math.pow(k, -(2.4 - 1.6 * p.bright)) / nv, dec = kd / (1 + (k - 1) * .45 * (1.2 - p.bright * .4)) / 3;
          partials(o, 0, [[fk * (1 - .0004), .5, 1], [fk * (1 + .0004), .5, 1]], dec, amp); } }
      for (let i = 0; i < SR * .06; i++) { const t = i / SR; o[i] += p.hammer * .3 * lp(N(r), 1200 + 3000 * p.bright, .7, LP) * Math.exp(-t / .006); }
      return finish(o, .0015); } };
  const GCH = [[0], [0, 7, 12, 16, 19, 24], [0, 7, 12, 15, 19, 24], [0, 7, 12], [0, 7, 10, 16, 19], [0, 7, 10, 15, 19]];
  GEN.guitar = { l: 'Guitare', cat: 'Guitare', ps: [P('note', 'Note', 40, 81, 52, 'note'), C('chord', 'Accord', ['Note seule', 'Majeur', 'Mineur', 'Quinte', '7', 'm7'], 0), P('bright', 'Brillance', 0, 1, .6), P('decay', 'Durée', .3, 6, 2.2, 's'), P('mute', 'Étouffé', 0, 1, 0), P('strum', 'Grattage', 0, .08, .025, 's'), P('drive', 'Électrique', 0, 1, 0)],
    r(p, r) { const notes = GCH[p.chord].map(x => x + p.note), nv = Math.sqrt(notes.length);
      const o = arr(Math.min(p.decay * (1 - .8 * p.mute) * 1.3, 7) + .15 + p.strum * notes.length);
      notes.forEach((m, j) => { const f = mtof(m), L = SR / f, s = .5 - .35 * p.bright * (1 - p.mute);
        let n = Math.floor(L - s), d = L - n - s; if (d < .15) { n--; d += 1; } const ap = (1 - d) / (1 + d);
        const buf = new Float32Array(n); let lv = 0, mean = 0; const cut = .15 + .8 * p.bright;
        for (let k = 0; k < n; k++) { lv += cut * (N(r) - lv); buf[k] = lv; mean += lv; } mean /= n; for (let k = 0; k < n; k++) buf[k] -= mean;
        const dec = p.decay * (1 - .9 * p.mute), g = Math.pow(10, -3 / (dec * f)), off = Math.floor(j * p.strum * SR), amp = (1 - j * .06) / nv;
        let idx = 0, prev = 0, ax = 0, ay = 0;
        for (let i = off; i < o.length; i++) { const x = buf[idx]; const fl = g * ((1 - s) * x + s * prev); prev = x;
          const y = ap * fl + ax - ap * ay; ax = fl; ay = y; buf[idx] = y; idx = idx + 1 === n ? 0 : idx + 1; o[i] += x * amp; } });
      const b1 = svf(), b2 = svf(), lp = svf(), lp2 = svf();
      for (let i = 0; i < o.length; i++) { let y = o[i] + .3 * b1(o[i], 98, 2.5, BP) + .2 * b2(o[i], 204, 3, BP);
        if (p.mute > .05) y = lp(y, 5000 - 4000 * p.mute, .7, LP);
        if (p.drive > .02) y = lp2(sat(y * 2, p.drive), 4200, .8, LP);
        o[i] = y; }
      return finish(o, .0008); } };
  const SW = ['Scie', 'Carré', 'Triangle', 'Sinus'], SWM = [1, 2, 3, 0];
  GEN.synth = { l: 'Synthé', cat: 'Synthé', ps: [C('wave', 'Forme', SW, 0), P('note', 'Note', 24, 96, 60, 'note'), C('chord', 'Accord', CHL, 0), P('attack', 'Attaque', 0, 2, .01, 's'), P('length', 'Tenue', .05, 4, .4, 's'), P('release', 'Relâche', .02, 3, .3, 's'), P('cutoff', 'Filtre', 100, 12000, 2500, 'Hz'), P('reso', 'Résonance', .5, 8, 1), P('detune', 'Désaccord', 0, 40, 12, 'cents')],
    r(p, r) { const w = SWM[p.wave], L = p.attack + p.length + p.release, o = arr(L + .02), lp = svf(), notes = CH[p.chord].map(x => x + p.note);
      const vs = []; notes.forEach(m => { const f = mtof(m); (w === 0 ? [0] : [-1, 0, 1]).forEach(d => vs.push([f * Math.pow(2, d * p.detune / 1200), Osc(r())])); });
      for (let i = 0; i < o.length; i++) { const t = i / SR; let y = 0; for (const v of vs) y += v[1](v[0], w);
        const e = t < p.attack ? t / Math.max(p.attack, .001) : t < p.attack + p.length ? 1 : Math.max(0, 1 - (t - p.attack - p.length) / p.release);
        o[i] = lp(y, p.cutoff * (1 + .6 * Math.exp(-t / .15)), p.reso, LP) * e * e; }
      return finish(o, .002); } };

  GEN.riser = { l: 'Montée / descente', cat: 'DJ', ps: [C('dir', 'Sens', ['Monte', 'Descend'], 0), P('length', 'Durée', .3, 8, 3, 's'), P('start', 'Départ', 100, 2000, 300, 'Hz'), P('end', 'Arrivée', 1000, 14000, 8000, 'Hz'), P('tone', 'Souffle → synthé', 0, 1, .4)],
    r(p, r) { const L = p.length, o = arr(L), bp = svf(), lp = svf(), os = Osc(), os2 = Osc(.5);
      for (let i = 0; i < o.length; i++) { const t = i / SR, x = t / L, u = p.dir ? 1 - x : x, f = p.start * Math.pow(p.end / p.start, u);
        const n = bp(N(r), f, 2.5, BP) * 1.4, s = lp(os(f * .25, 1) + os2(f * .2525, 1), f * 1.5, 1, LP) * .5;
        o[i] = (n * (1 - p.tone) + s * p.tone) * (p.dir ? Math.pow(1 - x, 1.5) * Math.min(1, t / .01) : x * x); }
      return finish(o, .002); } };
  GEN.impact = { l: 'Impact', cat: 'DJ', ps: [P('length', 'Durée', .4, 5, 2, 's'), P('freq', 'Hauteur', 25, 120, 45, 'Hz'), P('noise', 'Souffle', 0, 1, .5)],
    r(p, r) { const o = arr(p.length), lp = svf(); let ph = 0;
      for (let i = 0; i < o.length; i++) { const t = i / SR; ph += p.freq * (1 + 3 * Math.exp(-t / .08)) / SR;
        const n = lp(N(r), 200 + 6000 * Math.exp(-t / .15), .7, LP) * Math.exp(-4 * t / p.length) * p.noise;
        o[i] = sat(Math.sin(TAU * ph) * Math.exp(-3 * t / p.length) + n * .8, .4); }
      return finish(o, .0005); } };
  GEN.scratch = { l: 'Scratch', cat: 'DJ', ps: [C('pat', 'Geste', ['Bébé', 'Chirp', 'Transfo', 'Tear', 'Rapide'], 0), P('tone', 'Voix', 100, 500, 200, 'Hz'), P('speed', 'Vitesse', .5, 3, 1, '×'), P('length', 'Durée', .2, 2, .7, 's')],
    r(p, r) { const rd = reader(voiceSrc(r, p.tone)), o = arr(p.length), lp = svf(), rate = 2 * p.speed; let px = .05, gs = 1;
      for (let i = 0; i < o.length; i++) { const t = i / SR, ph = t * rate, cy = ph % 1; let x = .05 + .22 * (1 - Math.cos(TAU * ph)) / 2, g = 1;
        if (p.pat === 1) g = cy < .5 ? 1 : Math.max(0, 1 - (cy - .5) * 12);
        else if (p.pat === 2) g = Math.floor(t * p.speed * 16) % 2 ? 0 : 1;
        else if (p.pat === 3) x += .02 * Math.sin(TAU * ph * 4);
        else if (p.pat === 4) x = .05 + .12 * (1 - Math.cos(TAU * ph * 2)) / 2;
        gs += (g - gs) * .02; const v = Math.abs(x - px) * SR; px = x;
        o[i] = lp(rd(x), 300 + 8000 * Math.min(1, v), .8, LP) * Math.min(1, v * 1.5) * gs; }
      fades(o, .005, .02); return finish(o, .002); } };
  GEN.horn = { l: 'Corne de foire', cat: 'DJ', ps: [P('note', 'Note', 50, 80, 62, 'note'), P('blasts', 'Coups', 1, 6, 3, '', 1), P('length', 'Longueur', .08, .6, .16, 's')],
    r(p, r) { const per = p.length * 1.35, last = p.length * 2.2, nb = Math.round(p.blasts), o = arr((nb - 1) * per + last + .05);
      const os = [Osc(), Osc(.2), Osc(.4), Osc(.7)], f1 = svf(), f2 = svf();
      for (let i = 0; i < o.length; i++) { const t = i / SR, k = Math.min(nb - 1, Math.floor(t / per)), st = t - k * per, dur = k === nb - 1 ? last : p.length;
        const a = st > dur ? 0 : Math.min(1, st / .012) * Math.min(1, Math.max(0, (dur - st) / .03)), b = mtof(p.note) * (1 - .05 * Math.exp(-st / .03));
        let y = os[0](b, 1) + os[1](b * 1.006, 1) + os[2](b * .994, 1) + .6 * os[3](b * 2.003, 1);
        y = f1(y, 1600, 1.2, BP) * 1.5 + f2(y, 4000, .7, LP) * .5; o[i] = sat(y * a * .5, .6); }
      return finish(o); } };
  GEN.siren = { l: 'Sirène', cat: 'DJ', ps: [C('kind', 'Type', ['Vague', 'Deux tons', 'Alarme'], 0), P('freq', 'Hauteur', 300, 1500, 700, 'Hz'), P('rate', 'Vitesse', .3, 8, 1.5, 'Hz'), P('length', 'Durée', .5, 6, 2.5, 's')],
    r(p, r) { const o = arr(p.length), os = Osc(), os2 = Osc(), lp = svf();
      for (let i = 0; i < o.length; i++) { const t = i / SR; let f;
        if (p.kind === 0) f = p.freq * (1 + .35 * Math.sin(TAU * p.rate * t - Math.PI / 2)); else if (p.kind === 1) f = p.freq * (Math.floor(t * p.rate) % 2 ? 1.33 : 1); else f = p.freq * (1 + (t * p.rate * 2 % 1) * .6);
        o[i] = lp(os(f, 2) * .6 + os2(f, 0) * .4, 3500, .7, LP); }
      fades(o, .05, .1); return finish(o); } };
  GEN.laser = { l: 'Laser', cat: 'DJ', ps: [P('start', 'Départ', 800, 8000, 3000, 'Hz'), P('end', 'Arrivée', 40, 800, 150, 'Hz'), P('length', 'Durée', .05, 1.5, .3, 's'), P('fm', 'Grésillement', 0, 1, .3)],
    r(p, r) { const L = p.length, o = arr(L), os = Osc(); let mp = 0;
      for (let i = 0; i < o.length; i++) { const t = i / SR, f = p.start * Math.pow(p.end / p.start, t / L); mp += f * 2.01 / SR;
        o[i] = os(f * (1 + p.fm * Math.sin(TAU * mp)), 2) * Math.exp(-2 * t / L); }
      return finish(o, .001); } };
  GEN.rewind = { l: 'Rembobinage', cat: 'DJ', ps: [P('length', 'Durée', .4, 2.5, 1.2, 's'), P('speed', 'Vitesse', 1, 12, 8, '×')],
    r(p, r) { const src = musicSrc(r), rd = reader(src), D = src.length / SR, o = arr(p.length), lp = svf(); let x = D * .9;
      for (let i = 0; i < o.length; i++) { const t = i / SR, u = t / p.length, rate = -(1 + (p.speed - 1) * u * u) * (1 + .3 * Math.sin(TAU * 7 * t));
        x += rate / SR; if (x < .01) x += D * .9; o[i] = lp(rd(x), 2500 + 9000 * u, .8, LP) * Math.min(1, t / .01) * Math.sqrt(1 - u); }
      return finish(o); } };
  GEN.vinylstop = { l: 'Arrêt vinyle', cat: 'DJ', ps: [P('length', 'Durée', .3, 3, 1.2, 's')],
    r(p, r) { const rd = reader(musicSrc(r)), o = arr(p.length), lp = svf(); let x = .02;
      for (let i = 0; i < o.length; i++) { const u = i / SR / p.length, rate = Math.pow(1 - u, 1.6); x += rate / SR;
        o[i] = lp(rd(x), 200 + 12000 * rate, .8, LP) * Math.min(1, rate * 4); }
      return finish(o); } };

  // ---------- Sons hip-hop : voix, cuivres, piano électrique, lead sifflé
  // Voix (formants) : [instant 0..1, F1, F2, F3, voisé, souffle], [hauteur début, fin], durée de base
  const VOX = [
    ['Hey', [[0, 530, 1840, 2480, 0, .9], [.16, 530, 1840, 2480, 1, .25], [.6, 480, 1950, 2600, 1, .08], [.9, 320, 2250, 2950, .8, .04], [1, 300, 2250, 2950, 0, 0]], [1.15, .85], .36],
    ['Yeah', [[0, 280, 2250, 2900, .35, 0], [.14, 300, 2200, 2900, 1, .05], [.4, 530, 1840, 2480, 1, .05], [.85, 700, 1220, 2500, 1, .08], [1, 700, 1150, 2450, 0, 0]], [1.1, .8], .46],
    ['Uh', [[0, 640, 1190, 2390, 0, .3], [.06, 640, 1190, 2390, 1, .12], [.7, 600, 1150, 2400, .8, .05], [1, 580, 1100, 2400, 0, 0]], [1, .82], .2],
    ['Ho', [[0, 570, 840, 2410, 0, .9], [.2, 570, 840, 2410, 1, .3], [.7, 450, 800, 2300, 1, .05], [1, 320, 800, 2250, 0, 0]], [1.1, .9], .4],
    ['Yo', [[0, 280, 2250, 2900, .4, 0], [.2, 320, 1500, 2600, 1, 0], [.45, 570, 840, 2410, 1, .05], [1, 450, 800, 2300, 0, 0]], [1.05, .85], .38],
    ['Ah', [[0, 730, 1090, 2440, 0, .5], [.08, 730, 1090, 2440, 1, .1], [.85, 700, 1100, 2450, .9, .06], [1, 680, 1100, 2450, 0, 0]], [1, .9], .55],
    ['Wouh', [[0, 300, 870, 2240, 0, .2], [.12, 300, 870, 2240, 1, .05], [.6, 330, 900, 2300, 1, .05], [1, 360, 950, 2300, 0, 0]], [.8, 1.35], .6],
    ['Chut', [[0, 2500, 3500, 4500, 0, 0], [.08, 2400, 3300, 4300, 0, 1], [.85, 2300, 3200, 4200, 0, .9], [1, 2300, 3200, 4200, 0, 0]], [1, 1], .55]
  ];
  GEN.vox = { l: 'Voix / cri', cat: 'Hip-hop', ps: [C('word', 'Mot', VOX.map(v => v[0]), 0), P('pitch', 'Hauteur', 70, 320, 150, 'Hz'), P('length', 'Longueur', .5, 2.5, 1, '×'), P('rasp', 'Voix cassée', 0, 1, .35), P('crowd', 'Foule', 0, 1, 0)],
    r(p, r) { const [, seg, [pa, pb], base] = VOX[p.word], L = base * p.length, nv = 1 + Math.round(p.crowd * 4), o = arr(L + .08 * nv + .05);
      const at = u => { let k = 0; while (k < seg.length - 2 && seg[k + 1][0] < u) k++; const A = seg[k], B = seg[k + 1], x = Math.min(1, Math.max(0, (u - A[0]) / Math.max(1e-4, B[0] - A[0]))); return A.map((v, j) => v + (B[j] - v) * x); };
      for (let v = 0; v < nv; v++) { const os = Osc(r()), f1 = svf(), f2 = svf(), f3 = svf(), hp = svf(), off = v ? Math.floor((.01 + r() * .07) * SR) : 0, pm = v ? .8 + r() * .45 : 1, fm = v ? .92 + r() * .16 : 1, Lv = L * (v ? .9 + r() * .2 : 1);
        for (let i = 0; i < o.length - off; i++) { const t = i / SR, u = t / Lv; if (u >= 1) break; const g = at(u);
          const f0 = p.pitch * pm * (pa + (pb - pa) * u) * (1 + .012 * Math.sin(TAU * 5.5 * t) + .02 * p.rasp * N(r));
          const src = (os(f0, 1) * g[4] * (1 + p.rasp * .6 * N(r))) + N(r) * g[5] * (.8 + p.rasp * .4);
          let y = f1(src, g[1] * fm, 6, BP) + .7 * f2(src, g[2] * fm, 9, BP) + .35 * f3(src, g[3] * fm, 10, BP);
          y += .05 * hp(N(r), 5000, .7, HP) * g[5];
          o[i + off] += sat(y * 1.4, p.rasp * .7) * Math.min(1, t / .006) * (v ? .55 : 1); } }
      return finish(o, .001); } };
  GEN.brass = { l: 'Cuivres', cat: 'Hip-hop', ps: [P('note', 'Note', 36, 84, 60, 'note'), C('chord', 'Accord', CHL, 1), P('length', 'Tenue', .05, 2, .2, 's'), P('bright', 'Éclat', 0, 1, .6), P('fall', 'Chute finale', 0, 12, 0, 'demi-tons', 1), P('detune', 'Section', 0, 30, 12, 'cents')],
    r(p, r) { const rel = .12 + p.fall * .02, L = p.length + rel, o = arr(L + .03), lp = svf(), notes = CH[p.chord].map(x => x + p.note), vs = [];
      notes.forEach(m => [-1, 0, 1].forEach(d => vs.push([mtof(m) * Math.pow(2, d * p.detune / 1200), Osc(r()), .004 * r()])));
      for (let i = 0; i < o.length; i++) { const t = i / SR, rt = Math.max(0, t - p.length), scoop = Math.pow(2, (-.6 * Math.exp(-t / .025) - p.fall * Math.pow(rt / rel, 1.5)) / 12);
        let y = 0; for (const v of vs) if (t >= v[2]) y += v[1](v[0] * scoop, 1);
        const e = Math.min(1, t / .015) * (t < p.length ? 1 - .25 * Math.min(1, t / .3) : .75 * Math.max(0, 1 - rt / rel));
        const fc = 400 + (1200 + 5000 * p.bright) * e * (1 + .8 * Math.exp(-t / .06));
        o[i] = sat(lp(y / Math.sqrt(vs.length), fc, 1.2, LP) * e, .3 + .4 * p.bright); }
      return finish(o, .002); } };
  GEN.epiano = { l: 'Piano électrique', cat: 'Hip-hop', ps: [P('note', 'Note', 36, 96, 60, 'note'), C('chord', 'Accord', CHL, 0), P('bright', 'Mordant', 0, 1, .4), P('decay', 'Durée', .3, 6, 2.5, 's'), P('trem', 'Trémolo', 0, 1, .3), P('wow', 'Cassette usée', 0, 1, 0)],
    r(p, r) { const L = Math.min(p.decay * 1.3, 7) + .05, o = arr(L), notes = CH[p.chord].map(x => x + p.note), nv = Math.sqrt(notes.length), lp = svf(), wr = r() * 6;
      notes.forEach((m, j) => { const f = mtof(m), d0 = Math.floor(j * .006 * SR); let pc = 0, pm = 0, pt = 0;
        for (let i = d0; i < o.length; i++) { const t = (i - d0) / SR, w = 1 + p.wow * (.006 * Math.sin(TAU * .6 * t + wr) + .002 * Math.sin(TAU * 7 * t));
          pm += f * w / SR; pc += f * w / SR; pt += f * 7.02 * w / SR;
          const idx = (.6 + 2.6 * p.bright) * Math.exp(-t / (.25 + .2 * p.bright)), e = Math.exp(-4.6 * t / p.decay) * Math.min(1, t / .002);
          o[i] += (Math.sin(TAU * pc + idx * Math.sin(TAU * pm)) * e + .25 * Math.sin(TAU * pt) * Math.exp(-t / .03) * p.bright) / nv; } });
      for (let i = 0; i < o.length; i++) { const t = i / SR; let y = o[i] * (1 - p.trem * .45 * (.5 + .5 * Math.sin(TAU * 4.5 * t)));
        if (p.wow > .02) y = lp(sat(y, p.wow * .5), 5200 - 3800 * p.wow, .7, LP) + p.wow * .012 * N(r); o[i] = y; }
      return finish(o, .001); } };
  GEN.lead = { l: 'Lead sifflé', cat: 'Hip-hop', ps: [C('wave', 'Forme', ['Sinus', 'Triangle', 'Carré doux'], 0), P('note', 'Note', 48, 96, 79, 'note'), P('glide', 'Glissé depuis', -12, 12, -5, 'demi-tons', 1), P('gtime', 'Temps du glissé', .02, .6, .12, 's'), P('length', 'Tenue', .1, 3, .8, 's'), P('vib', 'Vibrato', 0, 1, .5)],
    r(p, r) { const rel = .12, o = arr(p.length + rel + .02), os = Osc(), lp = svf(), w = [0, 3, 2][p.wave];
      for (let i = 0; i < o.length; i++) { const t = i / SR, vd = p.vib * Math.min(1, Math.max(0, (t - .15) / .3));
        const f = mtof(p.note + p.glide * Math.exp(-t / p.gtime) + vd * .35 * Math.sin(TAU * 5.6 * t));
        const e = Math.min(1, t / .03) * (t < p.length ? 1 : Math.max(0, 1 - (t - p.length) / rel));
        let y = os(f, w); if (w === 2) y = lp(y, f * 3, .7, LP); o[i] = y * e; }
      return finish(o, .003); } };

  // ---------- Orgue, cordes, lames, 8-bit, écho dub
  GEN.organ = { l: 'Orgue', cat: 'Piano', ps: [P('note', 'Note', 36, 84, 60, 'note'), C('chord', 'Accord', CHL, 0), P('length', 'Tenue', .05, 4, .5, 's'), P('bright', 'Tirettes aiguës', 0, 1, .5), P('perc', 'Percussion', 0, 1, .4), P('spin', 'Haut-parleur tournant', 0, 1, .4), P('drive', 'Saturation', 0, 1, .2)],
    r(p, r) { const rel = .06, o = arr(p.length + rel + .02), notes = CH[p.chord].map(x => x + p.note), nv = Math.sqrt(notes.length), b = p.bright;
      const bars = [[.5, .7], [1, 1], [1.5, .45], [2, .35 + .5 * b], [3, .6 * b], [4, .7 * b], [6, .35 * b], [8, .4 * b]], ph = notes.map(() => r());
      for (let i = 0; i < o.length; i++) { const t = i / SR, sp = Math.sin(TAU * 6.3 * t), vib = 1 + .004 * p.spin * sp; let y = 0;
        notes.forEach((m, j) => { const f = mtof(m); ph[j] += f * vib / SR; for (const [h, a] of bars) if (f * h < 16000) y += a * Math.sin(TAU * ph[j] * h); y += 1.6 * p.perc * Math.sin(TAU * ph[j] * 3) * Math.exp(-t / .07); });
        const e = Math.min(1, t / .004) * (t < p.length ? 1 : Math.max(0, 1 - (t - p.length) / rel));
        o[i] = sat(y / nv * .3 * (1 - .22 * p.spin * (1 + sp)), p.drive) * e + N(r) * .15 * Math.exp(-t / .002); }
      return finish(o, .001); } };
  GEN.strings = { l: 'Cordes & chœur', cat: 'Synthé', ps: [C('kind', 'Jeu', ['Violons', 'Graves', 'Pizzicato', 'Chœur'], 0), P('note', 'Note', 28, 96, 60, 'note'), C('chord', 'Accord', CHL, 0), P('attack', 'Attaque', .005, 2, .12, 's'), P('length', 'Tenue', .05, 5, 1, 's'), P('release', 'Relâche', .05, 3, .6, 's'), P('bright', 'Brillance', 0, 1, .5), P('trem', 'Trémolo', 0, 1, 0)],
    r(p, r) { const pz = p.kind === 2, ch = p.kind === 3, L = pz ? .9 : p.attack + p.length + p.release, o = arr(L + .02), notes = CH[p.chord].map(x => x + p.note), vs = [];
      notes.forEach(m => { const n = notes.length > 1 ? 4 : 6; for (let k = 0; k < n; k++) vs.push([mtof(m) * Math.pow(2, (r() - .5) * 22 / 1200), Osc(r()), 4.8 + r() * 1.2, r() * 6, r() * .02]); });
      const lp = svf(), b1 = svf(), b2 = svf(), b3 = svf(), hp = svf(), fc = (p.kind === 1 ? 900 : 1800) + 5000 * p.bright, nv = Math.sqrt(vs.length);
      for (let i = 0; i < o.length; i++) { const t = i / SR, vd = pz ? 0 : .006 * Math.min(1, t / .4); let y = 0;
        for (const v of vs) if (t >= v[4]) y += v[1](v[0] * (1 + vd * Math.sin(TAU * v[2] * t + v[3])), 1);
        y /= nv; let e;
        if (pz) { y = lp(y, 300 + fc * Math.exp(-t / .06), 1.2, LP); y += .5 * b1(y, 320, 2, BP); e = Math.exp(-t / .13) * Math.min(1, t / .002); }
        else { if (ch) y = b1(y, 720, 5, BP) + .6 * b2(y, 1120, 7, BP) + .3 * b3(y, 2650, 8, BP) * (.4 + p.bright) + .02 * N(r);
          else { y = lp(y, fc, .8, LP); y += .4 * b1(y, p.kind === 1 ? 220 : 480, 2, BP) + .3 * b2(y, p.kind === 1 ? 650 : 1250, 2, BP) + .03 * hp(N(r), 3000, .7, HP); }
          e = t < p.attack ? Math.pow(t / p.attack, 1.3) : t < p.attack + p.length ? 1 : Math.pow(Math.max(0, 1 - (t - p.attack - p.length) / p.release), 1.6);
          if (p.trem > .01) e *= 1 - p.trem * .6 * (.5 + .5 * Math.sin(TAU * 11 * t)); }
        o[i] = y * e; }
      return finish(o, .001); } };
  const MLT = ['Marimba', 'Vibraphone', 'Kalimba', 'Steel drum', 'Xylophone', 'Carillon'];
  // [rapport, volume, durée relative] de chaque partiel ; puis durée de base
  const MLP = [[[[1, 1, 1], [3.93, .35, .25], [9.6, .12, .1]], .32], [[[1, 1, 1], [4, .3, .5], [10.2, .06, .15]], 1.3], [[[1, 1, 1], [2.02, .12, .5], [5.4, .3, .12], [9.1, .1, .06]], .5], [[[1, 1, 1], [2, .75, .8], [3.01, .35, .5], [4.03, .22, .4], [5.1, .1, .3]], .4], [[[1, 1, 1], [3, .5, .5], [6.1, .25, .3]], .16], [[[1, 1, 1], [2.76, .5, .6], [5.4, .3, .35], [8.93, .15, .2]], .9]];
  GEN.mallet = { l: 'Marimba & lames', cat: 'Piano', ps: [C('kind', 'Instrument', MLT, 0), P('note', 'Note', 36, 103, 60, 'note'), C('chord', 'Accord', CHL, 0), P('decay', 'Longueur', .3, 4, 1, '×'), P('hard', 'Mailloche dure', 0, 1, .4), P('trem', 'Trémolo', 0, 1, 0)],
    r(p, r) { const [pt, base] = MLP[p.kind], notes = CH[p.chord].map(x => x + p.note), dec = base * p.decay * Math.pow(2, (60 - p.note) / 36), o = arr(Math.min(dec * 6, 7) + .05), nv = Math.sqrt(notes.length);
      notes.forEach((m, j) => { const f = mtof(m); partials(o, j * .008, pt.map(([h, a, d]) => [f * h, h === 1 ? a : a * (.4 + 1.4 * p.hard), d]), dec, 1 / nv);
        burst(o, r, j * .008, .004, 1200 + 3500 * p.hard, 1.2, .25 + .35 * p.hard); if (p.kind === 3) partials(o, j * .008, [[f * 1.006, .5, .9], [f * 2.012, .4, .7]], dec, 1 / nv); });
      if (p.trem > .01) for (let i = 0; i < o.length; i++) o[i] *= 1 - p.trem * .6 * (.5 + .5 * Math.sin(TAU * 5.2 * i / SR));
      return finish(o, .0008); } };
  const ARP = [[0], [0, 4, 7], [0, 3, 7], [0, 12], [0, 5], [0, 4, 7, 12, 16, 19, 24]];
  GEN.chip = { l: 'Console 8-bit', cat: 'Synthé', ps: [C('wave', 'Forme', ['Pulse fin', 'Pulse', 'Carré', 'Triangle', 'Bruit'], 1), P('note', 'Note', 24, 108, 72, 'note'), C('arp', 'Arpège', ['Aucun', 'Majeur', 'Mineur', 'Octave', 'Pièce', 'Fanfare'], 0), P('rate', 'Vitesse', 4, 60, 20, 'Hz'), P('sweep', 'Glissade', -48, 48, 0, 'demi-tons', 1), P('length', 'Durée', .04, 2, .3, 's'), P('hold', 'Tenue', 0, 1, .2)],
    r(p, r) { const o = arr(p.length), a = ARP[p.arp], once = p.arp >= 4, du = [.125, .25, .5][p.wave] || .5; let ph = 0, nv = 1;
      for (let i = 0; i < o.length; i++) { const t = i / SR, u = t / p.length, k = Math.floor(t * p.rate), st = a[once ? Math.min(k, a.length - 1) : k % a.length];
        const f = Math.min(9000, mtof(p.note + st + p.sweep * u)), dt = f / SR; let y;
        if (p.wave === 4) { ph += f * 4 / SR; if (ph >= 1) { ph %= 1; nv = r() > .5 ? 1 : -1; } y = nv; }
        else { if (p.wave === 3) y = Math.round((4 * Math.abs(ph - .5) - 1) * 7.5) / 7.5; else y = (ph < du ? 1 : -1) + blep(ph, dt) - blep((ph + 1 - du) % 1, dt) - (2 * du - 1); ph += dt; if (ph >= 1) ph -= 1; }
        const e = u < p.hold ? 1 : 1 - (u - p.hold) / Math.max(.001, 1 - p.hold); o[i] = y * Math.ceil(e * 15) / 15; }
      return finish(o, .0005); } };
  GEN.dub = { l: 'Écho dub', cat: 'DJ', ps: [C('src', 'Son', ['Rimshot', 'Caisse claire', 'Orgue', 'Sirène', 'Voix', 'Mélodica'], 0), P('note', 'Hauteur', 48, 84, 60, 'note'), P('time', 'Temps de l\'écho', .08, .8, .32, 's'), P('fb', 'Répétitions', 0, .85, .6), P('dark', 'Écho sombre', 0, 1, .5)],
    r(p, r) { const d = p.note - 60, k = p.src, sub = (g, q) => GEN[g].r(Object.assign(defaults(g), q), r);
      const s = k === 0 ? sub('perc', { kind: 0, pitch: Math.max(-12, Math.min(12, d)) }) : k === 1 ? sub('snare', { tone: 190 * Math.pow(2, d / 24) }) : k === 2 ? sub('organ', { note: p.note, chord: 2, length: .09, bright: .3 }) : k === 3 ? sub('siren', { kind: 0, freq: 700 * Math.pow(2, d / 12), rate: 6, length: .7 }) : k === 4 ? sub('vox', { word: 4, pitch: 130 * Math.pow(2, d / 24) }) : sub('lead', { wave: 2, note: p.note + 12, glide: -1, length: .3, vib: .3 });
      const n = p.fb < .02 ? 0 : Math.min(12, Math.ceil(Math.log(.02) / Math.log(p.fb))), D = Math.floor(p.time * SR), o = arr(Math.min(7, s.length / SR + n * p.time) + .02), lp = svf(), hp = svf(), ds = new Float32Array(D); let j = 0;
      for (let i = 0; i < o.length; i++) { const w = ds[j]; const x = i < s.length ? s[i] : 0; o[i] = x + w; ds[j] = hp(lp(x + w, 6000 - 4800 * p.dark, .7, LP), 180, .7, HP) * p.fb; j = j + 1 === D ? 0 : j + 1; }
      return finish(o, .001); } };

  const AMB = ['Pluie', 'Vent', 'Vagues', 'Pas', 'Toc toc', 'Sonnette', 'Horloge', 'Oiseaux', 'Téléphone', 'Verre', 'Goutte', 'Clés', 'Bouilloire', 'Clavier', 'Klaxon', 'Applaudissements', 'Craquement vinyle', 'Cœur', 'Pièces', 'Ville'];
  GEN.amb = { l: 'Ambiance', cat: 'Ambiance', ps: [C('kind', 'Son', AMB, 0), P('length', 'Durée', .3, 8, 2.5, 's'), P('tone', 'Clair / sombre', 0, 1, .5), P('density', 'Densité', 0, 1, .5)],
    r(p, r) { const k = p.kind, L = p.length, tn = p.tone, dn = p.density, o = arr(L), f1 = svf(), f2 = svf(), f3 = svf(), os = Osc(), os2 = Osc();
      let ph = 0, soft = .1;
      if (k === 0) { for (let i = 0; i < o.length; i++) o[i] = .15 * f1(f2(N(r), 400, .7, HP), 1500 + 4000 * tn, .7, LP);
        const nd = Math.floor((30 + dn * 200) * L); for (let j = 0; j < nd; j++) { const t0 = r() * L; burst(o, r, t0, .002 + r() * .004, 1000 + r() * 5000 * (.4 + tn), 3, .2 + r() * .5); if (r() < .15) partials(o, t0, [[1500 + r() * 2500, 1, 1]], .012, .08); } soft = .3; }
      else if (k === 1) { for (let i = 0; i < o.length; i++) { const t = i / SR, m = .5 + .5 * Math.sin(TAU * .13 * t + 1.3 * Math.sin(TAU * .07 * t) + r() * .02);
        o[i] = f1(N(r), 250 + tn * 700 + 500 * m, 3 + 3 * m, BP) * (.3 + .7 * m) + .3 * f2(N(r), 300, .7, LP); } soft = .4; }
      else if (k === 2) { const per = L / (1 + Math.round(dn * 2)); for (let i = 0; i < o.length; i++) { const t = i / SR, s = Math.pow(.5 - .5 * Math.cos(TAU * t / per), 2);
        o[i] = f1(N(r), 300 + (2000 + 3000 * tn) * s, .7, LP) * (.15 + s) + f2(N(r), 3000, .7, HP) * s * s * .3; } soft = .3; }
      else if (k === 3) { const n = 2 + Math.round(dn * 6), it = (L - .1) / n; for (let j = 0; j < n; j++) { const t0 = .02 + j * it + r() * .03;
        partials(o, t0, [[70 + tn * 40, 1, 1]], .03, .8); for (let g = 0; g < 12; g++) burst(o, r, t0 + r() * .06, .003, 1200 + tn * 2500 + r() * 800, 2, .25 * r()); } }
      else if (k === 4) { const n = 2 + Math.round(dn * 3); for (let j = 0; j < n; j++) { const t0 = .03 + j * .16; const m = 1 + tn * .5;
        partials(o, t0, [[180 * m, 1, 1], [410 * m, .6, .6], [1100 * m, .2, .3]], .06, 1); burst(o, r, t0, .004, 2000, 1, .4); } }
      else if (k === 5) { [[76, 0], [72, .55]].forEach(([m, t0]) => { const f = mtof(m); partials(o, t0, [[f, 1, 1], [f * 2.76, .4, .5], [f * 5.4, .2, .3], [f * 2, .3, .7]], .45 * (.6 + tn * .8), .6); }); }
      else if (k === 6) { const st = .5 / (.5 + dn); for (let j = 0, t = .02; t < L - .05; j++, t += st) { const f = (j % 2 ? 2600 : 3200) * (.7 + tn * .6); burst(o, r, t, .0015, f, 12, 1); partials(o, t, [[f * .7, .3, 1]], .006, 1); } }
      else if (k === 7) { const n = 3 + Math.round(dn * 6); for (let j = 0; j < n; j++) { const t0 = r() * (L - .2), d = .04 + r() * .08, f0 = 2500 + r() * 2000 * (.5 + tn), up = r() > .5, s0 = Math.floor(t0 * SR), sn = Math.floor(d * SR);
        for (let s = 0; s < sn && s0 + s < o.length; s++) { const u = s / sn, f = f0 * (1 + (up ? 1 : -.5) * .4 * u) + 300 * Math.sin(TAU * 40 * s / SR); ph += f / SR; o[s0 + s] += Math.sin(TAU * ph) * Math.sin(Math.PI * u) * .6; } } }
      else if (k === 8) { const f = 1100 + tn * 600; for (let i = 0; i < o.length; i++) { const t = i / SR, c = t % 2, on = c < .8 ? 1 : 0;
        o[i] = on * (Math.sin(TAU * f * t) + .5 * Math.sin(TAU * f * 1.47 * t)) * (Math.sin(TAU * 20 * t) > 0 ? 1 : .15) * (on ? Math.min(1, c / .01, (.8 - c) / .01) : 0); } }
      else if (k === 9) { const f = 2200 * (.7 + tn * .6), n = dn > .5 ? 2 : 1; for (let j = 0; j < n; j++) { const t0 = .02 + j * .25;
        partials(o, t0, [[f, 1, 1], [f * 2.32, .5, .6], [f * 4.25, .35, .4], [f * 6.63, .2, .25]], .5, j ? .6 : .8); burst(o, r, t0, .0008, 6000, 1, .3); } }
      else if (k === 10) { const n = 1 + Math.round(dn * 4); for (let j = 0, t0 = .05; j < n; j++, t0 += .3 + r() * .3) { const s0 = Math.floor(t0 * SR), sn = Math.floor(.06 * SR); let q = 0;
        for (let s = 0; s < sn && s0 + s < o.length; s++) { const u = s / sn; q += 500 * (1 + tn) * (1 + 3 * u * u) / SR; o[s0 + s] += Math.sin(TAU * q) * Math.exp(-u * 4) * Math.min(1, s / 40); } } }
      else if (k === 11) { const n = 10 + Math.round(dn * 25); for (let j = 0; j < n; j++) { const t0 = Math.pow(r(), 1.5) * Math.min(.6, L * .7), f = 3000 + r() * 5000;
        partials(o, t0, [[f, 1, 1], [f * 1.48, .6, .7], [f * 2.13, .4, .5]], .04 + r() * .06, .2 + r() * .3); } }
      else if (k === 12) { for (let i = 0; i < o.length; i++) { const t = i / SR, rs = Math.min(1, t / (L * .7)), f = (1800 + tn * 1200) * (1 + .05 * rs) + 15 * Math.sin(TAU * 6 * t);
        ph += f / SR; o[i] = Math.sin(TAU * ph) * rs * .7 + f1(N(r), f, 8, BP) * rs * .6 + f2(N(r), 500, .7, LP) * .1; } soft = .2; }
      else if (k === 13) { for (let t = .03; t < L - .05; t += .06 + r() * (.25 * (1 - dn) + .05)) { burst(o, r, t, .006, 2500 + r() * 1500 * tn, 2, .5 + r() * .4); partials(o, t, [[180 + r() * 80, 1, 1]], .012, .5); } }
      else if (k === 14) { const b = dn > .5 ? [[0, .25], [.37, .25]] : [[0, .6]], fa = 400 * (.8 + tn * .5), fb = fa * 1.25;
        for (let i = 0; i < o.length; i++) { const t = i / SR; let a = 0; for (const [s, d] of b) if (t >= s && t < s + d) a = Math.min(1, (t - s) / .01, (s + d - t) / .02);
          o[i] = sat(f1(os(fa, 2) + os2(fb, 2), 2500, .8, LP) * a, .5); } }
      else if (k === 15) { const n = Math.floor((30 + dn * 80) * L); for (let j = 0; j < n; j++) { const t0 = r() * L, env = Math.min(1, t0 / .25, (L - t0) / .5);
        burst(o, r, t0, .008, 800 + r() * 2000, 1.2, (.3 + r() * .7) * Math.max(0, env)); } }
      else if (k === 16) { const pop = new Float32Array(o.length), n = Math.floor((20 + dn * 150) * L);
        for (let j = 0; j < n; j++) { const i = Math.floor(r() * (o.length - 2)), a = Math.pow(r(), 3) * (r() > .5 ? 1 : -1); pop[i] += a; pop[i + 1] -= a * .5; }
        for (let i = 0; i < o.length; i++) o[i] = f1(pop[i], 2000 + 6000 * tn, .7, LP) + f2(N(r), 2500, .7, HP) * .04 + f3(N(r), 80, .7, LP) * .1; soft = .05; }
      else if (k === 17) { const beat = 60 / (55 + dn * 70); for (let t0 = .02; t0 < L - .2; t0 += beat) { partials(o, t0, [[55, 1, 1], [110, .3, .5]], .07, 1); partials(o, t0 + .3 * beat, [[70, .7, 1], [140, .2, .5]], .05, 1); } }
      else if (k === 18) { const nc = 1 + Math.round(dn * 2); for (let c = 0; c < nc; c++) { let t = .02 + c * .07, gap = .16; const m = (.8 + tn * .4) * (1 + r() * .08);
        for (let j = 0; j < 6; j++) { partials(o, t, [[4200 * m, 1, 1], [6100 * m, .6, .7], [7900 * m, .4, .5], [2100 * m, .3, .8]], .06 + .15 * (1 - j / 6), Math.pow(.75, j)); t += gap; gap *= .65; } } }
      else { for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = f1(N(r), 150 + tn * 200, .7, LP) * 1.5 + .3 * f2(N(r), 800 + 300 * Math.sin(TAU * .1 * t), 1, BP) * (.5 + .5 * Math.sin(TAU * .23 * t)); }
        if (dn > .5) { const t0 = L * .4; for (let i = Math.floor(t0 * SR); i < Math.min(o.length, (t0 + .4) * SR); i++) o[i] += .05 * Math.sign(Math.sin(TAU * 350 * i / SR)); } soft = .4; }
      fades(o, soft, Math.min(.3, L / 4)); return finish(o, .0005); } };

  function defaults(gen) { const p = {}; for (const q of GEN[gen].ps) p[q.k] = q.d; return p; }
  function render(gen, params, seed) {
    const g = GEN[gen]; if (!g) return new Float32Array(64);
    const p = Object.assign(defaults(gen), params || {});
    for (const q of g.ps) { if (q.o) p[q.k] = Math.max(0, Math.min(q.o.length - 1, Math.round(p[q.k]))); else p[q.k] = Math.max(q.min, Math.min(q.max, +p[q.k])); }
    try { const o = g.r(p, rng(seed || 7)); for (let i = 0; i < o.length; i++) if (!isFinite(o[i])) o[i] = 0; return o; }
    catch (e) { console.error(e); return new Float32Array(64); }
  }
  window.Synth = { SR, GEN, render, defaults, noteName, mtof };
})();
