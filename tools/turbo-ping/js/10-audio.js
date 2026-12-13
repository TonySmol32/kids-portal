/* ============ Звук и ретровейв-музыка (WebAudio, без файлов) ============ */
const A = { ctx: null, muted: store('mute') === '1', name: '', timer: null, step: 0, next: 0, tr: null, eng: null };

function mf(m) { return 440 * Math.pow(2, (m - 69) / 12); }
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function nm(s) {
  const m = /^([A-G])(#|b)?(\d)$/.exec(s);
  return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
function ch(root, ...n) { return { r: nm(root), c: n.map(nm) }; }

function audioInit() {
  if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  const ctx = (A.ctx = new C());
  A.master = ctx.createGain(); A.master.gain.value = A.muted ? 0 : 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.005; comp.release.value = 0.2;
  A.master.connect(comp); comp.connect(ctx.destination);
  A.mus = ctx.createGain(); A.mus.gain.value = 0.5; A.mus.connect(A.master);
  A.sfx = ctx.createGain(); A.sfx.gain.value = 0.8; A.sfx.connect(A.master);
  A.dly = ctx.createDelay(1); A.dly.delayTime.value = 0.3;
  const fb = ctx.createGain(); fb.gain.value = 0.36;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
  const wet = ctx.createGain(); wet.gain.value = 0.45;
  A.send = ctx.createGain(); A.send.connect(A.dly);
  A.dly.connect(lp); lp.connect(fb); fb.connect(A.dly); lp.connect(wet); wet.connect(A.mus);
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  A.noise = buf;
}

function tone(o) {
  const ctx = A.ctx; if (!ctx) return;
  const osc = ctx.createOscillator();
  osc.type = o.type || 'square';
  osc.frequency.setValueAtTime(o.f, o.t);
  if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), o.t + o.dur);
  if (o.det) osc.detune.value = o.det;
  const g = ctx.createGain(), a = o.a || 0.004, r = o.r || 0.05;
  g.gain.setValueAtTime(0.0001, o.t);
  g.gain.linearRampToValueAtTime(o.vol, o.t + a);
  g.gain.setValueAtTime(o.vol, o.t + Math.max(a, o.dur - r));
  g.gain.linearRampToValueAtTime(0.0001, o.t + o.dur + 0.01);
  let n = osc;
  if (o.lp) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, o.t);
    if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, o.t + o.dur);
    n.connect(f); n = f;
  }
  n.connect(g); g.connect(o.dest || A.mus);
  if (o.send) { const sg = ctx.createGain(); sg.gain.value = o.send; g.connect(sg); sg.connect(A.send); }
  osc.start(o.t); osc.stop(o.t + o.dur + 0.05);
}
function noise(t, dur, vol, ftype, freq, dest, freq2) {
  const ctx = A.ctx; if (!ctx) return;
  const s = ctx.createBufferSource(); s.buffer = A.noise;
  const f = ctx.createBiquadFilter(); f.type = ftype; f.frequency.setValueAtTime(freq, t);
  if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || A.mus);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
function kick(t, v) { tone({ t, f: 165, slide: 42, dur: 0.2, type: 'sine', vol: v, a: 0.002, r: 0.12 }); }
function snare(t, v, long) {
  noise(t, long ? 0.34 : 0.18, v, 'highpass', 1400);
  tone({ t, f: 210, slide: 120, dur: 0.12, type: 'triangle', vol: v * 0.6, r: 0.08 });
}
function hat(t, v, open) { noise(t, open ? 0.16 : 0.045, v, 'highpass', 7500); }

/* ---------- мелодии (16 шагов на такт; '.' — тянуть, '-' — пауза) ---------- */
function parseMel(bars) {
  const out = []; let last = null;
  bars.forEach((b, bi) => {
    const tk = b.trim().split(/\s+/);
    for (let si = 0; si < 16; si++) {
      const t = tk[si];
      if (t === '.' && last) { last.len++; out[bi * 16 + si] = null; }
      else if (t === '-' || t === '.' || t === undefined) { last = null; out[bi * 16 + si] = null; }
      else { last = { n: nm(t), len: 1 }; out[bi * 16 + si] = last; }
    }
  });
  return out;
}

