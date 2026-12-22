/* Tambouille · application */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CC = { Batterie: '#ff6a4d', 'Hip-hop': '#f2b705', Basse: '#9b7bff', Piano: '#4fb3ff', Guitare: '#e98a3c', 'Synthé': '#ff5fa2', DJ: '#8fdc5a', 'Électro': '#5b8cff', Monde: '#e0653a', 'Cinéma & jeu': '#c46bff', Ambiance: '#33cfc0', Perso: '#c9b8d0' };
const CATS = [...Catalog.CATS, 'Perso'];
const PL = 'ABCD';
const ICO = {
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>'
};
const color = id => { const s = snd(id); return s ? (CC[s.cat] || CC.Perso) : '#8a7f8f'; };

/* ---------- Stockage (IndexedDB, avec repli en mémoire) */
const DB = {
  db: null, mem: { sounds: new Map(), kits: new Map(), meta: new Map() },
  open() {
    return new Promise(res => {
      try {
        const rq = indexedDB.open('tambouille', 1);
        rq.onupgradeneeded = () => { const d = rq.result; for (const s of ['sounds', 'kits', 'meta']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
        rq.onsuccess = () => { this.db = rq.result; res(); };
        rq.onerror = rq.onblocked = () => res();
      } catch (e) { res(); }
    });
  },
  all(st) {
    if (!this.db) return Promise.resolve([...this.mem[st].values()]);
    return new Promise(res => { try { const r = this.db.transaction(st).objectStore(st).getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); } catch (e) { res([]); } });
  },
  put(st, o) {
    this.mem[st].set(o.id, o);
    if (!this.db) return Promise.resolve();
    return new Promise(res => { try { const r = this.db.transaction(st, 'readwrite').objectStore(st).put(o); r.onsuccess = r.onerror = () => res(); } catch (e) { console.warn(e); res(); } });
  },
  del(st, id) {
    this.mem[st].delete(id);
    if (!this.db) return Promise.resolve();
    return new Promise(res => { try { const r = this.db.transaction(st, 'readwrite').objectStore(st).delete(id); r.onsuccess = r.onerror = () => res(); } catch (e) { res(); } });
  }
};

/* ---------- État */
const S = { kits: [], kit: null, user: new Map(), favs: new Set(), sel: 0, pat: 0, queued: null, playing: false, rec: false, metro: false, vol: .85, tab: 'steps', libTab: 'kits', cat: 'Tous', q: '' };
const short = s => s ? (s.builtin ? s.name.replace(/^[^·]+ · /, '') : s.name) : '';
const snd = id => id ? (Catalog.BY[id] || S.user.get(id)) : null;
const emptyPat = () => Array.from({ length: 16 }, () => new Array(16).fill(0));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function fromTemplate(t) {
  const pads = []; for (let i = 0; i < 16; i++) pads.push({ s: t.pads[i] || null, vol: (t.vols && t.vols[i]) || .8, pitch: 0 });
  const pats = [0, 1, 2, 3].map(i => { const m = emptyPat(), src = (t.pats || [])[i] || {}; for (const k in src) [...src[k]].forEach((c, j) => { if (c === 'x' && j < 16) m[k - 1][j] = 1; }); return m; });
  return { id: t.id, name: t.name, folder: t.folder, bpm: t.bpm, swing: t.swing, pads, pats, updated: Date.now() };
}
function savePrefs() { DB.put('meta', { id: 'prefs', vol: S.vol, metro: S.metro, kitId: S.kit && S.kit.id, favs: [...S.favs], seenKits: S.seenKits || Catalog.KITS.map(t => t.id) }); }
let saveT = 0;
function saveKit(now) { if (!S.kit) return; S.kit.updated = Date.now(); clearTimeout(saveT); const k = S.kit; saveT = setTimeout(() => DB.put('kits', k), now ? 0 : 300); askPersist(); }
let persistAsked = false;
function askPersist() { if (persistAsked) return; persistAsked = true; try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { } }

/* ---------- Audio */
let ac = null, master = null;
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
function audio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = new AC({ latencyHint: 'interactive' });
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -8; comp.knee.value = 6; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .15;
    master = ac.createGain(); master.gain.value = S.vol; master.connect(comp); comp.connect(ac.destination);
  }
  if (ac.state !== 'running') ac.resume().catch(() => { });
  return ac;
}
const raws = new Map(), bufs = new Map();
function rawOf(id) {
  if (raws.has(id)) return raws.get(id);
  const s = snd(id); if (!s) return null;
  let r;
  if (s.raw) r = { d: new Float32Array(s.data.slice ? s.data.slice(0) : s.data), sr: s.sr || 44100 };
  else r = { d: Synth.render(s.gen, s.p, s.seed), sr: Synth.SR };
  raws.set(id, r); return r;
}
function getBuf(id) {
  if (bufs.has(id)) return bufs.get(id);
  const r = rawOf(id); if (!r) return null;
  const a = audio(), b = a.createBuffer(1, r.d.length, r.sr);
  if (b.copyToChannel) b.copyToChannel(r.d, 0); else b.getChannelData(0).set(r.d);
  bufs.set(id, b); return b;
}
function forget(id) { raws.delete(id); bufs.delete(id); }
function prerender(ids) {
  const list = ids.filter(id => id && !raws.has(id)); if (!list.length) return;
  $('#kitFolder').textContent = 'Préparation des sons…';
  let i = 0;
  const step = () => { const t = performance.now(); while (i < list.length && performance.now() - t < 30) rawOf(list[i++]); if (i < list.length) setTimeout(step, 0); else renderHeader(); };
  setTimeout(step, 0);
}

const voices = {};
function playBuf(buf, o) {
  const a = audio(), at = Math.max(o.t || 0, a.currentTime), slot = o.slot;
  if (slot != null && voices[slot]) { const v = voices[slot]; try { v.g.gain.cancelScheduledValues(at); v.g.gain.setTargetAtTime(0, at, .006); v.src.stop(at + .05); } catch (e) { } }
  const src = a.createBufferSource(); src.buffer = buf; src.playbackRate.value = Math.pow(2, (o.pitch || 0) / 12);
  const g = a.createGain(); g.gain.value = o.vol == null ? .8 : o.vol;
  src.connect(g); g.connect(master); src.start(at);
  if (slot != null) { voices[slot] = { src, g }; src.onended = () => { if (voices[slot] && voices[slot].src === src) delete voices[slot]; }; }
  return at;
}
function hitPad(i, t, vel) {
  const p = S.kit.pads[i]; if (!p || !p.s) return;
  const b = getBuf(p.s); if (!b) return;
  const at = playBuf(b, { t, vol: (p.vol == null ? .8 : p.vol) * (vel || 1), pitch: p.pitch, slot: i });
  const ms = Math.max(0, (at - ac.currentTime) * 1000);
  if (ms < 5) flash(i); else setTimeout(() => flash(i), ms);
}
function preview(id) { const b = getBuf(id); if (b) playBuf(b, { vol: .85, slot: 'pv' }); }
function flash(i) { const el = padEls[i]; if (!el) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
function click(t, acc) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.value = acc ? 1800 : 1200; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .05);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + .06);
}

