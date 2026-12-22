/* Tambouille · bibliothèque d'origine : sons (recettes) et kits */
(function () {
  const CATS = ['Batterie', 'Hip-hop', 'Basse', 'Piano', 'Guitare', 'Synthé', 'DJ', 'Électro', 'Monde', 'Cinéma & jeu', 'Ambiance'];
  const SOUNDS = [], BY = {};
  const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function D(cat, name, gen, p) {
    const id = 'b:' + slug(cat + '-' + name);
    if (!BY[id]) { const s = { id, name, cat, gen, p, builtin: true }; SOUNDS.push(s); BY[id] = s; }
    return id;
  }
  const nn = n => Synth.noteName(n);

  // ---------- Batterie
  const kick = D('Batterie', 'Grosse caisse ronde', 'kick', { freq: 55, punch: 3, pdecay: .035, decay: .45, click: .45, drive: .1 });
  const kick2 = D('Batterie', 'Grosse caisse sèche', 'kick', { freq: 64, punch: 2.5, pdecay: .025, decay: .25, click: .6, drive: .05 });
  const sn = D('Batterie', 'Caisse claire', 'snare', { tone: 200, body: .55, decay: .22, snap: 3200, noise: .8 });
  const sn2 = D('Batterie', 'Caisse claire grave', 'snare', { tone: 160, body: .7, decay: .3, snap: 2200, noise: .6 });
  const rim = D('Batterie', 'Rimshot', 'perc', { kind: 0, pitch: 0, decay: 1 });
  const hh = D('Batterie', 'Charleston fermé', 'hat', { decay: .05, tone: 8000, metal: .4 });
  const oh = D('Batterie', 'Charleston ouvert', 'hat', { decay: .45, tone: 7500, metal: .45 });
  const ph = D('Batterie', 'Charleston pied', 'hat', { decay: .025, tone: 6000, metal: .3 });
  const crash = D('Batterie', 'Crash', 'hat', { decay: 2.2, tone: 5000, metal: .55 });
  const ride = D('Batterie', 'Ride', 'hat', { decay: 1.3, tone: 9500, metal: .85 });
  const t1 = D('Batterie', 'Tom aigu', 'tom', { freq: 220, decay: .35, pdrop: .4, noise: .15 });
  const t2 = D('Batterie', 'Tom médium', 'tom', { freq: 160, decay: .42, pdrop: .4, noise: .15 });
  const t3 = D('Batterie', 'Tom basse', 'tom', { freq: 105, decay: .55, pdrop: .45, noise: .12 });
  const clap = D('Batterie', 'Clap', 'clap', { decay: .2, tone: 1200, spread: .011 });
  const shk = D('Batterie', 'Shaker', 'perc', { kind: 4, pitch: 0, decay: 1 });
  const tamb = D('Batterie', 'Tambourin', 'hat', { decay: .22, tone: 10500, metal: .9 });
  const bell = D('Batterie', 'Cloche', 'perc', { kind: 1, pitch: 0, decay: 1 });
  D('Batterie', 'Bloc bois', 'perc', { kind: 2, pitch: 0, decay: 1 });
  D('Batterie', 'Conga', 'perc', { kind: 3, pitch: 0, decay: 1 });
  D('Batterie', 'Conga aiguë', 'perc', { kind: 3, pitch: 5, decay: .8 });
  D('Batterie', 'Claves', 'perc', { kind: 5, pitch: 0, decay: 1 });
  D('Batterie', 'Triangle', 'perc', { kind: 6, pitch: 0, decay: 1 });

  // ---------- Hip-hop
  const bbk = D('Hip-hop', 'Kick boom bap', 'kick', { freq: 50, punch: 3.5, pdecay: .04, decay: .55, click: .3, drive: .55 });
  const lfk = D('Hip-hop', 'Kick lo-fi', 'kick', { freq: 58, punch: 2, pdecay: .05, decay: .35, click: .1, drive: .7 });
  const tpk = D('Hip-hop', 'Kick trap', 'kick', { freq: 47, punch: 5, pdecay: .03, decay: .38, click: .7, drive: .4 });
  const bbs = D('Hip-hop', 'Snare boom bap', 'snare', { tone: 185, body: .65, decay: .26, snap: 2400, noise: .7 });
  const tps = D('Hip-hop', 'Snare trap', 'snare', { tone: 240, body: .35, decay: .17, snap: 5200, noise: .95 });
  const tpc = D('Hip-hop', 'Clap trap', 'clap', { decay: .26, tone: 1450, spread: .009 });
  const tph = D('Hip-hop', 'Hat trap', 'hat', { decay: .035, tone: 9500, metal: .55 });
  const tpo = D('Hip-hop', 'Hat ouvert trap', 'hat', { decay: .32, tone: 8500, metal: .5 });
  const e808 = [36, 39, 41, 43].map(n => D('Hip-hop', '808 ' + nn(n), 'bass', { wave: 3, note: n, decay: 1.6, drive: .5, glide: 0, cutoff: 900, reso: 1, env: 0 }));
  const e808g = D('Hip-hop', '808 glissée', 'bass', { wave: 3, note: 36, decay: 1.8, drive: .5, glide: 7, cutoff: 900, reso: 1, env: 0 });
  const stab = D('Hip-hop', 'Stab mineur', 'synth', { wave: 0, note: 60, chord: 2, attack: .005, length: .18, release: .25, cutoff: 2200, reso: 1.5, detune: 14 });
  const lofi = D('Hip-hop', 'Accord lo-fi', 'piano', { note: 57, chord: 4, bright: .25, decay: 1.8, hammer: .2 });
  const lofi2 = D('Hip-hop', 'Accord lo-fi 2', 'piano', { note: 53, chord: 5, bright: .25, decay: 1.8, hammer: .2 });
  const crk = D('Hip-hop', 'Craquement vinyle', 'amb', { kind: 16, length: 2.6, tone: .5, density: .4 });
  const rim2 = D('Hip-hop', 'Rimshot sec', 'perc', { kind: 0, pitch: -2, decay: .8 });
  const wood = D('Hip-hop', 'Perc bois', 'perc', { kind: 2, pitch: 3, decay: .7 });

  // ---------- Basse
  const bsub = D('Basse', 'Basse sub', 'bass', { wave: 0, note: 36, cutoff: 900, reso: 1, env: 0, decay: .8, drive: .15, glide: 0 });
  D('Basse', 'Basse scie', 'bass', { wave: 1, note: 36, cutoff: 600, reso: 2, env: .5, decay: .6, drive: .25, glide: 0 });
  D('Basse', 'Basse carrée', 'bass', { wave: 2, note: 36, cutoff: 900, reso: 1.5, env: .4, decay: .5, drive: .2, glide: 0 });
  D('Basse', 'Basse pincée', 'bass', { wave: 4, note: 36, cutoff: 300, reso: 3, env: .8, decay: .45, drive: .3, glide: 0 });
  D('Basse', '808 longue', 'bass', { wave: 3, note: 36, decay: 2.4, drive: .6, glide: 0, cutoff: 900, reso: 1, env: 0 });
  D('Basse', 'Basse acide', 'bass', { wave: 1, note: 36, cutoff: 250, reso: 7, env: .9, decay: .35, drive: .5, glide: 0 });
  D('Basse', 'Basse glissée', 'bass', { wave: 1, note: 36, cutoff: 700, reso: 2, env: .5, decay: .7, drive: .3, glide: 12 });
  const minor = [0, 2, 3, 5, 7, 8, 10], bassNotes = [];
  for (let i = 0; i < 16; i++) bassNotes.push(36 + Math.floor(i / 7) * 12 + minor[i % 7]);
  const bassPads = bassNotes.map(n => D('Basse', 'Basse ' + nn(n), 'bass', { wave: 4, note: n, cutoff: 380, reso: 2.5, env: .7, decay: .5, drive: .3, glide: 0 }));

  // ---------- Piano
  const major = [0, 2, 4, 5, 7, 9, 11];
  const pianoNotes = []; for (let i = 0; i < 12; i++) pianoNotes.push(60 + Math.floor(i / 7) * 12 + major[i % 7]);
  const pianoPads = pianoNotes.map(n => D('Piano', 'Piano ' + nn(n), 'piano', { note: n, chord: 0, bright: .5, decay: 2.5, hammer: .3 }));
  [[48, 5, 'Do maj7'], [57, 4, 'La m7'], [50, 4, 'Ré m7'], [43, 3, 'Sol 7']].forEach(([n, c, l]) => pianoPads.push(D('Piano', 'Accord ' + l, 'piano', { note: n, chord: c, bright: .45, decay: 3, hammer: .25 })));
  D('Piano', 'Piano feutré', 'piano', { note: 60, chord: 0, bright: .15, decay: 2, hammer: .1 });
  D('Piano', 'Piano brillant', 'piano', { note: 72, chord: 0, bright: .9, decay: 2.5, hammer: .5 });

  // ---------- Guitare
  const pent = [0, 3, 5, 7, 10], gNotes = []; for (let i = 0; i < 12; i++) gNotes.push(52 + Math.floor(i / 5) * 12 + pent[i % 5]);
  const gPads = gNotes.map(n => D('Guitare', 'Guitare ' + nn(n), 'guitar', { note: n, chord: 0, bright: .6, decay: 2.2, mute: 0, strum: .025, drive: 0 }));
  [[52, 2, 'Mi mineur'], [48, 1, 'Do majeur'], [43, 1, 'Sol majeur'], [50, 1, 'Ré majeur']].forEach(([n, c, l]) => gPads.push(D('Guitare', 'Accord ' + l, 'guitar', { note: n, chord: c, bright: .55, decay: 2.6, mute: 0, strum: .03, drive: 0 })));
  D('Guitare', 'Guitare étouffée', 'guitar', { note: 45, chord: 3, bright: .5, decay: 2, mute: .8, strum: .01, drive: 0 });
  D('Guitare', 'Guitare électrique', 'guitar', { note: 45, chord: 3, bright: .7, decay: 2.5, mute: 0, strum: .012, drive: .7 });
  D('Guitare', 'Riff saturé', 'guitar', { note: 40, chord: 3, bright: .8, decay: 1.2, mute: .45, strum: .008, drive: .9 });

  // ---------- Synthé
  D('Synthé', 'Lead scie', 'synth', { wave: 0, note: 72, chord: 0, attack: .01, length: .3, release: .2, cutoff: 4000, reso: 2, detune: 10 });
  D('Synthé', 'Nappe douce', 'synth', { wave: 0, note: 57, chord: 4, attack: .8, length: 1.6, release: 1.5, cutoff: 1500, reso: 1, detune: 22 });
  D('Synthé', 'Cloche synthé', 'synth', { wave: 3, note: 79, chord: 0, attack: .002, length: .05, release: .8, cutoff: 12000, reso: 1, detune: 0 });
  D('Synthé', 'Stab carré', 'synth', { wave: 1, note: 60, chord: 1, attack: .003, length: .12, release: .15, cutoff: 3000, reso: 2, detune: 8 });
  D('Synthé', 'Accord house', 'synth', { wave: 0, note: 60, chord: 4, attack: .005, length: .15, release: .2, cutoff: 1800, reso: 3, detune: 15 });

  // ---------- DJ
  const dj = [
    D('DJ', 'Scratch bébé', 'scratch', { pat: 0, tone: 200, speed: 1, length: .7 }),
    D('DJ', 'Scratch chirp', 'scratch', { pat: 1, tone: 230, speed: 1.2, length: .6 }),
    D('DJ', 'Scratch transfo', 'scratch', { pat: 2, tone: 180, speed: 1, length: .8 }),
    D('DJ', 'Scratch rapide', 'scratch', { pat: 4, tone: 260, speed: 1.6, length: .5 }),
    D('DJ', 'Corne × 3', 'horn', { note: 62, blasts: 3, length: .16 }),
    D('DJ', 'Corne longue', 'horn', { note: 60, blasts: 1, length: .4 }),
    D('DJ', 'Sirène', 'siren', { kind: 0, freq: 700, rate: 1.5, length: 2.5 }),
    D('DJ', 'Sirène deux tons', 'siren', { kind: 1, freq: 620, rate: 2.2, length: 2 }),
    D('DJ', 'Laser', 'laser', { start: 3000, end: 150, length: .3, fm: .3 }),
    D('DJ', 'Laser grave', 'laser', { start: 1200, end: 50, length: .6, fm: .6 }),
    D('DJ', 'Montée', 'riser', { dir: 0, length: 3, start: 300, end: 8000, tone: .4 }),
    D('DJ', 'Descente', 'riser', { dir: 1, length: 2, start: 200, end: 6000, tone: .3 }),
    D('DJ', 'Impact', 'impact', { length: 2, freq: 45, noise: .5 }),
    D('DJ', 'Rembobinage', 'rewind', { length: 1.2, speed: 8 }),
    D('DJ', 'Arrêt vinyle', 'vinylstop', { length: 1.2 }),
    D('DJ', 'Whoosh', 'riser', { dir: 0, length: .8, start: 400, end: 9000, tone: 0 })
  ];

  // ---------- Ambiance
  const AL = { 'Pluie': [3, .5, .5], 'Vent': [3, .5, .5], 'Vagues': [4, .5, .3], 'Pas': [2, .5, .4], 'Toc toc': [1, .4, .3], 'Sonnette': [2.4, .5, .5], 'Horloge': [2, .5, .5], 'Oiseaux': [2, .6, .5], 'Téléphone': [2.6, .5, .5], 'Verre': [1.4, .5, .7], 'Goutte': [1.5, .5, .5], 'Clés': [1, .5, .5], 'Bouilloire': [3, .5, .5], 'Clavier': [2, .5, .6], 'Klaxon': [1, .5, .7], 'Applaudissements': [3, .5, .6] };
  const AMBN = Synth.GEN.amb.ps[0].o;
  const amb = Object.entries(AL).map(([n, [l, t, d]]) => D('Ambiance', n, 'amb', { kind: AMBN.indexOf(n), length: l, tone: t, density: d }));
  ['Cœur', 'Pièces', 'Ville'].forEach(n => D('Ambiance', n, 'amb', { kind: AMBN.indexOf(n), length: n === 'Ville' ? 4 : 2.5, tone: .5, density: .5 }));

  // ---------- Librairies hip-hop (5 styles)
  const H = (style, name, gen, p) => D('Hip-hop', style + ' · ' + name, gen, p);
  // Boom bap 94
  const B = {
    k: H('Boom bap', 'Kick poussiéreux', 'kick', { freq: 52, punch: 3, pdecay: .045, decay: .5, click: .35, drive: .65 }),
    k2: H('Boom bap', 'Kick fantôme', 'kick', { freq: 60, punch: 2.2, pdecay: .03, decay: .22, click: .2, drive: .5 }),
    s: H('Boom bap', 'Snare qui claque', 'snare', { tone: 195, body: .75, decay: .3, snap: 2100, noise: .75 }),
    rim: H('Boom bap', 'Rim', 'perc', { kind: 0, pitch: -3, decay: .9 }),
    h: H('Boom bap', 'Charley serré', 'hat', { decay: .045, tone: 6500, metal: .35 }),
    o: H('Boom bap', 'Charley ouvert', 'hat', { decay: .38, tone: 6200, metal: .4 }),
    sh: H('Boom bap', 'Shaker', 'perc', { kind: 4, pitch: -2, decay: 1.2 }),
    cl: H('Boom bap', 'Clap sale', 'clap', { decay: .22, tone: 1000, spread: .013 }),
    b1: H('Boom bap', 'Contrebasse Ré', 'bass', { wave: 4, note: 38, cutoff: 260, reso: 1.5, env: .5, decay: .7, drive: .25, glide: 0 }),
    b2: H('Boom bap', 'Contrebasse Fa', 'bass', { wave: 4, note: 41, cutoff: 260, reso: 1.5, env: .5, decay: .7, drive: .25, glide: 0 }),
    b3: H('Boom bap', 'Contrebasse La', 'bass', { wave: 4, note: 45, cutoff: 260, reso: 1.5, env: .5, decay: .7, drive: .25, glide: 0 }),
    hs: H('Boom bap', 'Stab cuivres', 'brass', { note: 62, chord: 2, length: .14, bright: .7, fall: 0, detune: 14 }),
    ep: H('Boom bap', 'Accord jazz Ré m9', 'epiano', { note: 50, chord: 7, bright: .35, decay: 2.2, trem: .2, wow: .35 }),
    hf: H('Boom bap', 'Cuivres qui tombent', 'brass', { note: 65, chord: 2, length: .35, bright: .6, fall: 7, detune: 16 }),
    sc: H('Boom bap', 'Scratch « fresh »', 'scratch', { pat: 1, tone: 210, speed: 1.1, length: .55 }),
    v: H('Boom bap', 'Voix « Yeah »', 'vox', { word: 1, pitch: 120, length: 1, rasp: .5, crowd: 0 })
  };
  // Trap nocturne
  const T = {
    e1: H('Trap', '808 Do', 'bass', { wave: 3, note: 36, decay: 1.8, drive: .7, glide: 0, cutoff: 900, reso: 1, env: 0 }),
    e2: H('Trap', '808 Ré#', 'bass', { wave: 3, note: 39, decay: 1.8, drive: .7, glide: 0, cutoff: 900, reso: 1, env: 0 }),
    e3: H('Trap', '808 Fa', 'bass', { wave: 3, note: 41, decay: 1.8, drive: .7, glide: 0, cutoff: 900, reso: 1, env: 0 }),
    e4: H('Trap', '808 Sol', 'bass', { wave: 3, note: 43, decay: 1.6, drive: .7, glide: 0, cutoff: 900, reso: 1, env: 0 }),
    k: H('Trap', 'Kick punchy', 'kick', { freq: 50, punch: 5.5, pdecay: .025, decay: .3, click: .8, drive: .45 }),
    s: H('Trap', 'Snare sèche', 'snare', { tone: 250, body: .3, decay: .16, snap: 5600, noise: 1 }),
    c: H('Trap', 'Clap large', 'clap', { decay: .3, tone: 1500, spread: .008 }),
    h: H('Trap', 'Charley', 'hat', { decay: .03, tone: 10000, metal: .6 }),
    h2: H('Trap', 'Charley roulé', 'hat', { decay: .018, tone: 11000, metal: .55 }),
    o: H('Trap', 'Charley ouvert', 'hat', { decay: .3, tone: 9000, metal: .55 }),
    p: H('Trap', 'Perc bois', 'perc', { kind: 2, pitch: 5, decay: .6 }),
    gl: H('Trap', '808 glissée', 'bass', { wave: 3, note: 36, decay: 2, drive: .7, glide: 7, gtime: .12, cutoff: 900, reso: 1, env: 0 }),
    bl: H('Trap', 'Cloche sombre', 'synth', { wave: 3, note: 75, chord: 0, attack: .002, length: .04, release: 1.2, cutoff: 6000, reso: 1, detune: 0 }),
    v: H('Trap', 'Foule « Hey »', 'vox', { word: 0, pitch: 140, length: 1, rasp: .4, crowd: .8 }),
    ri: H('Trap', 'Montée', 'riser', { dir: 0, length: 2, start: 300, end: 9000, tone: .3 }),
    im: H('Trap', 'Impact 808', 'impact', { length: 2.2, freq: 38, noise: .6 })
  };
  // Lo-fi cassette
  const L = {
    k: H('Lo-fi', 'Kick feutré', 'kick', { freq: 56, punch: 1.8, pdecay: .05, decay: .32, click: .05, drive: .6 }),
    s: H('Lo-fi', 'Snare cassette', 'snare', { tone: 170, body: .6, decay: .25, snap: 1500, noise: .55 }),
    rim: H('Lo-fi', 'Rim doux', 'perc', { kind: 0, pitch: -5, decay: .7 }),
    h: H('Lo-fi', 'Charley sourd', 'hat', { decay: .05, tone: 4200, metal: .25 }),
    sh: H('Lo-fi', 'Shaker', 'perc', { kind: 4, pitch: -6, decay: 1.4 }),
    o: H('Lo-fi', 'Charley ouvert sourd', 'hat', { decay: .35, tone: 4500, metal: .3 }),
    cr: H('Lo-fi', 'Souffle vinyle', 'amb', { kind: AMBN.indexOf('Craquement vinyle'), length: 4, tone: .3, density: .5 }),
    rn: H('Lo-fi', 'Pluie à la fenêtre', 'amb', { kind: AMBN.indexOf('Pluie'), length: 4, tone: .3, density: .4 }),
    c1: H('Lo-fi', 'Rhodes Fa maj7', 'epiano', { note: 53, chord: 5, bright: .3, decay: 2.8, trem: .4, wow: .7 }),
    c2: H('Lo-fi', 'Rhodes Mi m7', 'epiano', { note: 52, chord: 4, bright: .3, decay: 2.8, trem: .4, wow: .7 }),
    c3: H('Lo-fi', 'Rhodes Ré m9', 'epiano', { note: 50, chord: 7, bright: .3, decay: 2.8, trem: .4, wow: .7 }),
    c4: H('Lo-fi', 'Rhodes Do maj7', 'epiano', { note: 48, chord: 5, bright: .3, decay: 2.8, trem: .4, wow: .7 }),
    b1: H('Lo-fi', 'Basse ronde Fa', 'bass', { wave: 0, note: 41, cutoff: 600, reso: 1, env: 0, decay: .9, drive: .3, glide: 0 }),
    b2: H('Lo-fi', 'Basse ronde Do', 'bass', { wave: 0, note: 36, cutoff: 600, reso: 1, env: 0, decay: .9, drive: .3, glide: 0 }),
    g: H('Lo-fi', 'Guitare étouffée', 'guitar', { note: 57, chord: 5, bright: .35, decay: 1.6, mute: .6, strum: .02, drive: 0 }),
    vs: H('Lo-fi', 'Arrêt cassette', 'vinylstop', { length: 1.4 })
  };
  // Drill UK
  const R = {
    up: H('Drill', '808 glisse vers le haut', 'bass', { wave: 3, note: 41, decay: 1.4, drive: .65, glide: -5, gtime: .14, cutoff: 900, reso: 1, env: 0 }),
    dn: H('Drill', '808 glisse vers le bas', 'bass', { wave: 3, note: 34, decay: 1.6, drive: .65, glide: 7, gtime: .16, cutoff: 900, reso: 1, env: 0 }),
    e1: H('Drill', '808 Fa#', 'bass', { wave: 3, note: 42, decay: 1.3, drive: .65, glide: 0, cutoff: 900, reso: 1, env: 0 }),
    e2: H('Drill', '808 Do#', 'bass', { wave: 3, note: 37, decay: 1.5, drive: .65, glide: 0, cutoff: 900, reso: 1, env: 0 }),
    k: H('Drill', 'Kick sec', 'kick', { freq: 55, punch: 4.5, pdecay: .02, decay: .2, click: .9, drive: .35 }),
    s: H('Drill', 'Snare drill', 'snare', { tone: 260, body: .4, decay: .14, snap: 6200, noise: .95 }),
    rim: H('Drill', 'Rim', 'perc', { kind: 0, pitch: 2, decay: .7 }),
    h: H('Drill', 'Charley', 'hat', { decay: .028, tone: 9800, metal: .6 }),
    o: H('Drill', 'Charley ouvert', 'hat', { decay: .25, tone: 9000, metal: .6 }),
    p: H('Drill', 'Perc conga', 'perc', { kind: 3, pitch: 7, decay: .5 }),
    pad: H('Drill', 'Cordes sombres', 'synth', { wave: 0, note: 54, chord: 2, attack: .3, length: 1, release: 1, cutoff: 1200, reso: 1, detune: 25 }),
    bl: H('Drill', 'Cloche glaciale', 'synth', { wave: 3, note: 78, chord: 0, attack: .001, length: .03, release: .9, cutoff: 9000, reso: 1, detune: 0 }),
    v: H('Drill', 'Voix « Uh »', 'vox', { word: 2, pitch: 95, length: 1, rasp: .7, crowd: 0 }),
    sh: H('Drill', 'Voix « Chut »', 'vox', { word: 7, pitch: 150, length: 1, rasp: .2, crowd: 0 }),
    ri: H('Drill', 'Souffle montant', 'riser', { dir: 0, length: 1.5, start: 400, end: 7000, tone: 0 }),
    al: H('Drill', 'Alarme', 'siren', { kind: 2, freq: 800, rate: 2.5, length: 1.5 })
  };
  // G-funk West
  const G = {
    k: H('G-funk', 'Kick rond', 'kick', { freq: 50, punch: 2.8, pdecay: .05, decay: .55, click: .25, drive: .25 }),
    s: H('G-funk', 'Snare grasse', 'snare', { tone: 180, body: .7, decay: .28, snap: 2600, noise: .7 }),
    c: H('G-funk', 'Clap', 'clap', { decay: .25, tone: 1300, spread: .012 }),
    h: H('G-funk', 'Charley', 'hat', { decay: .045, tone: 8000, metal: .45 }),
    o: H('G-funk', 'Charley ouvert', 'hat', { decay: .4, tone: 7500, metal: .45 }),
    t: H('G-funk', 'Tambourin', 'hat', { decay: .2, tone: 10500, metal: .9 }),
    b1: H('G-funk', 'Basse synthé Sol', 'bass', { wave: 2, note: 31, cutoff: 500, reso: 2.5, env: .5, decay: .6, drive: .35, glide: 2, gtime: .05 }),
    b2: H('G-funk', 'Basse synthé Do', 'bass', { wave: 2, note: 36, cutoff: 500, reso: 2.5, env: .5, decay: .6, drive: .35, glide: 2, gtime: .05 }),
    l1: H('G-funk', 'Lead sifflé Sol', 'lead', { wave: 0, note: 79, glide: -5, gtime: .12, length: .9, vib: .6 }),
    l2: H('G-funk', 'Lead sifflé Ré', 'lead', { wave: 0, note: 86, glide: -3, gtime: .1, length: .6, vib: .6 }),
    ep: H('G-funk', 'Piano électrique Do 9', 'epiano', { note: 48, chord: 3, bright: .5, decay: 2.2, trem: .5, wow: 0 }),
    pd: H('G-funk', 'Nappe chaude', 'synth', { wave: 0, note: 55, chord: 4, attack: .4, length: 1.2, release: 1, cutoff: 1800, reso: 1, detune: 18 }),
    v: H('G-funk', 'Voix « Yeah »', 'vox', { word: 1, pitch: 105, length: 1.3, rasp: .3, crowd: .3 }),
    br: H('G-funk', 'Cuivres funky', 'brass', { note: 67, chord: 3, length: .12, bright: .8, fall: 0, detune: 12 }),
    sy: H('G-funk', 'Accord synthé', 'synth', { wave: 1, note: 55, chord: 4, attack: .005, length: .2, release: .3, cutoff: 2000, reso: 2, detune: 10 }),
    w: H('G-funk', 'Voix « Wouh »', 'vox', { word: 6, pitch: 180, length: 1, rasp: .2, crowd: .5 })
  };

  // ---------- Kits d'origine (pad 1 = en bas à gauche)
  const KITS = [
    { id: 'k-acoustique', name: 'Batterie acoustique', folder: 'Batterie', bpm: 100, swing: 8,
      pads: [kick, kick2, sn, sn2, hh, oh, ph, clap, t3, t2, t1, rim, crash, ride, shk, tamb],
      pats: [{ 1: 'x.....x...x.....', 3: '....x.......x...', 5: 'x.x.x.x.x.x.x...', 6: '..............x.' },
             { 1: 'x.....x...x.x...', 3: '....x.......x.xx', 5: 'x.x.x.x.x.x.....', 9: '..............x.', 10: '.............x..', 11: '............x...', 13: 'x...............' }] },
    { id: 'k-boombap', name: 'Boom bap', folder: 'Hip-hop', bpm: 90, swing: 28,
      pads: [bbk, lfk, bbs, clap, hh, oh, rim2, shk, e808[0], e808[2], lofi, lofi2, stab, dj[0], crk, dj[4]],
      pats: [{ 1: 'x......x..x.....', 3: '....x.......x...', 5: 'x.x.x.x.x.x.x.x.', 9: 'x......x..x.....', 11: 'x...............', 12: '........x.......', 15: 'x...............' },
             { 1: 'x......x..x..x..', 3: '....x.......x...', 4: '............x...', 5: 'x.x.x.x.x.x.x.x.', 9: 'x......x..x.....', 13: 'x.....x.........', 14: '..........x.....' }] },
    { id: 'k-trap', name: 'Trap 808', folder: 'Hip-hop', bpm: 140, swing: 0,
      pads: [e808[0], e808[1], e808[2], e808[3], tpk, tps, tpc, tph, tpo, wood, rim, e808g, dj[8], dj[10], dj[12], dj[4]],
      pats: [{ 1: 'x.........x.....', 3: '......x.........', 5: 'x.........x.....', 6: '........x.......', 7: '........x.......', 8: 'x.x.x.x.x.xxx.x.', 9: '..............x.' },
             { 4: 'x.........x.....', 2: '......x.........', 5: 'x.........x..x..', 6: '........x.......', 7: '........x.....x.', 8: 'xxx.x.x.xxxxx.x.', 10: '...x.......x....' }] },
    { id: 'k-basse', name: 'Basses', folder: 'Mélodique', bpm: 100, swing: 10,
      pads: bassPads, pats: [{ 1: 'x.....x.........', 4: '...x......x.....', 5: '........x.......', 6: '..............x.' }] },
    { id: 'k-piano', name: 'Piano', folder: 'Mélodique', bpm: 85, swing: 15,
      pads: pianoPads, pats: [{ 13: 'x...............', 14: '........x.......' }, { 15: 'x...............', 16: '........x.......' }] },
    { id: 'k-guitare', name: 'Guitare', folder: 'Mélodique', bpm: 95, swing: 10,
      pads: gPads, pats: [{ 13: 'x.......x.......', 14: '....x.......x...' }, { 15: 'x.......x.......', 16: '....x.......x...' }] },
    { id: 'k-dj', name: 'DJ & effets', folder: 'Effets', bpm: 95, swing: 15,
      pads: dj, pats: [{ 1: 'x.......x.......', 2: '....x.......x...', 5: '..............x.' }] },
    { id: 'k-ambiance', name: 'Ambiances du quotidien', folder: 'Effets', bpm: 90, swing: 0,
      pads: amb, pats: [{ 1: 'x...............' }] },
    // ---- Librairies hip-hop
    { id: 'k-hh-boombap94', name: 'Boom bap 94', folder: 'Librairies hip-hop', bpm: 90, swing: 32,
      pads: [B.k, B.k2, B.s, B.rim, B.h, B.o, B.sh, B.cl, B.b1, B.b2, B.b3, B.hs, B.ep, B.hf, B.sc, B.v],
      pats: [{ 1: 'x.........x.....', 2: '.......x......x.', 3: '....x.......x...', 5: 'x.x.x.x.x.x.x...', 6: '..............x.', 9: 'x.........x.....', 10: '......x.........', 13: 'x...............' },
             { 1: 'x.........x..x..', 2: '.......x........', 3: '....x.......x...', 4: '...............x', 5: 'x.x.x.x.x.x.x.x.', 7: '.x.x.x.x.x.x.x.x', 9: 'x.........x.....', 11: '......x......x..', 12: '..x.........x...' },
             { 1: 'x.........x.....', 3: '....x.......x...', 8: '....x.......x...', 5: 'x.x.x.x.x.x.x.x.', 14: 'x...............', 15: '........x.......', 16: '............x...' }] },
    { id: 'k-hh-trap', name: 'Trap nocturne', folder: 'Librairies hip-hop', bpm: 140, swing: 0,
      pads: [T.e1, T.e2, T.e3, T.e4, T.k, T.s, T.c, T.h, T.h2, T.o, T.p, T.gl, T.bl, T.v, T.ri, T.im],
      pats: [{ 1: 'x.........x.....', 5: 'x.........x.....', 7: '........x.......', 8: 'x.x.x.x.x.x.x.x.', 13: 'x.....x.....x...' },
             { 1: 'x.........x.....', 3: '......x.........', 5: 'x.........x..x..', 6: '........x.......', 7: '........x.......', 8: 'x.x.x.x.x...x.x.', 9: '..........xx....', 10: '..............x.', 11: '...x.......x....', 13: 'x.....x.....x...' },
             { 12: 'x.........x.....', 5: 'x.........x.....', 7: '........x.......', 8: 'x.xxx.x.x.xxx.xx', 14: '........x.......', 15: 'x...............' }] },
    { id: 'k-hh-lofi', name: 'Lo-fi cassette', folder: 'Librairies hip-hop', bpm: 78, swing: 40,
      pads: [L.k, L.s, L.rim, L.h, L.sh, L.o, L.cr, L.rn, L.c1, L.c2, L.c3, L.c4, L.b1, L.b2, L.g, L.vs],
      pats: [{ 1: 'x......x..x.....', 2: '....x.......x...', 4: 'x.x.x.x.x.x.x.x.', 7: 'x...............', 9: 'x...............', 10: '........x.......', 13: 'x.........x.....', 14: '........x.......' },
             { 1: 'x......x..x.....', 2: '....x.......x...', 3: '..............x.', 4: 'x.x.x.x.x.x.x.x.', 5: '.x.x.x.x.x.x.x.x', 7: 'x...............', 11: 'x...............', 12: '........x.......', 13: '..........x.....', 14: 'x.......x.......' }] },
    { id: 'k-hh-drill', name: 'Drill UK', folder: 'Librairies hip-hop', bpm: 142, swing: 0,
      pads: [R.up, R.dn, R.e1, R.e2, R.k, R.s, R.rim, R.h, R.o, R.p, R.pad, R.bl, R.v, R.sh, R.ri, R.al],
      pats: [{ 1: '......x.........', 2: '..........x.....', 4: 'x...............', 5: 'x.........x.....', 6: '........x.......', 8: 'x..x..x.x..x.x..', 11: 'x...............', 12: '...x......x.....' },
             { 1: '.......x........', 3: '...x............', 4: 'x...........x...', 5: 'x..x......x.....', 6: '........x.......', 7: '.............x..', 8: 'x..x..x.x.xx..x.', 10: '.....x.........x', 11: 'x...............', 13: '..............x.' }] },
    { id: 'k-hh-gfunk', name: 'G-funk West', folder: 'Librairies hip-hop', bpm: 92, swing: 22,
      pads: [G.k, G.s, G.c, G.h, G.o, G.t, G.b1, G.b2, G.l1, G.l2, G.ep, G.pd, G.v, G.br, G.sy, G.w],
      pats: [{ 1: 'x......x..x.....', 2: '....x.......x...', 3: '....x.......x...', 4: 'x.x.x.x.x.x.x.x.', 6: '....x.......x...', 7: 'x......x........', 8: '..........x...x.', 11: 'x...............', 12: '........x.......' },
             { 1: 'x......x..x.....', 2: '....x.......x...', 3: '....x.......x...', 4: 'x.x.x.x.x.x.x...', 5: '..............x.', 7: 'x......x........', 8: '..........x...x.', 9: 'x...............', 10: '........x.......', 11: 'x...............', 14: '......x.....x...' }] }
  ];

  // ---------- Librairies par style : électro, monde, cinéma & jeu
  // K(catégorie, dossier, id, nom du kit, préfixe, bpm, swing, 16 sons [nom, gen, réglages], rythmes)
  // Volume de départ par instrument, pour que les kits soient équilibrés
  const VOL = { kick: .95, snare: .8, clap: .85, hat: .5, tom: .8, perc: .7, bass: .7, piano: .8, guitar: .8, synth: .5, vox: .5, brass: .4, epiano: .7, lead: .35, organ: .45, strings: .55, mallet: .75, chip: .4, dub: .6, riser: .6, impact: .7 };
  const K = (cat, folder, id, name, style, bpm, swing, sounds, pats) =>
    KITS.push({ id: 'k-' + id, name, folder, bpm, swing, pads: sounds.map(([n, g, p]) => D(cat, style + ' · ' + n, g, p)), vols: sounds.map(s => VOL[s[1]] || .8), pats });
  const FE = 'Librairies électro', FM = 'Librairies monde & groove', FC = 'Librairies cinéma & jeu';
  const kck = (freq, punch, pdecay, decay, click, drive) => ({ freq, punch, pdecay, decay, click, drive });
  const snr = (tone, body, decay, snap, noise) => ({ tone, body, decay, snap, noise });
  const hat = (decay, tone, metal) => ({ decay, tone, metal });
  const prc = (kind, pitch, decay) => ({ kind, pitch, decay });
  const bas = (wave, note, cutoff, reso, env, decay, drive, glide = 0, gtime = .07) => ({ wave, note, cutoff, reso, env, decay, drive, glide, gtime });
  const syn = (wave, note, chord, attack, length, release, cutoff, reso, detune) => ({ wave, note, chord, attack, length, release, cutoff, reso, detune });
  const str = (kind, note, chord, attack, length, release, bright, trem = 0) => ({ kind, note, chord, attack, length, release, bright, trem });
  const org = (note, chord, length, bright, perc, spin, drive) => ({ note, chord, length, bright, perc, spin, drive });
  const mal = (kind, note, chord, decay, hard, trem = 0) => ({ kind, note, chord, decay, hard, trem });
  const chp = (wave, note, arp, rate, sweep, length, hold) => ({ wave, note, arp, rate, sweep, length, hold });

  K('Électro', FE, 'el-house', 'House de Chicago', 'House', 124, 14, [
    ['Kick rond', 'kick', kck(52, 4, .035, .38, .4, .3)], ['Clap de club', 'clap', { decay: .24, tone: 1300, spread: .01 }], ['Charley fermé', 'hat', hat(.04, 9000, .5)], ['Charley ouvert', 'hat', hat(.26, 8500, .5)],
    ['Snare légère', 'snare', snr(210, .45, .18, 4200, .8)], ['Shaker', 'perc', prc(4, 2, 1)], ['Rim', 'perc', prc(0, 3, .8)], ['Conga', 'perc', prc(3, 2, .8)],
    ['Basse La', 'bass', bas(4, 33, 420, 2, .6, .35, .25)], ['Basse Do', 'bass', bas(4, 36, 420, 2, .6, .35, .25)], ['Basse Sol', 'bass', bas(4, 31, 420, 2, .6, .35, .25)], ['Orgue La m7', 'organ', org(57, 4, .16, .5, .7, .3, .2)],
    ['Piano La m7', 'piano', { note: 57, chord: 4, bright: .85, decay: 1.3, hammer: .5 }], ['Piano Fa maj7', 'piano', { note: 53, chord: 5, bright: .85, decay: 1.3, hammer: .5 }], ['Violons disco', 'strings', str(0, 69, 2, .05, .5, .4, .7)], ['Voix « Ah »', 'vox', { word: 5, pitch: 220, length: 1, rasp: .1, crowd: .4 }]],
    [{ 1: 'x...x...x...x...', 2: '....x.......x...', 3: 'x.x.x.x.x.x.x.x.', 4: '..x...x...x...x.', 9: 'x..x......x.....', 10: '......x.......x.', 13: 'x..x..x...x..x..' },
     { 1: 'x...x...x...x...', 2: '....x.......x...', 4: '..x...x...x...x.', 6: 'x.xxx.xxx.xxx.xx', 8: '...x..x....x..x.', 9: 'x..x......x.....', 11: '......x.......x.', 12: 'x..x..x.........', 14: '........x..x..x.' },
     { 1: 'x...x...x...x...', 2: '....x.......x..x', 3: 'xxxxxxxxxxxxxxxx', 4: '..x...x...x...x.', 7: '...x..x...x.....', 9: 'x..x..x...x..x..', 15: 'x...............', 16: '........x.......' }]);

  K('Électro', FE, 'el-techno', 'Techno d\'entrepôt', 'Techno', 132, 0, [
    ['Kick martelé', 'kick', kck(48, 5, .03, .36, .6, .75)], ['Grondement', 'bass', bas(0, 29, 300, 1, 0, .5, .7)], ['Clap brut', 'clap', { decay: .18, tone: 1700, spread: .008 }], ['Charley ouvert', 'hat', hat(.2, 9500, .7)],
    ['Charley fin', 'hat', hat(.025, 11000, .7)], ['Ride', 'hat', hat(.7, 9500, .9)], ['Rim métallique', 'perc', prc(0, 7, .6)], ['Tom sourd', 'tom', { freq: 90, decay: .3, pdrop: .5, noise: .1 }],
    ['Acide La', 'bass', bas(1, 33, 260, 7.5, .9, .28, .6)], ['Acide Do', 'bass', bas(1, 36, 260, 7.5, .9, .28, .6)], ['Acide La glissé', 'bass', bas(1, 45, 300, 7.5, .9, .35, .6, -12, .05)], ['Stab sombre', 'synth', syn(0, 57, 2, .003, .06, .35, 1400, 4, 18)],
    ['Stab dub', 'dub', { src: 2, note: 57, time: .34, fb: .62, dark: .6 }], ['Bip', 'synth', syn(3, 81, 0, .002, .05, .06, 12000, 1, 0)], ['Montée', 'riser', { dir: 0, length: 3.6, start: 300, end: 10000, tone: .15 }], ['Impact', 'impact', { length: 3, freq: 40, noise: .7 }]],
    [{ 1: 'x...x...x...x...', 2: '..x...x...x...x.', 4: '..x...x...x...x.', 5: 'xxxxxxxxxxxxxxxx', 9: 'x..x..x...x..x..', 10: '........x.......', 11: '..............x.' },
     { 1: 'x...x...x...x...', 2: '..xx..xx..xx..xx', 3: '....x.......x...', 4: '..x...x...x...x.', 6: 'x...x...x...x...', 7: '...x..x....x..x.', 12: '...x......x.....', 14: '.....x.......x..' },
     { 1: 'x...x...x...x...', 2: '..x...x...x...x.', 5: '..x...x...x...x.', 8: '...x......x..x..', 13: 'x...............', 9: 'x.xx..x.x.xx..x.', 11: '....x.......x...' }]);

  K('Électro', FE, 'el-dnb', 'Drum & bass', 'DnB', 174, 0, [
    ['Kick sec', 'kick', kck(58, 4.5, .02, .22, .8, .4)], ['Snare percutante', 'snare', snr(205, .7, .2, 4200, .95)], ['Snare fantôme', 'snare', snr(230, .4, .08, 3600, .5)], ['Charley', 'hat', hat(.04, 8500, .45)],
    ['Charley ouvert', 'hat', hat(.25, 8000, .5)], ['Ride', 'hat', hat(.6, 9000, .85)], ['Shaker', 'perc', prc(4, 4, .8)], ['Crash', 'hat', hat(1.8, 5500, .5)],
    ['Reese Fa', 'synth', syn(0, 29, 0, .02, .7, .2, 700, 1.5, 32)], ['Reese Ré#', 'synth', syn(0, 27, 0, .02, .7, .2, 700, 1.5, 32)], ['Sub Fa', 'bass', bas(0, 29, 300, 1, 0, .8, .2)], ['Basse qui grogne', 'bass', bas(2, 29, 500, 6, .7, .45, .8, 5, .08)],
    ['Nappe liquide', 'strings', str(3, 53, 7, .4, 1.6, 1.2, .5)], ['Rhodes Fa m9', 'epiano', { note: 53, chord: 7, bright: .4, decay: 2.2, trem: .4, wow: 0 }], ['Voix « Hey »', 'vox', { word: 0, pitch: 170, length: .8, rasp: .3, crowd: .3 }], ['Montée', 'riser', { dir: 0, length: 2.7, start: 400, end: 11000, tone: .3 }]],
    [{ 1: 'x.........x.....', 2: '....x.......x...', 3: '.......x.x.....x', 4: 'x.x.x.x.x.x.x.x.', 9: 'x...............', 10: '..........x.....' },
     { 1: 'x.........x.....', 2: '....x.......x...', 3: '.......x.x......', 6: 'x.x.x.x.x.x.x.x.', 7: '.x.x.x.x.x.x.x.x', 11: 'x.........x.....', 14: 'x.......x.......' },
     { 1: 'x.x.......xx....', 2: '....x.......x..x', 3: '.......x.x......', 4: 'x.x.x.x.x.x.x...', 5: '..............x.', 12: 'x..x..x...x.....', 8: 'x...............' }]);

  K('Électro', FE, 'el-synthwave', 'Synthwave 80', 'Synthwave', 100, 0, [
    ['Kick 80', 'kick', kck(54, 3.5, .03, .32, .55, .25)], ['Snare géante', 'snare', snr(170, .7, .5, 2800, 1)], ['Charley', 'hat', hat(.045, 8000, .6)], ['Charley ouvert', 'hat', hat(.3, 7800, .6)],
    ['Tom électronique aigu', 'tom', { freq: 210, decay: .45, pdrop: 1, noise: .25 }], ['Tom électronique grave', 'tom', { freq: 110, decay: .6, pdrop: 1, noise: .25 }], ['Clap', 'clap', { decay: .35, tone: 1200, spread: .012 }], ['Cloche 80', 'perc', prc(1, 0, 1)],
    ['Basse La', 'bass', bas(1, 33, 500, 2.5, .5, .22, .3)], ['Basse Fa', 'bass', bas(1, 29, 500, 2.5, .5, .22, .3)], ['Basse Sol', 'bass', bas(1, 31, 500, 2.5, .5, .22, .3)], ['Nappe La mineur', 'synth', syn(0, 57, 2, .25, 1.6, 1, 2200, 1, 20)],
    ['Nappe Fa majeur', 'synth', syn(0, 53, 1, .25, 1.6, 1, 2200, 1, 20)], ['Lead Mi', 'lead', { wave: 2, note: 76, glide: -2, gtime: .06, length: .7, vib: .7 }], ['Lead Do', 'lead', { wave: 2, note: 72, glide: 0, gtime: .06, length: .5, vib: .7 }], ['Cloche de verre', 'epiano', { note: 81, chord: 0, bright: .9, decay: 1.8, trem: 0, wow: 0 }]],
    [{ 1: 'x.......x.......', 2: '....x.......x...', 3: 'x.x.x.x.x.x.x.x.', 9: 'x.xxx.xxx.xxx.xx', 12: 'x...............' },
     { 1: 'x.....x.x.......', 2: '....x.......x...', 3: 'x.x.x.x.x.x.x...', 4: '..............x.', 10: 'x.xxx.xxx.xxx.xx', 13: 'x...............', 14: 'x...............', 15: '......x.........' },
     { 1: 'x.......x.......', 2: '....x.......x...', 5: '..........x.....', 6: '.............xx.', 11: 'x.xxx.xxx.xxx.xx', 16: 'x..x..x..x..x...' }]);

  K('Monde', FM, 'mo-reggae', 'Reggae dub', 'Reggae', 75, 18, [
    ['Kick one drop', 'kick', kck(55, 2.5, .04, .42, .25, .3)], ['Rimshot', 'perc', prc(0, -1, 1.2)], ['Snare roots', 'snare', snr(230, .6, .2, 2800, .6)], ['Charley', 'hat', hat(.05, 7500, .4)],
    ['Charley ouvert', 'hat', hat(.3, 7000, .45)], ['Timbale', 'perc', prc(11, 0, 1)], ['Tambourin', 'hat', hat(.18, 10500, .9)], ['Rim écho', 'dub', { src: 0, note: 60, time: .3, fb: .68, dark: .5 }],
    ['Basse La', 'bass', bas(0, 33, 400, 1, 0, .7, .25)], ['Basse Do', 'bass', bas(0, 36, 400, 1, 0, .6, .25)], ['Basse Mi', 'bass', bas(0, 28, 400, 1, 0, .7, .25)], ['Skank guitare La m', 'guitar', { note: 57, chord: 2, bright: .7, decay: .8, mute: .65, strum: .006, drive: 0 }],
    ['Orgue bubble La m', 'organ', org(57, 2, .09, .25, .3, .3, .15)], ['Orgue bubble Sol', 'organ', org(55, 1, .09, .25, .3, .3, .15)], ['Mélodica écho', 'dub', { src: 5, note: 64, time: .4, fb: .55, dark: .5 }], ['Sirène dub', 'dub', { src: 3, note: 60, time: .3, fb: .7, dark: .4 }]],
    [{ 1: '........x.......', 2: '........x.......', 4: 'x.x.x.x.x.x.x.x.', 12: '....x.......x...', 9: 'x..x......x.....', 10: '......x.........', 13: '..x...x...x...x.' },
     { 1: 'x...x...x...x...', 3: '........x.......', 4: 'x.x.x.x.x.x.x...', 5: '..............x.', 12: '....x.......x...', 9: 'x..x............', 11: '........x..x....', 14: '..x...x...x...x.', 6: '.............xxx' },
     { 1: '........x.......', 8: '........x.......', 4: 'x.x.x.x.x.x.x.x.', 9: 'x..x......x.....', 15: 'x...............', 16: '............x...' }]);

  K('Monde', FM, 'mo-funk', 'Funk & disco', 'Funk', 110, 12, [
    ['Kick serré', 'kick', kck(62, 2.8, .025, .24, .5, .2)], ['Snare qui claque', 'snare', snr(220, .7, .18, 3400, .75)], ['Snare fantôme', 'snare', snr(210, .4, .07, 3000, .4)], ['Charley', 'hat', hat(.04, 8200, .4)],
    ['Charley ouvert', 'hat', hat(.22, 7800, .45)], ['Tambourin', 'hat', hat(.16, 10500, .9)], ['Cloche', 'perc', prc(1, 1, .8)], ['Conga', 'perc', prc(3, 0, 1)],
    ['Basse slap Mi', 'bass', bas(4, 28, 700, 3, 1, .4, .35)], ['Basse slap octave', 'bass', bas(4, 40, 1100, 3.5, 1, .22, .4)], ['Basse slap Sol', 'bass', bas(4, 31, 700, 3, 1, .35, .35)], ['Guitare wah Mi 7', 'guitar', { note: 52, chord: 4, bright: .8, decay: .6, mute: .5, strum: .005, drive: 0 }],
    ['Clavinet Mi', 'guitar', { note: 52, chord: 0, bright: 1, decay: .5, mute: .3, strum: 0, drive: .3 }], ['Cuivres Mi 7', 'brass', { note: 64, chord: 3, length: .12, bright: .85, fall: 0, detune: 12 }], ['Cuivres qui montent', 'brass', { note: 67, chord: 3, length: .45, bright: .8, fall: 3, detune: 14 }], ['Violons disco', 'strings', str(0, 76, 0, .04, .35, .3, .8)]],
    [{ 1: 'x.x.......x..x..', 2: '....x.......x...', 3: '.......x.x.....x', 4: 'x.xxx.xxx.xxx.x.', 9: 'x.x.....x.......', 10: '...x......x.....', 11: '.............x..', 12: '..x..x....x..x..' },
     { 1: 'x...x...x...x...', 2: '....x.......x...', 5: '..x...x...x...x.', 6: 'x.x.x.x.x.x.x.x.', 9: 'x...x...x...x...', 10: '..x...x...x...x.', 16: 'x.....x.........', 14: '............x.x.' },
     { 1: 'x.x.......x..x..', 2: '....x.......x...', 4: 'xxxxxxxxxxxxxxxx', 7: 'x...x...x...x...', 8: '...x..xx...x..xx', 9: 'x.x.....x.......', 13: '...x.xx....x.xx.', 14: 'x...............', 15: '........x.......' }]);

  K('Monde', FM, 'mo-afro', 'Afro & amapiano', 'Afro', 112, 16, [
    ['Kick feutré', 'kick', kck(50, 2.5, .04, .35, .2, .2)], ['Rim', 'perc', prc(0, 0, 1)], ['Shaker', 'perc', prc(4, 0, 1.2)], ['Charley', 'hat', hat(.035, 8800, .4)],
    ['Djembé grave', 'perc', prc(7, 0, 1)], ['Djembé claqué', 'perc', prc(8, 0, 1)], ['Agogo grave', 'perc', prc(12, 0, 1)], ['Agogo aigu', 'perc', prc(12, 5, 1)],
    ['Log drum La', 'bass', bas(0, 33, 500, 1, 0, .55, .55, 12, .03)], ['Log drum Do', 'bass', bas(0, 36, 500, 1, 0, .5, .55, 12, .03)], ['Log drum glissé', 'bass', bas(0, 40, 500, 1, 0, .6, .55, -7, .08)], ['Kalimba La', 'mallet', mal(2, 69, 0, 1.2, .5)],
    ['Kalimba Do', 'mallet', mal(2, 72, 0, 1.2, .5)], ['Kalimba Mi', 'mallet', mal(2, 76, 0, 1.2, .5)], ['Rhodes La m9', 'epiano', { note: 57, chord: 7, bright: .35, decay: 2.2, trem: .3, wow: 0 }], ['Chœur « Ho »', 'vox', { word: 3, pitch: 150, length: 1.2, rasp: .2, crowd: 1 }]],
    [{ 1: 'x...x...x...x...', 2: '...x..x....x..x.', 3: 'x.xxx.xxx.xxx.xx', 9: '...x..x...x.....', 10: '.............x..', 15: 'x...............' },
     { 1: 'x.....x...x.....', 3: 'xxxxxxxxxxxxxxxx', 5: 'x.....x...x.....', 6: '...x....x...x.x.', 7: 'x..x......x.....', 8: '......x.....x...', 12: 'x.....x.........', 13: '...x......x.....', 14: '........x.....x.' },
     { 1: 'x...x...x...x...', 2: '....x..x....x...', 4: '..x...x...x...x.', 9: 'x..x............', 11: '......x...x.....', 10: '............xx..', 12: 'x..x..x..x..x.x.', 16: '........x.......' }]);

  K('Monde', FM, 'mo-latin', 'Reggaeton & latin', 'Latin', 94, 0, [
    ['Kick dembow', 'kick', kck(52, 4, .03, .34, .5, .45)], ['Snare dembow', 'snare', snr(230, .55, .13, 4000, .85)], ['Snare latine', 'snare', snr(300, .5, .1, 4500, .7)], ['Charley', 'hat', hat(.035, 9000, .5)],
    ['Güiro', 'perc', prc(9, 0, 1)], ['Timbale aiguë', 'perc', prc(11, 4, .9)], ['Timbale grave', 'perc', prc(11, -3, 1.1)], ['Conga', 'perc', prc(3, 0, 1)],
    ['808 La', 'bass', bas(3, 33, 900, 1, 0, .9, .5)], ['808 Fa', 'bass', bas(3, 29, 900, 1, 0, .9, .5)], ['808 Sol', 'bass', bas(3, 31, 900, 1, 0, .9, .5)], ['Pluck La m', 'synth', syn(2, 69, 2, .002, .05, .25, 4000, 1.5, 8)],
    ['Marimba La', 'mallet', mal(0, 69, 0, 1, .5)], ['Marimba Mi', 'mallet', mal(0, 76, 0, 1, .5)], ['Trompettes', 'brass', { note: 69, chord: 2, length: .2, bright: .9, fall: 2, detune: 10 }], ['Voix « Wouh »', 'vox', { word: 6, pitch: 210, length: .9, rasp: .2, crowd: .7 }]],
    [{ 1: 'x...x...x...x...', 2: '...x..x....x..x.', 4: 'x.x.x.x.x.x.x.x.', 9: 'x.......x.......', 12: 'x..x..x.x..x..x.' },
     { 1: 'x...x...x...x...', 2: '...x..x....x..x.', 5: 'x.......x.......', 10: 'x.......x.......', 13: 'x.....x..x......', 14: '...x........x...', 6: '..............xx' },
     { 1: 'x...x...x...x...', 3: '...x..x....x..x.', 4: 'xxxxxxxxxxxxxxxx', 8: '..x...xx..x...xx', 7: 'x...............', 11: 'x.......x.......', 15: 'x.....x.........', 16: '............x...' }]);

  K('Cinéma & jeu', FC, 'ci-orchestre', 'Orchestre épique', 'Orchestre', 90, 0, [
    ['Timbale Ré', 'tom', { freq: 73, decay: 1.2, pdrop: .15, noise: .3 }], ['Tambour géant', 'impact', { length: 1.6, freq: 50, noise: .25 }], ['Caisse militaire', 'snare', snr(210, .5, .16, 3800, .8)], ['Cymbale', 'hat', hat(3, 4500, .4)],
    ['Contrebasses Ré', 'strings', str(1, 38, 0, .03, .18, .15, .6)], ['Contrebasses Fa', 'strings', str(1, 41, 0, .03, .18, .15, .6)], ['Contrebasses La', 'strings', str(1, 45, 0, .03, .18, .15, .6)], ['Pizzicato Ré', 'strings', str(2, 62, 0, .005, .1, .1, .5)],
    ['Violons Ré mineur', 'strings', str(0, 62, 2, .25, 1.8, 1, .5)], ['Violons Si♭ majeur', 'strings', str(0, 58, 1, .25, 1.8, 1, .5)], ['Violons trémolo', 'strings', str(0, 74, 0, .2, 1.8, .6, .6, .9)], ['Chœur Ré mineur', 'strings', str(3, 62, 2, .4, 1.8, 1.2, .5)],
    ['Cuivres graves', 'brass', { note: 38, chord: 6, length: .9, bright: .5, fall: 0, detune: 14 }], ['Fanfare', 'brass', { note: 62, chord: 6, length: .35, bright: .8, fall: 0, detune: 10 }], ['Carillon', 'mallet', mal(5, 86, 0, 1.2, .5)], ['Montée de tension', 'riser', { dir: 0, length: 4, start: 200, end: 6000, tone: .5 }]],
    [{ 1: 'x.......x.......', 5: 'x.xxx.x.x.xxx.x.', 9: 'x...............', 2: 'x...............' },
     { 1: 'x.....x.x.....x.', 2: 'x.......x.......', 3: 'x..xx.x.x..xx.xx', 5: 'x.xxx.x.........', 6: '........x.xxx.x.', 12: 'x...............', 13: 'x...............', 14: '........x..x..x.' },
     { 8: 'x.....x...x.....', 10: 'x...............', 15: '....x.......x...', 7: 'x...x...x...x...' }]);

  K('Cinéma & jeu', FC, 'ci-8bit', 'Jeu vidéo 8-bit', '8-bit', 140, 0, [
    ['Kick', 'chip', chp(3, 52, 0, 20, -36, .16, .1)], ['Snare', 'chip', chp(4, 96, 0, 20, -12, .16, 0)], ['Charley', 'chip', chp(4, 108, 0, 20, 0, .05, 0)], ['Explosion', 'chip', chp(4, 72, 0, 20, -40, 1.1, .1)],
    ['Basse Do', 'chip', chp(3, 36, 0, 20, 0, .22, .7)], ['Basse Sol', 'chip', chp(3, 43, 0, 20, 0, .22, .7)], ['Basse La', 'chip', chp(3, 45, 0, 20, 0, .22, .7)], ['Arpège Do majeur', 'chip', chp(1, 72, 1, 24, 0, .5, .5)],
    ['Arpège La mineur', 'chip', chp(1, 69, 2, 24, 0, .5, .5)], ['Mélodie Do', 'chip', chp(2, 72, 0, 20, 0, .2, .4)], ['Mélodie Mi', 'chip', chp(2, 76, 0, 20, 0, .2, .4)], ['Mélodie Sol', 'chip', chp(2, 79, 0, 20, 0, .2, .4)],
    ['Pièce', 'chip', chp(2, 83, 4, 12, 0, .5, .15)], ['Saut', 'chip', chp(1, 60, 0, 20, 24, .2, .4)], ['Bonus', 'chip', chp(1, 67, 5, 14, 0, .7, .7)], ['Game over', 'chip', chp(2, 67, 3, 8, -24, 1.4, .5)]],
    [{ 1: 'x...x...x...x...', 2: '....x.......x...', 3: 'x.x.x.x.x.x.x.x.', 5: 'x.x...x.........', 6: '........x.x...x.', 8: 'x.......x.......', 10: 'x.....x.........', 11: '..x.......x.....', 12: '....x.......x...' },
     { 1: 'x.....x.x.......', 2: '....x.......x..x', 3: 'xxxxxxxxxxxxxxxx', 7: 'x.x...x.x.x...x.', 9: 'x.......x.......', 10: '..........x.....', 11: 'x.....x.........', 13: '............x...' }]);

  window.Catalog = { CATS, SOUNDS, BY, KITS };
})();
