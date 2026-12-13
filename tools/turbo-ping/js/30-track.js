/* ============ Трассы ============ */
const THEMES = [
  { id: 'sunny', name: 'Солнечное утро', music: 'sunny', emoji: '☀️', diff: 1, ai: 0.93,
    blurb: 'Тёплый старт: широкие повороты, пиксельные деревья и воздушные шарики-«собачки».',
    cardBg: 'linear-gradient(#58c8ff,#bff0ff 60%,#7be495 60%)',
    skyTop: '#4fb8ff', skyMid: '#a8e6ff', skyBot: '#fff4c4', fog: '#d9f6ff',
    ground: ['#7be495', '#6ad886'], road: ['#4a6cf0', '#4263e6'], rumble: ['#ffffff', '#38d9f5'], lane: '#d9f6ff', edge: '#8fe9ff', fib: ['#27e6ff', '#ff7ad9'], grid: null,
    layout: [['s', 60], ['c', 100, 1.8], ['s', 40], ['c', 100, -2.1], ['s', 30], ['h', 120, 18], ['ch', 100, 2.6, -18], ['s', 40], ['c', 80, -2.8], ['c', 80, 2.4], ['s', 50], ['h', 90, 10], ['h', 90, -10], ['c', 120, -3], ['s', 50], ['c', 90, 2.2], ['s', 80]],
    scen: [['pixtree', 0.9, 5], ['pixtree', 1.1, 2], ['wifiTower', 0.42, 2], ['balloon', 0.5, 2, 0.5], ['bush', 0.6, 3], ['flowers', 0.4, 3], ['router', 0.9, 1]],
    density: 0.5, seed: 11 },
  { id: 'cloud', name: 'Облачный сервер', music: 'cloud', emoji: '☁️', diff: 2, ai: 0.965,
    blurb: 'Над облаками, среди мигающих серверов. Больше горок и крутых виражей!',
    cardBg: 'linear-gradient(#9b8cff,#ffd6f3 60%,#fff 60%)',
    skyTop: '#7f6bff', skyMid: '#c9b5ff', skyBot: '#ffe6f7', fog: '#f6ddff',
    ground: ['#ffffff', '#ece6ff'], road: ['#4b5bd6', '#4453c9'], rumble: ['#ff7ad9', '#ffffff'], lane: '#ffffff', edge: '#ffb3ee', fib: ['#ff7ad9', '#27e6ff'], grid: null,
    layout: [['s', 50], ['c', 90, 2.4], ['c', 90, -2.6], ['h', 100, 22], ['c', 110, 3.2], ['h', 100, -22], ['s', 40], ['ch', 100, -3, 14], ['c', 70, 3.4], ['h', 80, -14], ['s', 30], ['c', 110, -3.6], ['c', 80, 3], ['s', 40], ['h', 90, 16], ['ch', 100, 2.8, -16], ['c', 100, -2.6], ['s', 70]],
    scen: [['cloud', 1.8, 5], ['cloud', 1.2, 4], ['rack', 0.55, 4], ['cube', 0.4, 2, 1.1], ['wifiTower', 0.42, 2], ['balloon', 0.5, 1, 0.5]],
    density: 0.7, seed: 23 },
  { id: 'neon', name: 'Неоновый закат', music: 'neon', emoji: '🌆', diff: 3, ai: 0.99,
    blurb: 'Ретровейв-закат, неоновые пальмы и резкие повороты. Только для настоящих гонщиков!',
    cardBg: 'linear-gradient(#180a46,#c2358f 55%,#ff9a5c 60%,#1a0838 60%)',
    skyTop: '#150a3b', skyMid: '#8a2aa8', skyBot: '#ff8a5c', fog: '#c2358f',
    ground: ['#1b0b40', '#230f52'], road: ['#2b1c74', '#261866'], rumble: ['#ff2fd6', '#27e6ff'], lane: '#27e6ff', edge: '#ff7ae6', fib: ['#ff2fd6', '#ffe14d'], grid: '#ff2fd6',
    layout: [['s', 40], ['c', 90, 3], ['c', 70, -3.6], ['s', 20], ['h', 100, 24], ['c', 100, 4.2], ['h', 90, -24], ['c', 90, -4], ['c', 90, 3.4], ['s', 30], ['ch', 110, -3.8, 16], ['c', 60, 4.6], ['h', 70, -16], ['c', 100, -4.4], ['s', 20], ['c', 90, 3.8], ['c', 90, -3.8], ['h', 100, 20], ['ch', 100, 4, -20], ['s', 60]],
    scen: [['palm', 0.85, 5], ['pylon', 0.7, 3], ['tower', 0.9, 3], ['crystal', 0.55, 2], ['wifiTower', 0.42, 1]],
    density: 0.9, seed: 37 },
];