/* ---------- Séquenceur */
let timer = 0, nextT = 0, cur = 0, barT = 0; const vq = [], skip = new Set();
const stepDur = () => 60 / S.kit.bpm / 4;
function start() {
  const a = audio(); S.playing = true; cur = 0; nextT = a.currentTime + .08; barT = nextT; vq.length = 0; skip.clear();
  timer = setInterval(sched, 25); sched(); renderTransport();
}
function stop() {
  S.playing = false; clearInterval(timer); vq.length = 0;
  if (S.queued != null) { S.pat = S.queued; S.queued = null; renderPats(); renderSteps(); }
  drawNow(-1); renderTransport();
}
function sched() {
  while (nextT < ac.currentTime + .12) {
    if (cur === 0) { barT = nextT; if (S.queued != null) { S.pat = S.queued; S.queued = null; requestAnimationFrame(() => { renderPats(); renderSteps(); }); } }
    const d = stepDur(), t = nextT + (cur % 2 ? d * (S.kit.swing || 0) / 100 * .5 : 0), m = S.kit.pats[S.pat];
    for (let i = 0; i < 16; i++) if (m[i][cur]) { const k = i + ':' + cur; if (skip.has(k)) { skip.delete(k); continue; } hitPad(i, t, 1); }
    if (S.metro && cur % 4 === 0) click(t, cur === 0);
    vq.push([cur, t]); nextT += d; cur = (cur + 1) % 16;
  }
}
function recordHit(i) {
  if (!(S.playing && S.rec)) return;
  const d = stepDur(); let pos = Math.round((ac.currentTime - barT) / d); pos = ((pos % 16) + 16) % 16;
  const m = S.kit.pats[S.pat]; if (m[i][pos]) return;
  m[i][pos] = 1; if (pos === cur) skip.add(i + ':' + pos);
  setCellUI(i, pos, 1); renderPats(); saveKit();
}
let nowStep = -1;
function drawNow(s) {
  if (s === nowStep) return;
  $$('.now').forEach(e => e.classList.remove('now')); nowStep = s;
  if (s >= 0) $$('[data-s="' + s + '"]').forEach(e => e.classList.add('now'));
}
(function frame() {
  if (S.playing && ac) { let s = null; while (vq.length && vq[0][1] <= ac.currentTime) s = vq.shift()[0]; if (s !== null) drawNow(s); }
  requestAnimationFrame(frame);
})();

/* ---------- Rendu : en-tête, transport, pads */
function renderHeader() { $('#kitName').textContent = S.kit.name; $('#kitFolder').textContent = S.kit.folder || 'Kit'; }
function renderTransport() {
  $('#play').classList.toggle('on', S.playing); $('#play').innerHTML = S.playing ? ICO.stop : ICO.play; $('#play').setAttribute('aria-label', S.playing ? 'Arrêter' : 'Lecture');
  $('#rec').classList.toggle('on', S.rec); $('#metro').classList.toggle('on', S.metro); $('#bpm').textContent = S.kit.bpm;
}
const patFull = m => m.some(r => r.some(Boolean));
function renderPats() {
  $('#pats').innerHTML = '<small>Motif</small>' + [0, 1, 2, 3].map(i => `<button data-pat="${i}" class="${i === S.pat ? 'on' : ''} ${i === S.queued ? 'q' : ''} ${patFull(S.kit.pats[i]) ? 'full' : ''}" aria-label="Motif ${PL[i]}">${PL[i]}</button>`).join('');
}
const ORDER = [12, 13, 14, 15, 8, 9, 10, 11, 4, 5, 6, 7, 0, 1, 2, 3];
let padEls = [];
function renderPads() {
  $('#pads').innerHTML = ORDER.map(i => { const p = S.kit.pads[i], s = snd(p.s);
    return `<button class="pad ${s ? '' : 'empty'} ${i === S.sel ? 'sel' : ''}" data-i="${i}" style="--c:${color(p.s)}" aria-label="Pad ${i + 1} ${esc(s ? s.name : 'vide')}"><span class="n">${i + 1}</span><span class="l">${esc(s ? short(s) : 'Vide')}</span></button>`; }).join('');
  padEls = []; $$('#pads .pad').forEach(e => padEls[+e.dataset.i] = e);
}
function select(i) {
  if (S.sel === i) return; S.sel = i;
  padEls.forEach((e, j) => e && e.classList.toggle('sel', j === i));
  renderSteps(); if (S.tab === 'pad') renderPadTab();
}

/* ---------- Rendu : séquence */
function renderSteps() {
  const m = S.kit.pats[S.pat], i = S.sel, p = S.kit.pads[i], s = snd(p.s), c = color(p.s);
  $('#stepTitle').innerHTML = `<b>Pad ${i + 1} · ${esc(s ? s.name : 'vide')}</b><br>Motif ${PL[S.pat]}`;
  $('#patCopy').textContent = 'Copier vers ' + PL[(S.pat + 1) % 4];
  $('#steprow').style.setProperty('--c', c);
  $('#steprow').innerHTML = m[i].map((v, j) => `<button class="st ${Math.floor(j / 4) % 2 ? 'b' : ''} ${v ? 'on' : ''} ${j === nowStep ? 'now' : ''}" data-p="${i}" data-s="${j}" aria-label="Pas ${j + 1}"><span>${j + 1}</span></button>`).join('');
  let h = '';
  for (let r = 0; r < 16; r++) { const pr = S.kit.pads[r], sr = snd(pr.s);
    h += `<button class="rl ${r === i ? 'sel' : ''}" data-row="${r}" style="--c:${color(pr.s)}">${r + 1} ${esc(sr ? sr.name : '—')}</button>`;
    for (let j = 0; j < 16; j++) h += `<i class="${Math.floor(j / 4) % 2 ? 'b' : ''} ${m[r][j] ? 'on' : ''} ${j === nowStep ? 'now' : ''}" data-p="${r}" data-s="${j}" style="--c:${color(pr.s)}"></i>`; }
  $('#mx').innerHTML = h;
}
function setCellUI(p, s, v) { $$(`[data-p="${p}"][data-s="${s}"]`).forEach(c => c.classList.toggle('on', !!v)); }
function setCell(p, s, v) {
  const m = S.kit.pats[S.pat]; if (m[p][s] === v) return;
  m[p][s] = v; setCellUI(p, s, v); if (v && !S.playing) hitPad(p);
}
function bindPaint(root, drag) {
  let val = null;
  root.addEventListener('pointerdown', e => {
    const c = e.target.closest('[data-s]'); if (!c) return; audio();
    const p = +c.dataset.p, s = +c.dataset.s; val = S.kit.pats[S.pat][p][s] ? 0 : 1; setCell(p, s, val);
    if (!drag && e.pointerType !== 'mouse') { val = null; saveKit(); renderPats(); }
  });
  root.addEventListener('pointermove', e => {
    if (val === null) return; const el = document.elementFromPoint(e.clientX, e.clientY), c = el && el.closest && el.closest('[data-s]');
    if (c && root.contains(c)) setCell(+c.dataset.p, +c.dataset.s, val);
  });
  const end = () => { if (val !== null) { val = null; saveKit(); renderPats(); } };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
}