const TRACKS_MUSIC = {
  /* Неоновый закат — классический ретровейв, ля минор */
  neon: {
    style: 'neon', bpm: 112, lead: 'sawtooth', leadVol: 0.11, leadLp: 3600, arpVol: 0.05, padVol: 0.035,
    bars: [ch('A2','A3','C4','E4'), ch('F2','F3','A3','C4'), ch('C3','C4','E4','G4'), ch('G2','G3','B3','D4'),
           ch('A2','A3','C4','E4'), ch('F2','F3','A3','C4'), ch('C3','C4','E4','G4'), ch('G2','G3','B3','D4')],
    arp: [0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1],
    mel: parseMel([
      'E5 . . . A5 . . . C6 . . . B5 . A5 .',
      'A5 . . . F5 . . . A5 . . . G5 . F5 .',
      'G5 . . . E5 . . . G5 . . . C6 . . .',
      'B5 . . . A5 . G5 . D5 . . . B4 . . .',
      'A5 . C6 . E6 . . . D6 . C6 . A5 . . .',
      'C6 . . . A5 . F5 . A5 . . . C6 . . .',
      'E6 . . . D6 . C6 . G5 . . . E5 . G5 .',
      'D6 . . . B5 . G5 . B5 . . . A5 . . .'])
  },
  /* Солнечное утро — бодрая, соль мажор */
  sunny: {
    style: 'sunny', bpm: 128, lead: 'square', leadVol: 0.07, leadLp: 5200, arpVol: 0.045, padVol: 0.03,
    bars: [ch('G2','G4','B4','D5'), ch('D3','D4','F#4','A4'), ch('E3','E4','G4','B4'), ch('C3','C4','E4','G4'),
           ch('G2','G4','B4','D5'), ch('D3','D4','F#4','A4'), ch('E3','E4','G4','B4'), ch('C3','C4','E4','G4')],
    arp: [0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2],
    mel: parseMel([
      'B5 . D6 . G6 . . . D6 . B5 . G5 . . .',
      'A5 . D6 . F#6 . . . D6 . A5 . F#5 . . .',
      'G5 . B5 . E6 . . . B5 . G5 . B5 . . .',
      'E6 . D6 . C6 . B5 . C6 . . . G5 . . .',
      'D6 . . D6 B5 . G5 . B5 . D6 . G6 . . .',
      'F#6 . . F#6 D6 . A5 . D6 . F#6 . A6 . . .',
      'G6 . F#6 . E6 . B5 . G5 . E5 . G5 . B5 .',
      'C6 . E6 . G6 . E6 . D6 . . . C6 . . .'])
  },
  /* Облачный сервер — мечтательная, фа мажор */
  cloud: {
    style: 'cloud', bpm: 104, lead: 'triangle', leadVol: 0.16, leadLp: 4200, arpVol: 0.07, padVol: 0.04,
    bars: [ch('F2','F4','A4','C5','E5'), ch('A2','A3','C4','E4','G4'), ch('Bb2','Bb3','D4','F4','A4'), ch('C3','C4','E4','G4','D5'),
           ch('F2','F4','A4','C5','E5'), ch('A2','A3','C4','E4','G4'), ch('Bb2','Bb3','D4','F4','A4'), ch('C3','C4','E4','G4','D5')],
    arp: [0, 0, 1, 0, 2, 0, 3, 0, 4, 0, 3, 0, 2, 0, 1, 0],
    mel: parseMel([
      'C6 . . . . . A5 . C6 . . . F6 . . .',
      'E6 . . . C6 . . . A5 . . . C6 . E6 .',
      'D6 . . . F6 . . . A6 . . . F6 . D6 .',
      'E6 . . . D6 . C6 . G5 . . . - . . .',
      'A5 . C6 . F6 . . . E6 . C6 . A5 . . .',
      'G5 . . . C6 . E6 . G6 . . . E6 . C6 .',
      'F6 . . . D6 . . . Bb5 . . . D6 . F6 .',
      'G6 . . . E6 . D6 . C6 . . . - . . .'])
  },
};
TRACKS_MUSIC.menu = Object.assign({}, TRACKS_MUSIC.neon, { bpm: 100, style: 'menu' });