function mkPt(z, y) { return { world: { y, z }, camera: { x: 0, y: 0, z: 0 }, screen: { x: 0, y: 0, w: 0, scale: 0 } }; }

function buildTrack(theme) {
  const segs = [];
  const lastY = () => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const add = (curve, y) => {
    const n = segs.length;
    segs.push({ index: n, p1: mkPt(n * SEG, lastY()), p2: mkPt(n * SEG + SEG, y), curve, cr: curve / CURVE_K, alt: Math.floor(n / 3) % 2, sprites: [], objs: [], pad: null, checker: false, clip: 0, vis: false });
  };
  const road = (en, ho, le, curve, hy) => {
    const sy = lastY(), ey = sy + hy * SEG, tot = en + ho + le;
    for (let n = 0; n < en; n++) add(easeIn(0, curve, n / en), easeIO(sy, ey, n / tot));
    for (let n = 0; n < ho; n++) add(curve, easeIO(sy, ey, (en + n) / tot));
    for (let n = 0; n < le; n++) add(easeIO(curve, 0, n / le), easeIO(sy, ey, (en + ho + n) / tot));
  };
  theme.layout.forEach((s) => {
    const n = s[1];
    if (s[0] === 's') road(0, n, 0, 0, 0);
    else if (s[0] === 'c') road(Math.round(n * 0.3), Math.round(n * 0.4), Math.round(n * 0.3), s[2], 0);
    else if (s[0] === 'h') road(Math.round(n / 3), Math.round(n / 3), Math.round(n / 3), 0, s[2]);
    else if (s[0] === 'ch') road(Math.round(n * 0.3), Math.round(n * 0.4), Math.round(n * 0.3), s[2], s[3]);
  });
  const back = -lastY() / SEG;
  road(30, 0, 30, 0, back);
  segs[segs.length - 1].p2.world.y = 0;

  const N = segs.length, R = rng(theme.seed);
  segs[N - 1].checker = true; segs[N - 2].checker = true;
  segs[0].sprites.push({ k: 'arch', off: 0, f: 2.38 });
  const used = new Array(N).fill(false);
  const mark = (i, r) => { for (let k = -r; k <= r; k++) used[mod(i + k, N)] = true; };
  mark(0, 30); for (let k = 1; k <= 30; k++) used[N - k] = true;

  /* ускорители */
  const boxes = [];
  let i = 70 + Math.floor(R() * 30);
  while (i < N - 60) {
    if (!used[i]) {
      const cx = [-0.5, 0, 0.5][Math.floor(R() * 3)];
      for (let k = 0; k < 4; k++) segs[i + k].pad = { x: cx, w: 0.3 };
      mark(i, 8);
    }
    i += 110 + Math.floor(R() * 60);
  }
  /* коробки с бонусами */
  i = 40 + Math.floor(R() * 40);
  while (i < N - 40) {
    if (!used[i]) {
      [-0.58, 0, 0.58].forEach((x) => { const o = { k: 'box', x, active: true, cd: 0, hw: 0.17 }; segs[i].objs.push(o); boxes.push(o); });
      mark(i, 10);
    }
    i += 150 + Math.floor(R() * 40);
  }
  /* препятствия */
  const step = Math.round(52 - 22 * theme.density);
  i = 70;
  while (i < N - 40) {
    if (!used[i]) {
      const k = R() < 0.5 ? 'lag' : 'glitch';
      const lanes = [-0.7, -0.35, 0, 0.35, 0.7];
      const a = lanes[Math.floor(R() * 5)];
      segs[i].objs.push({ k, x: a, hw: 0.19 });
      if (R() < 0.45 * theme.density + 0.1) {
        const b = a + (a > 0 ? -0.7 : 0.7);
        segs[i].objs.push({ k: R() < 0.5 ? 'lag' : 'glitch', x: b, hw: 0.19 });
      }
      mark(i, 6);
    }
    i += step + Math.floor(R() * 24);
  }
  /* декорации */
  const wsum = theme.scen.reduce((s, e) => s + e[2], 0);
  for (let n = 3; n < N; n += 3 + Math.floor(R() * 4)) {
    for (const side of [-1, 1]) {
      if (R() < 0.18) continue;
      let r = R() * wsum, e = theme.scen[0];
      for (const c of theme.scen) { r -= c[2]; if (r <= 0) { e = c; break; } }
      const f = e[1] * (0.85 + R() * 0.3);
      const off = side * (1.28 + f / 2 + R() * R() * 3.2);
      segs[n].sprites.push({ k: e[0], off, f, lift: e[3] || 0, alt: n });
    }
  }
  return { segs, N, boxes };
}