/* ---------- Rendu : onglet pad */
function renderPadTab() {
  const i = S.sel, p = S.kit.pads[i], s = snd(p.s);
  $('#tab-pad').innerHTML = `
    <div class="padhead" style="--c:${color(p.s)}"><button class="sw" id="pPlay" aria-label="Écouter">${ICO.play}</button><div><b>${esc(s ? s.name : 'Pad vide')}</b><small>Pad ${i + 1}${s ? ' · ' + esc(s.cat) + (s.raw ? ' · enregistrement' : '') : ''}</small></div></div>
    <div class="btns browse"><button class="btn" id="pPrev" aria-label="Son précédent">◀</button><button class="btn ink" id="pChange">Changer de son</button><button class="btn" id="pNext" aria-label="Son suivant">▶</button></div>
    <p class="hint" style="margin:0 0 10px">◀ ▶ essaient les sons voisins${s ? ' (' + esc(s.cat) + ')' : ''} directement sur le pad. Astuce : un appui long sur un pad ouvre la liste des sons.</p>
    <div class="btns"><button class="btn" id="pEdit">${s && !s.raw ? 'Modifier dans le studio' : 'Créer un son'}</button><button class="btn" id="pFile">Charger un fichier</button></div>
    <label class="f">Volume <output id="pVolO">${Math.round((p.vol ?? .8) * 100)} %</output><input type="range" id="pVol" min="0" max="1" step="0.01" value="${p.vol ?? .8}"></label>
    <label class="f">Hauteur <output id="pPitO">${p.pitch > 0 ? '+' : ''}${p.pitch || 0} demi-tons</output><input type="range" id="pPit" min="-12" max="12" step="1" value="${p.pitch || 0}"></label>
    <div class="btns"><button class="mini" id="pCopy">Copier ce pad vers…</button><button class="mini" id="pSend">Envoyer vers un autre kit…</button><button class="mini dg" id="pClear">Vider le pad</button></div>`;
  $('#pPlay').onclick = () => { audio(); hitPad(i); };
  $('#pChange').onclick = () => openPicker(i);
  $('#pPrev').onclick = () => stepSound(i, -1);
  $('#pNext').onclick = () => stepSound(i, 1);
  $('#pFile').onclick = () => { studioPlace = true; $('#fileAudio').click(); };
  $('#pSend').onclick = () => sendPad(i);
  $('#pEdit').onclick = () => openStudio(s && !s.raw ? s : null, true);
  $('#pVol').oninput = e => { p.vol = +e.target.value; $('#pVolO').textContent = Math.round(p.vol * 100) + ' %'; saveKit(); };
  $('#pVol').onchange = () => hitPad(i);
  $('#pPit').oninput = e => { p.pitch = +e.target.value; $('#pPitO').textContent = (p.pitch > 0 ? '+' : '') + p.pitch + ' demi-tons'; saveKit(); };
  $('#pPit').onchange = () => hitPad(i);
  $('#pCopy').onclick = async () => {
    const v = await ask('Copier ce pad vers quel numéro de pad (1 à 16) ?', { input: '' + (i < 15 ? i + 2 : 1) }); const n = parseInt(v, 10);
    if (!(n >= 1 && n <= 16) || n - 1 === i) return; S.kit.pads[n - 1] = Object.assign({}, p); saveKit(); renderPads(); renderSteps(); toast('Copié sur le pad ' + n);
  };
  $('#pClear').onclick = () => { const old = Object.assign({}, p); S.kit.pads[i] = { s: null, vol: .8, pitch: 0 }; saveKit(); renderAll(); toast('Pad vidé', () => { S.kit.pads[i] = old; saveKit(); renderAll(); }); };
}
// Ouvre la liste des sons pour charger un son sur le pad i
function openPicker(i) {
  select(i); const s = snd(S.kit.pads[i].s);
  S.libTab = 'sounds'; S.q = s && s.builtin && s.name.includes(' · ') ? s.name.split(' · ')[0] : ''; S.cat = s ? (s.builtin ? s.cat : 'Mes sons') : 'Tous'; openSheet('lib'); renderLib();
}
// Essaie le son voisin (même catégorie) directement sur le pad
function stepSound(i, d) {
  const p = S.kit.pads[i], s = snd(p.s);
  const list = s ? (s.builtin ? Catalog.SOUNDS.filter(x => x.cat === s.cat) : [...S.user.values()]) : Catalog.SOUNDS;
  if (!list.length) return;
  const j = list.findIndex(x => x.id === p.s), n = list[((j < 0 ? (d > 0 ? -1 : 0) : j) + d + list.length) % list.length];
  p.s = n.id; p.pitch = 0; saveKit(); renderPads(); renderSteps(); renderPadTab(); audio(); hitPad(i);
}
// Choisir un kit puis un pad de ce kit
async function pickKitPad(title, exceptCur) {
  const ks = S.kits.filter(k => !exceptCur || k !== S.kit).sort((a, b) => (a.folder || '').localeCompare(b.folder || '', 'fr') || a.name.localeCompare(b.name, 'fr'));
  if (!ks.length) { toast("Il n'y a pas d'autre kit"); return null; }
  const c = await choose(title, ks.map(k => (k.folder ? k.folder + ' · ' : '') + k.name)); if (c == null) return null;
  const k = ks[c], free = k.pads.findIndex(p => !p.s);
  const labels = ORDER.map(j => { const sj = snd(k.pads[j].s); return (j + 1) + ' · ' + (sj ? short(sj) : 'vide'); });
  const pc = await choose(`Sur quel pad de « ${k.name} » ?` + (free >= 0 ? ` (le pad ${free + 1} est libre)` : ''), labels, { grid: true, mark: ORDER.indexOf(free) });
  if (pc == null) return null;
  return { k, j: ORDER[pc] };
}
async function sendPad(i) {
  const p = S.kit.pads[i]; if (!p.s) return toast('Ce pad est vide');
  const name = snd(p.s).name, t = await pickKitPad(`Envoyer « ${name} » vers quel kit ?`, true); if (!t) return;
  const m = await choose(`« ${name} » → ${t.k.name}, pad ${t.j + 1}`, ['Copier (le garder ici aussi)', 'Déplacer (le retirer d\'ici)']); if (m == null) return;
  const old = Object.assign({}, t.k.pads[t.j]);
  t.k.pads[t.j] = Object.assign({}, p); t.k.updated = Date.now(); await DB.put('kits', t.k);
  if (m === 1) { S.kit.pads[i] = { s: null, vol: .8, pitch: 0 }; saveKit(); renderAll(); }
  toast(`${m === 1 ? 'Déplacé' : 'Copié'} vers ${t.k.name}, pad ${t.j + 1}`, async () => { t.k.pads[t.j] = old; await DB.put('kits', t.k); if (m === 1) { S.kit.pads[i] = p; saveKit(); renderAll(); } });
}
async function soundToKit(id) {
  const t = await pickKitPad(`Ajouter « ${snd(id).name} » à quel kit ?`, false); if (!t) return;
  const old = Object.assign({}, t.k.pads[t.j]);
  t.k.pads[t.j] = { s: id, vol: .8, pitch: 0 };
  if (t.k === S.kit) { saveKit(); renderAll(); } else { t.k.updated = Date.now(); await DB.put('kits', t.k); }
  toast(`Ajouté à ${t.k.name}, pad ${t.j + 1}`, async () => { t.k.pads[t.j] = old; if (t.k === S.kit) { saveKit(); renderAll(); } else await DB.put('kits', t.k); });
}
function setTab(t) {
  if (t === 'lib') { openSheet('lib'); renderLib(); return; }
  S.tab = t; $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  $('#tab-steps').hidden = t !== 'steps'; $('#tab-pad').hidden = t !== 'pad';
  if (t === 'pad') renderPadTab();
}
function renderAll() { renderHeader(); renderTransport(); renderPats(); renderPads(); renderSteps(); if (S.tab === 'pad') renderPadTab(); }