function playStep(tr, step, t) {
  const sd = 60 / tr.bpm / 4, s = step % 16, b = Math.floor(step / 16) % 8, bar = tr.bars[b];
  const st = tr.style;
  const last = b === 7 && s >= 14;
  /* ударные */
  if (st === 'neon' || st === 'menu') {
    if (s % 4 === 0) kick(t, st === 'menu' ? 0.5 : 0.7);
    if (s === 4 || s === 12) snare(t, 0.34, true);
    if (last && st === 'neon') snare(t, 0.2);
    if (s % 4 === 2) hat(t, 0.1, true); else if (st === 'neon' && s % 2 === 1) hat(t, 0.04);
  } else if (st === 'sunny') {
    if (s === 0 || s === 4 || s === 8 || s === 12 || s === 10) kick(t, 0.62);
    if (s === 4 || s === 12) snare(t, 0.3);
    if (s % 2 === 0) hat(t, s % 4 === 2 ? 0.1 : 0.06);
    if (b % 4 === 3 && s === 15) snare(t, 0.16);
  } else {
    if (s === 0 || s === 8 || s === 11) kick(t, 0.5);
    if (s === 4 || s === 12) snare(t, 0.24, true);
    if (s % 2 === 0) hat(t, 0.045); else if (s % 4 === 3) hat(t, 0.025, true);
  }
  /* бас */
  const r = bar.r;
  if (st === 'neon' || st === 'menu') {
    if (s % 2 === 0) tone({ t, f: mf(r), dur: sd * 1.7, type: 'sawtooth', vol: 0.17, lp: 700, lp2: 260, r: 0.04 });
  } else if (st === 'sunny') {
    const o = { 0: 0, 3: 12, 6: 0, 8: 0, 11: 12, 14: 7 }[s];
    if (o !== undefined) tone({ t, f: mf(r + o), dur: sd * 1.8, type: 'sawtooth', vol: 0.16, lp: 900, lp2: 300, r: 0.04 });
  } else {
    if (s === 0) tone({ t, f: mf(r), dur: sd * 7, type: 'sine', vol: 0.3, r: 0.1 });
    if (s === 8) tone({ t, f: mf(r + 12), dur: sd * 3, type: 'triangle', vol: 0.2 });
    if (s === 11) tone({ t, f: mf(r + 7), dur: sd * 4, type: 'sine', vol: 0.2 });
  }
  /* арпеджио */
  const ap = tr.arp[s], arpOn = st === 'cloud' ? s % 2 === 0 : st === 'sunny' ? true : true;
  if (arpOn && !(st === 'menu' && b % 2 === 1 && false)) {
    const len = bar.c.length, nn = bar.c[ap % len] + 12 * Math.floor(ap / len) + (st === 'cloud' ? 12 : 12);
    tone({ t, f: mf(nn), dur: sd * (st === 'cloud' ? 1.8 : 0.9), type: st === 'cloud' ? 'sine' : 'square', vol: tr.arpVol, lp: 3000, send: st === 'cloud' ? 0.9 : 0.5, r: 0.03 });
  }
  /* пэд */
  if (s === 0) bar.c.forEach((n, i) => {
    tone({ t, f: mf(n), dur: sd * 16, type: 'sawtooth', vol: tr.padVol, det: i % 2 ? 9 : -9, lp: 1100, a: 0.25, r: 0.5 });
  });
  /* мелодия */
  const L = tr.mel[b * 16 + s];
  if (L && st !== 'menu' || (L && st === 'menu')) {
    const dur = sd * L.len * 0.96;
    tone({ t, f: mf(L.n), dur, type: tr.lead, vol: tr.leadVol, lp: tr.leadLp, send: 0.55, a: 0.006, r: 0.05 });
    if (tr.lead === 'sawtooth') tone({ t, f: mf(L.n), dur, type: 'sawtooth', vol: tr.leadVol * 0.7, det: 12, lp: tr.leadLp, a: 0.006, r: 0.05 });
    if (tr.lead === 'triangle') tone({ t, f: mf(L.n + 12), dur, type: 'sine', vol: tr.leadVol * 0.35, send: 0.6, r: 0.05 });
  }
}