/* ============ Фон: небо и слои-горизонт ============ */
function buildBackground(theme) {
  const sky = document.createElement('canvas'); sky.width = W; sky.height = H;
  const g = sky.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, H / 2 + 10);
  gr.addColorStop(0, theme.skyTop); gr.addColorStop(0.6, theme.skyMid); gr.addColorStop(1, theme.skyBot);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const R = rng(theme.seed + 5);
  if (theme.id === 'sunny') {
    const sg = g.createRadialGradient(700, 120, 10, 700, 120, 150); sg.addColorStop(0, 'rgba(255,255,230,1)'); sg.addColorStop(0.25, 'rgba(255,240,150,.9)'); sg.addColorStop(1, 'rgba(255,240,150,0)');
    g.fillStyle = sg; g.fillRect(450, 0, 500, 300); circ(g, 700, 120, 46, '#fff6a8');
  } else if (theme.id === 'cloud') {
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.4 + R() * 0.6) + ')'; g.fillRect(R() * W, R() * 150, 2, 2); }
    const sg = g.createRadialGradient(240, 130, 5, 240, 130, 90); sg.addColorStop(0, '#fff'); sg.addColorStop(0.4, 'rgba(255,230,250,.9)'); sg.addColorStop(1, 'rgba(255,230,250,0)');
    g.fillStyle = sg; g.fillRect(100, 0, 300, 280);
  } else {
    for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + R() * 0.7) + ')'; g.fillRect(R() * W, R() * 170, 2, 2); }
    const cx = W / 2, cy = H / 2 - 18;
    g.save(); g.beginPath(); g.rect(0, 0, W, H / 2 + 6); g.clip();
    const sg = g.createLinearGradient(0, cy - 120, 0, cy + 100); sg.addColorStop(0, '#fff36b'); sg.addColorStop(0.5, '#ff9a5c'); sg.addColorStop(1, '#ff2f9f');
    glow(g, '#ff4fa3', 50); circ(g, cx, cy, 120, sg); glow(g, 'transparent', 0);
    g.fillStyle = theme.skyBot;
    for (let k = 0; k < 8; k++) g.fillRect(cx - 130, cy + 5 + k * 12 + k * k * 0.9, 260, 2 + k * 1.3);
    g.restore();
  }
  const P = W * 2;
  const layer = (draw, h) => { const c = document.createElement('canvas'); c.width = P; c.height = h; const x = c.getContext('2d'); draw(x, h); return c; };
  const wrap = (x, f, w) => { f(x); if (x + w > P) f(x - P); };
  const layers = [];
  if (theme.id === 'sunny') {
    layers.push({ img: layer((x, h) => { const r = rng(3); for (let i = 0; i < 9; i++) { const cx = (i / 9) * P + r() * 100, cy = 30 + r() * 120, s = 0.7 + r() * 0.8; wrap(cx, (o) => { x.fillStyle = 'rgba(255,255,255,.92)'; [[0, 0, 36], [38, -10, 46], [84, 2, 34], [42, 8, 34]].forEach(([dx, dy, rr2]) => { x.beginPath(); x.arc(o + dx * s, cy + dy * s, rr2 * s, 0, TAU); x.fill(); }); }, 200); } }, 240), speed: 0.35, y: 0 });
    layers.push({ img: layer((x, h) => { const r = rng(4); x.fillStyle = '#5fc9a6'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 40; i++) x.lineTo((i / 40) * P, h - 60 - 30 * Math.sin(i * 0.9) - 26 * Math.sin(i * 0.37 + 1)); x.lineTo(P, h); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 40; i++) x.lineTo((i / 40) * P, h - 44 - 30 * Math.sin(i * 0.9) - 26 * Math.sin(i * 0.37 + 1)); x.lineTo(P, h); x.fill(); }, 150), speed: 0.8, y: H / 2 - 150 + 22 });
    layers.push({ img: layer((x, h) => { x.fillStyle = '#42c08a'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 60; i++) x.lineTo((i / 60) * P, h - 34 - 22 * Math.sin(i * 1.3 + 2) - 12 * Math.sin(i * 0.5)); x.lineTo(P, h); x.fill(); for (let i = 0; i < 16; i++) { const px = (i / 16) * P + 40; x.fillStyle = '#2fa86f'; x.fillRect(px, h - 70, 14, 36); x.fillStyle = '#3fd36a'; x.fillRect(px - 8, h - 92, 30, 30); } }, 110), speed: 1.4, y: H / 2 - 110 + 22 });
  } else if (theme.id === 'cloud') {
    layers.push({ img: layer((x, h) => { const r = rng(5); for (let i = 0; i < 12; i++) { const cx = (i / 12) * P + r() * 80, cy = 40 + r() * 150, s = 1 + r() * 1.1; wrap(cx, (o) => { x.fillStyle = 'rgba(255,255,255,.55)'; [[0, 0, 40], [44, -14, 52], [96, 0, 38], [48, 10, 40]].forEach(([dx, dy, r2]) => { x.beginPath(); x.arc(o + dx * s, cy + dy * s, r2 * s, 0, TAU); x.fill(); }); }, 260); } }, 300), speed: 0.3, y: 0 });
    layers.push({ img: layer((x, h) => { const r = rng(6); let px = 0; while (px < P) { const bw = 30 + r() * 50, bh = 40 + r() * 90; x.fillStyle = '#a392f5'; x.fillRect(px, h - bh, bw, bh); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(px, h - bh, bw, 5); for (let k = 0; k < bh / 14; k++) { x.fillStyle = r() < 0.5 ? '#ff7ad9' : '#27e6ff'; x.fillRect(px + 6, h - bh + 10 + k * 14, 4, 4); x.fillRect(px + bw - 12, h - bh + 14 + k * 14, 4, 4); } px += bw + 4 + r() * 18; } }, 170), speed: 0.8, y: H / 2 - 170 + 24 });
    layers.push({ img: layer((x, h) => { const r = rng(8); for (let i = 0; i < 28; i++) { const cx = (i / 28) * P + r() * 20, rr2 = 28 + r() * 30; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, h - rr2 * 0.55, rr2, 0, TAU); x.fill(); x.fillStyle = '#e5dcff'; x.beginPath(); x.arc(cx + 8, h - rr2 * 0.2, rr2 * 0.6, 0, TAU); x.fill(); } x.fillStyle = '#fff'; x.fillRect(0, h - 22, P, 22); }, 90), speed: 1.4, y: H / 2 - 90 + 20 });
  } else {
    layers.push({ img: layer((x, h) => { const r = rng(9); x.fillStyle = '#2a0f5e'; x.strokeStyle = '#ff2fd6'; x.lineWidth = 2; glow(x, '#ff2fd6', 8); x.beginPath(); x.moveTo(0, h); let px = 0; while (px < P) { const pk = 50 + r() * 70, w = 70 + r() * 90; x.lineTo(px + w * 0.5, h - pk); x.lineTo(px + w, h - 10); px += w; } x.lineTo(P, h); x.closePath(); x.fill(); x.stroke(); glow(x, 'transparent', 0); }, 150), speed: 0.45, y: H / 2 - 150 + 22 });
    layers.push({ img: layer((x, h) => { const r = rng(10); let px = 0; while (px < P) { const bw = 26 + r() * 40, bh = 36 + r() * 84; x.fillStyle = '#160a3c'; x.fillRect(px, h - bh, bw, bh); x.fillStyle = '#ff2fd6'; x.fillRect(px, h - bh, bw, 2); for (let k = 0; k < bh / 11; k++) for (let m = 0; m < bw / 10; m++) if (r() < 0.4) { x.fillStyle = ['#ffe14d', '#27e6ff', '#ff7ad9'][Math.floor(r() * 3)]; x.fillRect(px + 4 + m * 10, h - bh + 8 + k * 11, 4, 4); } px += bw + 3 + r() * 10; } }, 140), speed: 1.0, y: H / 2 - 140 + 22 });
  }
  return { sky, layers, off: layers.map(() => 0) };
}