/* ---------- Kits */
function loadKit(k) {
  S.kit = k; S.pat = 0; S.queued = null; S.sel = 0;
  for (const p of k.pads) if (p.s && !snd(p.s)) p.s = null;
  renderAll(); prerender(k.pads.map(p => p.s)); savePrefs();
}
function folders() { return [...new Set(S.kits.map(k => k.folder || 'Mes kits'))].sort((a, b) => a.localeCompare(b, 'fr')); }
async function newKit() {
  const name = await ask('Nom du nouveau kit', { input: 'Mon kit' }); if (!name) return;
  const k = fromTemplate({ id: uid('k-'), name, folder: 'Mes kits', bpm: S.kit ? S.kit.bpm : 95, swing: 10, pads: [], pats: [] });
  S.kits.push(k); await DB.put('kits', k); loadKit(k); renderLib(); toast('Kit créé. Choisissez des sons pour ses pads.');
}
async function dupKit(k) {
  const c = JSON.parse(JSON.stringify(k)); c.id = uid('k-'); c.name = k.name + ' (copie)'; c.updated = Date.now();
  S.kits.push(c); await DB.put('kits', c); renderLib(); toast('Kit dupliqué');
}
async function delKit(k) {
  if (!await ask(`Supprimer le kit « ${k.name} » ?`, { ok: 'Supprimer', danger: true })) return;
  S.kits = S.kits.filter(x => x !== k); await DB.del('kits', k.id);
  if (!S.kits.length) { const t = fromTemplate({ id: uid('k-'), name: 'Mon kit', folder: 'Mes kits', bpm: 95, swing: 10, pads: [], pats: [] }); S.kits.push(t); DB.put('kits', t); }
  if (S.kit === k) loadKit(S.kits[0]);
  renderLib(); toast('Kit supprimé', async () => { S.kits.push(k); await DB.put('kits', k); renderLib(); });
}

/* ---------- Bibliothèque */
function renderLib() {
  $$('#lib .seg button').forEach(b => b.classList.toggle('on', b.dataset.lt === S.libTab));
  if (S.libTab === 'kits') renderKits(); else renderSounds();
}
function renderKits() {
  const groups = {}; S.kits.forEach(k => (groups[k.folder || 'Mes kits'] = groups[k.folder || 'Mes kits'] || []).push(k));
  let h = `<div class="btns"><button class="btn ink" id="kNew">Nouveau kit vide</button><button class="btn" id="kImp">Importer</button></div>`;
  for (const f of Object.keys(groups).sort((a, b) => a.localeCompare(b, 'fr'))) {
    h += `<h3>${esc(f)}</h3>`;
    for (const k of groups[f].sort((a, b) => a.name.localeCompare(b.name, 'fr'))) {
      const n = k.pads.filter(p => p.s && snd(p.s)).length;
      h += `<div class="kit ${k === S.kit ? 'cur' : ''}" data-k="${esc(k.id)}"><div class="row" style="border:0;padding:0"><div class="tx"><b>${esc(k.name)}</b><small>${n} sons · ${k.bpm} BPM</small></div><button class="mini ink" data-a="open">Ouvrir</button></div>
        <div class="dots">${k.pads.map(p => `<i style="--c:${p.s && snd(p.s) ? color(p.s) : 'var(--pad)'}"></i>`).join('')}</div>
        <div class="acts" style="justify-content:flex-start"><button class="mini" data-a="ren">Renommer</button><button class="mini" data-a="fold">Ranger</button><button class="mini" data-a="dup">Dupliquer</button><button class="mini" data-a="exp">Exporter</button><button class="mini dg" data-a="del">Supprimer</button></div></div>`;
    }
  }
  $('#libBody').innerHTML = h;
  $('#kNew').onclick = newKit; $('#kImp').onclick = () => $('#fileJson').click();
}
async function kitAction(k, a) {
  if (a === 'open') { loadKit(k); closeSheets(); }
  else if (a === 'ren') { const n = await ask('Nouveau nom du kit', { input: k.name }); if (n) { k.name = n; await DB.put('kits', k); if (k === S.kit) renderHeader(); renderLib(); } }
  else if (a === 'fold') { $('#folderList').innerHTML = folders().map(f => `<option value="${esc(f)}">`).join(''); const n = await ask('Ranger dans quel dossier ? (nom existant ou nouveau)', { input: k.folder || 'Mes kits' }); if (n) { k.folder = n; await DB.put('kits', k); if (k === S.kit) renderHeader(); renderLib(); } }
  else if (a === 'dup') dupKit(k);
  else if (a === 'exp') exportJson([k], 'kit-' + k.name);
  else if (a === 'del') delKit(k);
}
function soundList() {
  const all = [...S.user.values()].sort((a, b) => (b.created || 0) - (a.created || 0)).concat(Catalog.SOUNDS);
  const q = S.q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return all.filter(s => {
    if (S.cat === 'Favoris' && !S.favs.has(s.id)) return false;
    if (S.cat === 'Mes sons' && s.builtin) return false;
    if (!['Tous', 'Favoris', 'Mes sons'].includes(S.cat) && s.cat !== S.cat) return false;
    if (q && !(s.name + ' ' + s.cat).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)) return false;
    return true;
  });
}
function renderSounds() {
  const chips = ['Tous', 'Favoris', 'Mes sons', ...CATS];
  let h = `<input type="search" id="sQ" placeholder="Chercher un son…" value="${esc(S.q)}" aria-label="Chercher un son">
    <div class="chips">${chips.map(c => `<button class="chip ${S.cat === c ? 'on' : ''}" data-cat="${esc(c)}" style="--c:${CC[c] || 'transparent'}">${CC[c] ? '<i></i>' : ''}${esc(c)}</button>`).join('')}</div>
    <div class="btns"><button class="btn pri" id="sNew">Créer un son</button><button class="btn" id="sImp">Importer un fichier</button></div><p class="hint" style="margin:0 0 8px">Touchez un son pour l'écouter, puis « Pad ${S.sel + 1} » pour le charger sur le pad sélectionné.</p><div id="sList"></div>`;
  $('#libBody').innerHTML = h;
  $('#sQ').oninput = e => { S.q = e.target.value; renderSoundRows(); };
  $('#sNew').onclick = () => openStudio(null, false);
  $('#sImp').onclick = () => { studioPlace = false; $('#fileAudio').click(); };
  renderSoundRows();
}
function renderSoundRows() {
  const list = soundList();
  $('#sList').innerHTML = list.length ? list.map(s => `<div class="row" data-id="${esc(s.id)}" style="--c:${CC[s.cat] || CC.Perso}">
      <button class="pl" data-a="pv" aria-label="Écouter">${ICO.play}</button>
      <div class="tx" data-a="pv"><b>${esc(s.name)}</b><small>${esc(s.cat)}${s.builtin ? '' : ' · à moi'}</small></div>
      <button class="star ${S.favs.has(s.id) ? 'on' : ''}" data-a="fav" aria-label="Favori">★</button>
      <div class="acts"><button class="mini ink" data-a="put">Pad ${S.sel + 1}</button><button class="mini" data-a="more">…</button></div></div>`).join('')
    : `<p class="empty-msg">Aucun son ici pour l'instant.${S.cat === 'Mes sons' ? ' Créez-en un dans le studio ou importez un fichier.' : ''}</p>`;
}
async function soundAction(id, a) {
  const s = snd(id); if (!s) return;
  if (a === 'pv') { audio(); preview(id); }
  else if (a === 'fav') { S.favs.has(id) ? S.favs.delete(id) : S.favs.add(id); savePrefs(); renderSoundRows(); }
  else if (a === 'put') assign(id);
  else if (a === 'more') {
    const opts = ['Ajouter à un kit…', ...(s.builtin ? ['Modifier une copie dans le studio'] : (s.raw ? ['Renommer', 'Changer de catégorie', 'Supprimer'] : ['Modifier dans le studio', 'Renommer', 'Changer de catégorie', 'Supprimer']))];
    const c = await choose(s.name, opts); if (c == null) return;
    const o = opts[c];
    if (o === 'Ajouter à un kit…') soundToKit(id);
    else if (o.startsWith('Modifier')) openStudio(s, false);
    else if (o === 'Renommer') { const n = await ask('Nouveau nom', { input: s.name }); if (n) { s.name = n; await DB.put('sounds', s); renderSoundRows(); renderPads(); renderSteps(); } }
    else if (o === 'Changer de catégorie') { const k = await choose('Catégorie', CATS); if (k != null) { s.cat = CATS[k]; await DB.put('sounds', s); renderSoundRows(); renderPads(); renderSteps(); } }
    else if (o === 'Supprimer') {
      const used = S.kits.filter(k => k.pads.some(p => p.s === id)).length;
      if (!await ask(`Supprimer « ${s.name} » ?${used ? ` Il est utilisé dans ${used} kit${used > 1 ? 's' : ''} : ces pads seront vidés.` : ''}`, { ok: 'Supprimer', danger: true })) return;
      S.user.delete(id); await DB.del('sounds', id); forget(id); S.favs.delete(id);
      for (const k of S.kits) { let ch = false; for (const p of k.pads) if (p.s === id) { p.s = null; ch = true; } if (ch) DB.put('kits', k); }
      renderSoundRows(); renderAll(); toast('Son supprimé');
    }
  }
}
function assign(id) {
  const p = S.kit.pads[S.sel]; p.s = id; p.pitch = 0; saveKit(); renderPads(); renderSteps(); if (S.tab === 'pad') renderPadTab();
  audio(); hitPad(S.sel); toast(`« ${snd(id).name} » sur le pad ${S.sel + 1}`);
}

