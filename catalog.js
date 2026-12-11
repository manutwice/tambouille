/* Tambouille · bibliothèque d'origine : sons (recettes) et kits */
(function () {
  const CATS = ['Batterie', 'Hip-hop', 'Basse', 'Piano', 'Guitare', 'Synthé', 'DJ', 'Ambiance'];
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
      pads: amb, pats: [{ 1: 'x...............' }] }
  ];
  window.Catalog = { CATS, SOUNDS, BY, KITS };
})();