function musicTick() {
  const ctx = A.ctx, tr = A.tr; if (!ctx || !tr) return;
  const sd = 60 / tr.bpm / 4;
  if (A.next < ctx.currentTime - 0.3) A.next = ctx.currentTime + 0.05;
  while (A.next < ctx.currentTime + 0.16) { playStep(tr, A.step, A.next); A.next += sd; A.step++; }
}
function playMusic(name) {
  if (!A.ctx) { A.want = name; return; }
  if (A.name === name && A.timer) return;
  stopMusic();
  const tr = TRACKS_MUSIC[name]; if (!tr) return;
  A.tr = tr; A.name = name; A.step = 0; A.next = A.ctx.currentTime + 0.08;
  A.dly.delayTime.value = (60 / tr.bpm) * 0.75;
  A.timer = setInterval(musicTick, 25);
}
function stopMusic() { if (A.timer) clearInterval(A.timer); A.timer = null; A.name = ''; A.tr = null; }
function setMuted(m) {
  A.muted = m; store('mute', m ? '1' : '0');
  if (A.master) A.master.gain.setTargetAtTime(m ? 0 : 0.9, A.ctx.currentTime, 0.03);
  $('b-mute').textContent = m ? '🔇' : '🔊';
}

/* ---------- звуковые эффекты ---------- */
const SFX = {
  click() { if (!A.ctx) return; const t = A.ctx.currentTime; tone({ t, f: 660, dur: 0.07, type: 'square', vol: 0.12, dest: A.sfx }); tone({ t: t + 0.06, f: 990, dur: 0.09, type: 'square', vol: 0.1, dest: A.sfx }); },
  beep(hi) { if (!A.ctx) return; const t = A.ctx.currentTime; tone({ t, f: hi ? 880 : 440, dur: hi ? 0.5 : 0.22, type: 'square', vol: 0.16, dest: A.sfx, lp: 3000 }); },
  pickup() { if (!A.ctx) return; const t = A.ctx.currentTime; [72, 76, 79, 84].forEach((n, i) => tone({ t: t + i * 0.055, f: mf(n), dur: 0.1, type: 'square', vol: 0.11, dest: A.sfx, send: 0.2 })); },
  boost() { if (!A.ctx) return; const t = A.ctx.currentTime; noise(t, 0.7, 0.28, 'bandpass', 400, A.sfx, 3500); tone({ t, f: 180, slide: 900, dur: 0.5, type: 'sawtooth', vol: 0.12, dest: A.sfx, lp: 2400 }); },
  hit() { if (!A.ctx) return; const t = A.ctx.currentTime; noise(t, 0.3, 0.4, 'lowpass', 1800, A.sfx, 200); tone({ t, f: 220, slide: 60, dur: 0.35, type: 'sawtooth', vol: 0.2, dest: A.sfx }); },
  bump() { if (!A.ctx) return; const t = A.ctx.currentTime; noise(t, 0.12, 0.25, 'lowpass', 900, A.sfx); tone({ t, f: 140, slide: 70, dur: 0.1, type: 'square', vol: 0.12, dest: A.sfx }); },
  fire() { if (!A.ctx) return; const t = A.ctx.currentTime; tone({ t, f: 1400, slide: 500, dur: 0.25, type: 'sine', vol: 0.2, dest: A.sfx, send: 0.4 }); tone({ t: t + 0.12, f: 1400, slide: 500, dur: 0.25, type: 'sine', vol: 0.12, dest: A.sfx }); },
  shield() { if (!A.ctx) return; const t = A.ctx.currentTime; [76, 83, 88].forEach((n, i) => tone({ t: t + i * 0.06, f: mf(n), dur: 0.25, type: 'triangle', vol: 0.15, dest: A.sfx, send: 0.4 })); },
  pop() { if (!A.ctx) return; const t = A.ctx.currentTime; noise(t, 0.2, 0.3, 'highpass', 2000, A.sfx); tone({ t, f: 900, slide: 200, dur: 0.15, type: 'sine', vol: 0.15, dest: A.sfx }); },
  drift(lvl) { if (!A.ctx) return; const t = A.ctx.currentTime; tone({ t, f: lvl > 1 ? 1320 : 990, dur: 0.12, type: 'square', vol: 0.09, dest: A.sfx }); tone({ t: t + 0.07, f: lvl > 1 ? 1760 : 1320, dur: 0.12, type: 'square', vol: 0.09, dest: A.sfx }); },
  pad() { if (!A.ctx) return; const t = A.ctx.currentTime; tone({ t, f: 300, slide: 1200, dur: 0.3, type: 'sawtooth', vol: 0.1, dest: A.sfx, lp: 2500 }); },
  lap() { if (!A.ctx) return; const t = A.ctx.currentTime; [67, 72, 76, 79].forEach((n, i) => tone({ t: t + i * 0.09, f: mf(n), dur: 0.16, type: 'square', vol: 0.12, dest: A.sfx, send: 0.3 })); },
  finish() { if (!A.ctx) return; const t = A.ctx.currentTime; [72, 76, 79, 84, 79, 84, 88, 91].forEach((n, i) => { tone({ t: t + i * 0.12, f: mf(n), dur: 0.2, type: 'square', vol: 0.12, dest: A.sfx, send: 0.4 }); tone({ t: t + i * 0.12, f: mf(n - 12), dur: 0.2, type: 'sawtooth', vol: 0.08, dest: A.sfx, lp: 1500 }); }); },
  lose() { if (!A.ctx) return; const t = A.ctx.currentTime; [67, 64, 60].forEach((n, i) => tone({ t: t + i * 0.2, f: mf(n), dur: 0.3, type: 'triangle', vol: 0.15, dest: A.sfx, send: 0.3 })); },
};

/* звук двигателя */
function engineStart() {
  if (!A.ctx || A.eng) return;
  const ctx = A.ctx, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 55; o2.frequency.value = 27.5;
  f.type = 'lowpass'; f.frequency.value = 380; g.gain.value = 0;
  o.connect(f); o2.connect(f); f.connect(g); g.connect(A.sfx);
  o.start(); o2.start();
  A.eng = { o, o2, g, f };
}
function engineSet(sp, boost) {
  const e = A.eng; if (!e) return; const t = A.ctx.currentTime;
  const fr = 48 + sp * 90 + (boost ? 25 : 0);
  e.o.frequency.setTargetAtTime(fr, t, 0.08); e.o2.frequency.setTargetAtTime(fr / 2, t, 0.08);
  e.f.frequency.setTargetAtTime(260 + sp * 700, t, 0.08);
  e.g.gain.setTargetAtTime(0.028 + sp * 0.035, t, 0.08);
}
function engineStop() {
  const e = A.eng; if (!e) return; A.eng = null;
  try { e.g.gain.setTargetAtTime(0, A.ctx.currentTime, 0.05); setTimeout(() => { try { e.o.stop(); e.o2.stop(); } catch (x) {} }, 400); } catch (x) {}
}