/* ---------- Studio */
const ST = { gen: 'kick', p: {}, seed: 7, name: '', cat: 'Batterie', editId: null, place: false };
let studioPlace = false, studioT = 0;
const GEN_ORDER = ['kick', 'snare', 'clap', 'hat', 'tom', 'perc', 'bass', 'piano', 'guitar', 'synth', 'vox', 'brass', 'epiano', 'lead', 'organ', 'strings', 'mallet', 'chip', 'dub', 'scratch', 'horn', 'siren', 'laser', 'riser', 'impact', 'rewind', 'vinylstop', 'amb'];
function openStudio(s, fromPad) {
  if (s && !s.raw) { ST.gen = s.gen; ST.p = Object.assign(Synth.defaults(s.gen), s.p); ST.seed = s.seed || 7; ST.cat = s.cat; ST.editId = s.builtin ? null : s.id; ST.name = s.builtin ? s.name + ' perso' : s.name; }
  else { ST.gen = 'kick'; ST.p = Synth.defaults('kick'); ST.seed = 7; ST.cat = 'Batterie'; ST.editId = null; ST.name = 'Mon son'; }
  ST.place = fromPad; openSheet('studio'); renderStudio(); studioRender(false);
}
function fmtVal(q, v) {
  if (q.u === 'note') return Synth.noteName(v);
  if (q.u === 'Hz') return Math.round(v) + ' Hz';
  if (q.u === 's') return (+v).toFixed(v < 1 ? 2 : 1) + ' s';
  if (q.u === '×') return (+v).toFixed(1) + ' ×';
  if (q.u === 'demi-tons') return (v > 0 ? '+' : '') + v;
  if (q.u === 'cents') return Math.round(v) + ' ct';
  return Math.round((v - q.min) / (q.max - q.min) * 100) + ' %';
}
function renderStudio() {
  const g = Synth.GEN[ST.gen];
  let h = `<div class="chips">${GEN_ORDER.map(k => `<button class="chip ${k === ST.gen ? 'on' : ''}" data-gen="${k}" style="--c:${CC[Synth.GEN[k].cat]}"><i></i>${esc(Synth.GEN[k].l)}</button>`).join('')}</div>
    <canvas class="wave" id="wave" aria-label="Forme d'onde"></canvas>
    <div class="btns"><button class="btn ink" id="stPlay">${ICO.play} Écouter</button><button class="btn" id="stVar">Variation</button><button class="btn" id="stRst">Par défaut</button></div>`;
  for (const q of g.ps) {
    if (q.o) h += `<div class="f" style="display:grid;margin:12px 0;font-size:14px">${esc(q.l)}<div class="opt">${q.o.map((o, i) => `<button data-k="${q.k}" data-v="${i}" class="${ST.p[q.k] === i ? 'on' : ''}">${esc(o)}</button>`).join('')}</div></div>`;
    else h += `<label class="f">${esc(q.l)} <output data-o="${q.k}">${fmtVal(q, ST.p[q.k])}</output><input type="range" data-k="${q.k}" min="${q.min}" max="${q.max}" step="${q.st}" value="${ST.p[q.k]}"></label>`;
  }
  h += `<div class="card"><label class="f" style="margin-top:0">Nom<input type="text" id="stName" value="${esc(ST.name)}" style="grid-column:1/-1;margin-top:4px"></label>
    <label class="f">Catégorie<select id="stCat" style="grid-column:1/-1;margin-top:4px">${CATS.map(c => `<option ${c === ST.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
    <label class="check"><input type="checkbox" id="stPlace" ${ST.place ? 'checked' : ''}> Placer sur le pad ${S.sel + 1}</label>
    <div class="btns"><button class="btn pri" id="stSave">${ST.editId ? 'Enregistrer les changements' : 'Enregistrer dans mes sons'}</button>${ST.editId ? '<button class="btn" id="stSaveNew">Enregistrer comme nouveau</button>' : ''}</div></div>
    <h3>Ou partir d'un vrai son</h3>
    <div class="btns"><button class="btn" id="stFile">Importer un fichier audio</button><button class="btn" id="stMic">Enregistrer au micro</button></div>
    <p class="hint">Fichiers acceptés : wav, mp3, m4a, ogg… Les 12 premières secondes sont gardées. Le micro fonctionne dans l'app installée ou ouverte dans le navigateur.</p>`;
  $('#studioBody').innerHTML = h;
  $('#stPlay').onclick = () => { audio(); studioRender(true); };
  $('#stVar').onclick = () => { ST.seed = 1 + Math.floor(Math.random() * 99999); for (const q of g.ps) if (!q.o && q.u !== 'note') { const span = (q.max - q.min) * .15; ST.p[q.k] = Math.min(q.max, Math.max(q.min, +ST.p[q.k] + (Math.random() * 2 - 1) * span)); } renderStudio(); studioRender(true); };
  $('#stRst').onclick = () => { ST.p = Synth.defaults(ST.gen); ST.seed = 7; renderStudio(); studioRender(true); };
  $('#stName').oninput = e => ST.name = e.target.value;
  $('#stCat').onchange = e => ST.cat = e.target.value;
  $('#stPlace').onchange = e => ST.place = e.target.checked;
  $('#stSave').onclick = () => saveStudio(false);
  if ($('#stSaveNew')) $('#stSaveNew').onclick = () => saveStudio(true);
  $('#stFile').onclick = () => { studioPlace = ST.place; $('#fileAudio').click(); };
  $('#stMic').onclick = toggleMic;
  drawWave();
}
let stRaw = null;
function studioRender(play) {
  stRaw = Synth.render(ST.gen, ST.p, ST.seed); drawWave();
  if (play) { const a = audio(), b = a.createBuffer(1, stRaw.length, Synth.SR); b.getChannelData(0).set(stRaw); playBuf(b, { vol: .85, slot: 'pv' }); }
}
function drawWave() {
  const cv = $('#wave'); if (!cv || !stRaw) return;
  const W = cv.clientWidth || 300, H = cv.clientHeight || 88, dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr;
  const x = cv.getContext('2d'); x.scale(dpr, dpr); x.fillStyle = CC[Synth.GEN[ST.gen].cat];
  const step = stRaw.length / W;
  for (let i = 0; i < W; i++) { let mn = 0, mx = 0; const a = Math.floor(i * step), b = Math.min(stRaw.length, Math.floor((i + 1) * step) + 1);
    for (let j = a; j < b; j++) { const v = stRaw[j]; if (v < mn) mn = v; if (v > mx) mx = v; }
    x.fillRect(i, H / 2 - mx * H / 2 * .9, 1, Math.max(1, (mx - mn) * H / 2 * .9)); }
  x.fillStyle = 'rgba(128,128,128,.8)'; x.font = '11px Rubik, system-ui'; x.fillText((stRaw.length / Synth.SR).toFixed(2) + ' s', 8, 14);
}
async function saveStudio(asNew) {
  const name = (ST.name || '').trim() || 'Mon son';
  let s;
  if (ST.editId && !asNew && S.user.get(ST.editId)) { s = S.user.get(ST.editId); Object.assign(s, { name, cat: ST.cat, gen: ST.gen, p: Object.assign({}, ST.p), seed: ST.seed }); forget(s.id); }
  else { s = { id: uid('u:'), name, cat: ST.cat, gen: ST.gen, p: Object.assign({}, ST.p), seed: ST.seed, created: Date.now() }; S.user.set(s.id, s); ST.editId = s.id; }
  await DB.put('sounds', s); askPersist();
  if (ST.place) { const p = S.kit.pads[S.sel]; p.s = s.id; p.pitch = 0; saveKit(); }
  renderAll(); if ($('#lib').classList.contains('open')) renderLib();
  toast(`« ${name} » enregistré${ST.place ? ' sur le pad ' + (S.sel + 1) : ' dans Mes sons'}`); renderStudio();
}
async function addRaw(audioBuf, name) {
  const n = Math.min(audioBuf.length, Math.floor(audioBuf.sampleRate * 12)), d = new Float32Array(n), ch = audioBuf.numberOfChannels;
  for (let c = 0; c < ch; c++) { const src = audioBuf.getChannelData(c); for (let i = 0; i < n; i++) d[i] += src[i] / ch; }
  let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
  let a = 0; while (a < n - 1 && Math.abs(d[a]) < pk * .02) a++; a = Math.max(0, a - 64);
  const out = d.slice(a); if (pk > 0) for (let i = 0; i < out.length; i++) out[i] *= .9 / pk;
  const s = { id: uid('u:'), name, cat: 'Perso', raw: true, data: out.buffer, sr: audioBuf.sampleRate, created: Date.now() };
  S.user.set(s.id, s); await DB.put('sounds', s); askPersist();
  if (studioPlace) { const p = S.kit.pads[S.sel]; p.s = s.id; p.pitch = 0; saveKit(); }
  renderAll(); if ($('#lib').classList.contains('open')) renderLib();
  audio(); preview(s.id); toast(`« ${name} » ajouté à Mes sons${studioPlace ? ' et au pad ' + (S.sel + 1) : ''}`);
}
$('#fileAudio').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const ab = await f.arrayBuffer(), b = await new Promise((res, rej) => audio().decodeAudioData(ab, res, rej)); await addRaw(b, f.name.replace(/\.[^.]+$/, '')); }
  catch (err) { toast('Ce fichier audio ne peut pas être lu'); }
};
let rec = null;
async function toggleMic() {
  const btn = $('#stMic');
  if (rec) { rec.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const chunks = [], mr = new MediaRecorder(stream); rec = mr; const t0 = Date.now();
    mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    const iv = setInterval(() => { const b = $('#stMic'); if (b) b.textContent = 'Arrêter (' + Math.floor((Date.now() - t0) / 1000) + ' s)'; if (Date.now() - t0 > 12000) mr.stop(); }, 250);
    mr.onstop = async () => {
      clearInterval(iv); rec = null; stream.getTracks().forEach(t => t.stop()); const b = $('#stMic'); if (b) b.textContent = 'Enregistrer au micro';
      try { const ab = await new Blob(chunks, { type: mr.mimeType }).arrayBuffer(), buf = await new Promise((res, rej) => audio().decodeAudioData(ab, res, rej));
        studioPlace = ST.place; await addRaw(buf, 'Enregistrement ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })); }
      catch (err) { toast("L'enregistrement n'a pas pu être lu"); }
    };
    mr.start(); btn.textContent = 'Arrêter (0 s)';
  } catch (err) { rec = null; toast("Micro indisponible ici. Ouvrez l'app installée et autorisez le micro."); }
}

/* ---------- Réglages, export */
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if ($('#settings').classList.contains('open')) renderSettings(); });
function renderSettings() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  $('#setBody').innerHTML = `
    <label class="f">Volume général <output id="vO">${Math.round(S.vol * 100)} %</output><input type="range" id="vol" min="0" max="1" step="0.01" value="${S.vol}"></label>
    <label class="f">Swing du kit <output id="swO">${S.kit.swing || 0} %</output><input type="range" id="swing" min="0" max="75" step="1" value="${S.kit.swing || 0}"></label>
    <label class="check"><input type="checkbox" id="metroC" ${S.metro ? 'checked' : ''}> Métronome</label>
    <h3>Exporter</h3>
    <div class="btns"><button class="btn" id="expWav">Motif ${PL[S.pat]} en WAV</button><button class="btn" id="expAll">Sauvegarde complète</button><button class="btn" id="impAll">Importer une sauvegarde</button></div>
    <p class="hint">La sauvegarde contient vos kits et vos sons (fichier .json), pour les garder ou les passer sur un autre appareil.</p>
    <h3>Application</h3>
    <div class="card">${standalone ? '<p>Tambouille est installée sur cet appareil.</p>' : installEvt ? '<button class="btn pri" id="inst">Installer Tambouille</button><p>Elle apparaîtra comme une app, et marchera sans connexion.</p>' : ios ? '<p>Sur iPhone : touchez Partager puis « Sur l’écran d’accueil ».</p>' : '<p>Dans le menu du navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p>'}</div>
    <h3>Remise à zéro</h3>
    <div class="btns"><button class="btn" id="restore">Remettre les kits d'origine</button><button class="btn dg" id="wipe">Tout effacer</button></div>
    <p class="hint">Vos sons et kits restent dans ce navigateur, sur cet appareil. Faites une sauvegarde de temps en temps.</p>`;
  $('#vol').oninput = e => { S.vol = +e.target.value; $('#vO').textContent = Math.round(S.vol * 100) + ' %'; if (master) master.gain.value = S.vol; savePrefs(); };
  $('#swing').oninput = e => { S.kit.swing = +e.target.value; $('#swO').textContent = S.kit.swing + ' %'; saveKit(); };
  $('#metroC').onchange = e => { S.metro = e.target.checked; renderTransport(); savePrefs(); };
  $('#expWav').onclick = exportWav;
  $('#expAll').onclick = () => exportJson(S.kits, 'tambouille-sauvegarde');
  $('#impAll').onclick = () => $('#fileJson').click();
  if ($('#inst')) $('#inst').onclick = async () => { installEvt.prompt(); await installEvt.userChoice.catch(() => { }); installEvt = null; renderSettings(); };
  $('#restore').onclick = async () => {
    if (!await ask(`Remettre les ${Catalog.KITS.length} kits d'origine ? Ceux que vous avez modifiés reviendront à leur état de départ. Vos kits à vous et vos sons ne bougent pas.`, { ok: 'Remettre' })) return;
    for (const t of Catalog.KITS) { const k = fromTemplate(t), i = S.kits.findIndex(x => x.id === t.id); if (i >= 0) S.kits[i] = k; else S.kits.push(k); await DB.put('kits', k); }
    loadKit(S.kits.find(k => k.id === (S.kit && S.kit.id)) || S.kits[0]); toast("Kits d'origine remis");
  };
  $('#wipe').onclick = async () => {
    if (!await ask('Effacer tous vos kits et tous vos sons ? Rien ne pourra être récupéré sans sauvegarde.', { ok: 'Tout effacer', danger: true })) return;
    for (const k of S.kits) await DB.del('kits', k.id); for (const id of [...S.user.keys()]) await DB.del('sounds', id);
    S.user.clear(); raws.clear(); bufs.clear(); S.kits = Catalog.KITS.map(fromTemplate); for (const k of S.kits) await DB.put('kits', k);
    loadKit(S.kits[0]); closeSheets(); toast('Tout est effacé');
  };
}
function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
function download(blob, name) {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Fichier « ' + name + ' » enregistré'); }
  catch (e) { toast('Le téléchargement est bloqué ici'); }
}
const fname = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '-').toLowerCase();
function exportJson(kits, name) {
  const ids = new Set(); kits.forEach(k => k.pads.forEach(p => p.s && S.user.has(p.s) && ids.add(p.s)));
  if (kits.length > 1) S.user.forEach((v, k) => ids.add(k));
  const sounds = [...ids].map(id => { const s = Object.assign({}, S.user.get(id)); if (s.raw) s.data = b64(s.data); return s; });
  download(new Blob([JSON.stringify({ app: 'tambouille', v: 1, kits, sounds })], { type: 'application/json' }), fname(name) + '.json');
}
$('#fileJson').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const j = JSON.parse(await f.text()); if (j.app !== 'tambouille') throw 0;
    for (const s of j.sounds || []) { if (s.raw) s.data = unb64(s.data); S.user.set(s.id, s); forget(s.id); await DB.put('sounds', s); }
    let n = 0; for (const k of j.kits || []) { if (!k.pads || !k.pats) continue; const i = S.kits.findIndex(x => x.id === k.id); if (i >= 0) S.kits[i] = k; else S.kits.push(k); await DB.put('kits', k); n++; }
    renderAll(); renderLib(); toast(`${n} kit${n > 1 ? 's' : ''} et ${(j.sounds || []).length} son${(j.sounds || []).length > 1 ? 's' : ''} importés`);
  } catch (err) { toast("Ce fichier n'est pas une sauvegarde Tambouille"); }
};
async function exportWav() {
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OC) return toast('Export impossible sur ce navigateur');
  toast('Préparation du WAV…');
  const d = stepDur(), bars = 2, len = Math.ceil((bars * 16 * d + 2.5) * 44100), oc = new OC(2, len, 44100), m = S.kit.pats[S.pat], last = {};
  const out = oc.createGain(); out.gain.value = S.vol; const comp = oc.createDynamicsCompressor(); comp.threshold.value = -8; comp.ratio.value = 4; out.connect(comp); comp.connect(oc.destination);
  for (let b = 0; b < bars; b++) for (let s = 0; s < 16; s++) {
    const t = (b * 16 + s) * d + (s % 2 ? d * (S.kit.swing || 0) / 100 * .5 : 0) + .01;
    for (let i = 0; i < 16; i++) { if (!m[i][s]) continue; const p = S.kit.pads[i], buf = p.s && getBuf(p.s); if (!buf) continue;
      if (last[i]) { last[i].g.gain.setTargetAtTime(0, t, .006); last[i].src.stop(t + .05); }
      const src = oc.createBufferSource(); src.buffer = buf; src.playbackRate.value = Math.pow(2, (p.pitch || 0) / 12); const g = oc.createGain(); g.gain.value = p.vol ?? .8; src.connect(g); g.connect(out); src.start(t); last[i] = { src, g }; }
  }
  const r = await oc.startRendering(), L = r.getChannelData(0), R = r.getChannelData(1);
  let end = L.length; while (end > 44100 && Math.abs(L[end - 1]) < 1e-4 && Math.abs(R[end - 1]) < 1e-4) end--;
  const dv = new DataView(new ArrayBuffer(44 + end * 4)), w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); dv.setUint32(4, 36 + end * 4, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true); dv.setUint32(24, 44100, true); dv.setUint32(28, 44100 * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, end * 4, true);
  for (let i = 0, o = 44; i < end; i++, o += 4) { dv.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true); dv.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
  download(new Blob([dv], { type: 'audio/wav' }), fname(S.kit.name + '-' + PL[S.pat]) + '.wav');
}

/* ---------- Feuilles, dialogues, messages */
function openSheet(id) { closeSheets(true); $('#' + id).classList.add('open'); $('#scrim').classList.add('on'); if (id === 'settings') renderSettings(); }
function closeSheets(keepScrim) { $$('.sheet.open').forEach(s => s.classList.remove('open')); if (!keepScrim) $('#scrim').classList.remove('on'); if (rec) rec.stop(); }
function ask(msg, o) {
  o = o || {};
  return new Promise(res => {
    const d = $('#dlg'), inp = $('#dlgIn'), ok = $('#dlgOk'), no = $('#dlgNo'), box = d.querySelector('.box');
    box.querySelectorAll('.choice').forEach(e => e.remove());
    $('#dlgMsg').textContent = msg; ok.hidden = false; ok.textContent = o.ok || 'OK'; ok.className = 'btn ' + (o.danger ? 'pri' : 'ink'); no.textContent = 'Annuler';
    inp.hidden = o.input == null; if (o.input != null) { inp.value = o.input; setTimeout(() => { inp.focus(); inp.select(); }, 60); }
    d.hidden = false;
    const done = v => { d.hidden = true; ok.onclick = no.onclick = inp.onkeydown = null; res(v); };
    ok.onclick = () => done(o.input != null ? inp.value.trim() || null : true);
    no.onclick = () => done(null);
    inp.onkeydown = e => { if (e.key === 'Enter') ok.onclick(); if (e.key === 'Escape') done(null); };
  });
}
function choose(title, opts, o) {
  o = o || {};
  return new Promise(res => {
    const d = $('#dlg'), ok = $('#dlgOk'), no = $('#dlgNo'), box = d.querySelector('.box');
    box.querySelectorAll('.choice').forEach(e => e.remove());
    $('#dlgMsg').textContent = title; $('#dlgIn').hidden = true; ok.hidden = true; no.textContent = 'Fermer';
    const wrap = document.createElement('div'); wrap.className = 'choice btns' + (o.grid ? ' grid' : ''); if (!o.grid) wrap.style.flexDirection = 'column';
    opts.forEach((t, i) => { const b = document.createElement('button'); b.className = 'btn' + (t === 'Supprimer' ? ' dg' : '') + (i === o.mark ? ' ink' : ''); b.textContent = t; b.onclick = () => done(i); wrap.append(b); });
    box.insertBefore(wrap, box.querySelector('.btns'));
    d.hidden = false;
    const done = v => { d.hidden = true; wrap.remove(); ok.hidden = false; no.onclick = null; res(v); };
    no.onclick = () => done(null);
  });
}
function toast(msg, undo) {
  const t = $('#toast'); t.innerHTML = ''; const s = document.createElement('span'); s.textContent = msg; t.append(s);
  if (undo) { const b = document.createElement('button'); b.textContent = 'Annuler'; b.onclick = () => { undo(); t.classList.remove('show'); }; t.append(b); }
  t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), undo ? 5000 : 2400);
}

/* ---------- Événements */
$('#pads').addEventListener('pointerdown', e => {
  const el = e.target.closest('.pad'); if (!el) return; e.preventDefault(); audio();
  const i = +el.dataset.i; hitPad(i); recordHit(i); select(i);
  clearTimeout(lpT); lpT = setTimeout(() => { if (!S.rec) openPicker(i); }, 650);
});
let lpT = 0;
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('#pads').addEventListener(ev, () => clearTimeout(lpT));
// glisser un fichier audio sur un pad pour l'y charger
const padDrop = el => $$('#pads .pad').forEach(x => x.classList.toggle('drop', x === el));
$('#pads').addEventListener('dragover', e => { const el = e.target.closest('.pad'); if (el) { e.preventDefault(); padDrop(el); } });
$('#pads').addEventListener('dragleave', e => { if (!e.relatedTarget || !$('#pads').contains(e.relatedTarget)) padDrop(null); });
$('#pads').addEventListener('drop', async e => {
  const el = e.target.closest('.pad'); padDrop(null); if (!el) return; e.preventDefault();
  const f = e.dataTransfer.files[0]; if (!f) return; select(+el.dataset.i); studioPlace = true;
  try { const ab = await f.arrayBuffer(), b = await new Promise((res, rej) => audio().decodeAudioData(ab, res, rej)); await addRaw(b, f.name.replace(/\.[^.]+$/, '')); }
  catch (err) { toast('Ce fichier audio ne peut pas être lu'); }
});
$('#pads').addEventListener('contextmenu', e => e.preventDefault());
$('#pads').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const el = e.target.closest('.pad'); if (el) { e.preventDefault(); e.stopPropagation(); audio(); hitPad(+el.dataset.i); select(+el.dataset.i); } } });
$('#play').onclick = () => S.playing ? stop() : start();
$('#rec').onclick = () => { S.rec = !S.rec; renderTransport(); if (S.rec && !S.playing) start(); };
$('#metro').onclick = () => { S.metro = !S.metro; renderTransport(); savePrefs(); };
const bpmSet = v => { S.kit.bpm = Math.max(40, Math.min(220, Math.round(v))); $('#bpm').textContent = S.kit.bpm; saveKit(); };
for (const [id, dv] of [['#bpmDown', -1], ['#bpmUp', 1]]) {
  let it = 0, to = 0; const el = $(id);
  el.addEventListener('pointerdown', () => { bpmSet(S.kit.bpm + dv); to = setTimeout(() => it = setInterval(() => bpmSet(S.kit.bpm + dv), 70), 400); });
  const end = () => { clearTimeout(to); clearInterval(it); }; el.addEventListener('pointerup', end); el.addEventListener('pointerleave', end); el.addEventListener('pointercancel', end);
}
$('#bpmVal').onclick = async () => { const v = await ask('Tempo (40 à 220 BPM)', { input: '' + S.kit.bpm }); if (v && +v) bpmSet(+v); };
$('#pats').onclick = e => {
  const b = e.target.closest('[data-pat]'); if (!b) return; const i = +b.dataset.pat;
  if (S.playing && i !== S.pat) { S.queued = S.queued === i ? null : i; } else { S.pat = i; S.queued = null; renderSteps(); }
  renderPats();
};
$('#patCopy').onclick = () => {
  const to = (S.pat + 1) % 4, prev = S.kit.pats[to]; S.kit.pats[to] = S.kit.pats[S.pat].map(r => r.slice()); saveKit(); renderPats();
  toast(`Motif ${PL[S.pat]} copié vers ${PL[to]}`, () => { S.kit.pats[to] = prev; saveKit(); renderPats(); });
};
$('#patClear').onclick = () => {
  const prev = S.kit.pats[S.pat]; S.kit.pats[S.pat] = emptyPat(); saveKit(); renderPats(); renderSteps();
  toast('Motif ' + PL[S.pat] + ' effacé', () => { S.kit.pats[S.pat] = prev; saveKit(); renderPats(); renderSteps(); });
};
bindPaint($('#steprow'), true); bindPaint($('#mx'), false);
$('#mx').addEventListener('click', e => { const r = e.target.closest('[data-row]'); if (r) { audio(); const i = +r.dataset.row; select(i); hitPad(i); } });
$$('.tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
$('#kitBtn').onclick = () => { S.libTab = 'kits'; openSheet('lib'); renderLib(); };
$('#setBtn').onclick = () => openSheet('settings');
$('#scrim').onclick = () => closeSheets();
$$('[data-close]').forEach(b => b.onclick = () => closeSheets());
$$('#lib .seg button').forEach(b => b.onclick = () => { S.libTab = b.dataset.lt; renderLib(); });
$('#libBody').addEventListener('click', e => {
  const c = e.target.closest('[data-cat]'); if (c) { S.cat = c.dataset.cat; renderSounds(); return; }
  const a = e.target.closest('[data-a]'); if (!a) return;
  const k = e.target.closest('[data-k]'); if (k) return kitAction(S.kits.find(x => x.id === k.dataset.k), a.dataset.a);
  const r = e.target.closest('[data-id]'); if (r) soundAction(r.dataset.id, a.dataset.a);
});
$('#studioBody').addEventListener('click', e => {
  const g = e.target.closest('[data-gen]'); if (g) { ST.gen = g.dataset.gen; ST.p = Synth.defaults(ST.gen); ST.seed = 7; ST.cat = Synth.GEN[ST.gen].cat; if (!ST.editId) ST.name = Synth.GEN[ST.gen].l + ' perso'; renderStudio(); audio(); studioRender(true); return; }
  const o = e.target.closest('.opt [data-k]'); if (o) { ST.p[o.dataset.k] = +o.dataset.v; o.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === o)); audio(); studioRender(true); }
});
$('#studioBody').addEventListener('input', e => {
  const r = e.target.closest('input[type=range][data-k]'); if (!r) return; const q = Synth.GEN[ST.gen].ps.find(x => x.k === r.dataset.k);
  ST.p[q.k] = +r.value; const o = $(`[data-o="${q.k}"]`); if (o) o.textContent = fmtVal(q, ST.p[q.k]);
  clearTimeout(studioT); studioT = setTimeout(() => studioRender(false), 120);
});
$('#studioBody').addEventListener('change', e => { if (e.target.matches('input[type=range][data-k]')) { clearTimeout(studioT); audio(); studioRender(true); } });
const KEYS = '1234qwerasdfzxcv';
addEventListener('keydown', e => {
  if (e.target.closest('input,select,textarea') || !$('#dlg').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); S.playing ? stop() : start(); return; }
  const k = KEYS.indexOf(e.key.toLowerCase()); if (k < 0 || e.repeat) return;
  const i = ORDER[k]; audio(); hitPad(i); recordHit(i); select(i);
});
addEventListener('resize', () => { if ($('#studio').classList.contains('open')) drawWave(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && S.playing) stop(); });

/* ---------- Démarrage */
(async function boot() {
  await DB.open();
  const [kits, sounds, meta] = await Promise.all([DB.all('kits'), DB.all('sounds'), DB.all('meta')]);
  sounds.forEach(s => S.user.set(s.id, s));
  const prefs = meta.find(m => m.id === 'prefs') || {};
  S.vol = prefs.vol ?? .85; S.metro = !!prefs.metro; S.favs = new Set(prefs.favs || []);
  if (!kits.length) for (const t of Catalog.KITS) { const k = fromTemplate(t); kits.push(k); DB.put('kits', k); }
  else {
    // nouveaux kits d'origine arrivés avec une mise à jour (sans remettre ceux qu'on a supprimés)
    const seen = new Set(prefs.seenKits || ['k-acoustique', 'k-boombap', 'k-trap', 'k-basse', 'k-piano', 'k-guitare', 'k-dj', 'k-ambiance']);
    for (const t of Catalog.KITS) if (!seen.has(t.id) && !kits.some(k => k.id === t.id)) { const k = fromTemplate(t); kits.push(k); DB.put('kits', k); }
  }
  S.kits = kits; S.seenKits = Catalog.KITS.map(t => t.id);
  loadKit(kits.find(k => k.id === prefs.kitId) || kits.find(k => k.id === 'k-boombap') || kits[0]); savePrefs();
  try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { }
})();
}
