/* ============ Спрайты (рисуются один раз в память) ============ */
function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function circ(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); }
function ell(g, x, y, rx, ry, fill, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); g.fillStyle = fill; g.fill(); }
function pl(g, pts, fill, stroke, lw) {
  g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 0.01; g.lineJoin = 'round'; g.stroke(); }
}
function txt(g, s, x, y, size, color, align) {
  g.save(); g.translate(x, y); g.scale(0.01, 0.01);
  g.font = '900 ' + size * 100 + 'px "Arial Black",Arial,sans-serif';
  g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, 0, 0); g.restore();
}
function mk(w, asp, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = Math.ceil(w * asp);
  const g = c.getContext('2d'); g.scale(w, w); g.translate(0.5, asp); fn(g); return c;
}
function glow(g, color, blur) { g.shadowColor = color; g.shadowBlur = blur; }

const SPR = {};
function buildSprites() {
  /* ----- Солнечное утро ----- */
  SPR.pixtree = mk(256, 1.3, (g) => {
    ell(g, 0, -0.02, 0.3, 0.04, 'rgba(0,0,0,.18)');
    g.fillStyle = '#8a5a2b'; g.fillRect(-0.07, -0.5, 0.14, 0.5); g.fillStyle = '#6b4220'; g.fillRect(0.02, -0.5, 0.05, 0.5);
    rr(g, -0.44, -0.78, 0.88, 0.3, 0.08); g.fillStyle = '#27a84f'; g.fill();
    rr(g, -0.34, -1.06, 0.68, 0.34, 0.08); g.fillStyle = '#2fbf5b'; g.fill();
    rr(g, -0.22, -1.28, 0.44, 0.28, 0.08); g.fillStyle = '#3fd36a'; g.fill();
    rr(g, -0.3, -1.0, 0.2, 0.07, 0.03); g.fillStyle = '#9af5ad'; g.fill();
    rr(g, -0.38, -0.72, 0.18, 0.06, 0.03); g.fillStyle = '#7fe896'; g.fill();
    circ(g, 0.2, -0.88, 0.035, '#ff5d6c'); circ(g, -0.1, -0.64, 0.035, '#ff5d6c'); circ(g, 0.3, -0.6, 0.035, '#ffd23f');
  });
  SPR.wifiTower = mk(256, 3, (g) => {
    ell(g, 0, -0.02, 0.2, 0.03, 'rgba(0,0,0,.18)');
    pl(g, [-0.12, 0, 0.12, 0, 0.035, -2.5, -0.035, -2.5], '#f4f8ff', '#c7d6f2', 0.012);
    for (let i = 0; i < 5; i++) { const y = -0.2 - i * 0.45, w = 0.1 - i * 0.017; pl(g, [-w, y, w, y, w - 0.006, y - 0.12, -w + 0.006, y - 0.12], '#ff5d8f'); }
    rr(g, -0.09, -2.56, 0.18, 0.1, 0.03); g.fillStyle = '#2b4fd6'; g.fill();
    g.strokeStyle = '#27e6ff'; g.lineCap = 'round'; g.lineWidth = 0.045;
    [0.13, 0.25, 0.37].forEach((r) => { g.beginPath(); g.arc(0, -2.6, r, -Math.PI * 0.82, -Math.PI * 0.18); g.stroke(); });
    circ(g, 0, -2.6, 0.045, '#fff');
  });
  SPR.balloon = mk(256, 1.5, (g) => {
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(0, -0.62); g.quadraticCurveTo(0.06, -0.3, 0, 0); g.stroke();
    pl(g, [0, -0.6, -0.05, -0.54, 0.05, -0.54], '#d03a4a');
    const gr = g.createRadialGradient(-0.1, -1.1, 0.05, 0, -0.95, 0.4); gr.addColorStop(0, '#ff9aa6'); gr.addColorStop(1, '#e03a52');
    g.beginPath(); g.ellipse(0, -0.95, 0.34, 0.38, 0, 0, TAU); g.fillStyle = gr; g.fill();
    txt(g, '@', 0, -0.93, 0.34, '#fff');
  });
  SPR.bush = mk(256, 0.55, (g) => {
    ell(g, 0, -0.02, 0.45, 0.04, 'rgba(0,0,0,.15)');
    circ(g, -0.22, -0.2, 0.2, '#27a84f'); circ(g, 0.22, -0.2, 0.2, '#27a84f'); circ(g, 0, -0.3, 0.26, '#2fbf5b'); circ(g, -0.08, -0.36, 0.1, '#7fe896');
    circ(g, 0.15, -0.3, 0.035, '#ff5d8f'); circ(g, -0.25, -0.22, 0.035, '#ffd23f');
  });
  SPR.flowers = mk(256, 0.45, (g) => {
    [[-0.3, '#ff5d8f'], [-0.1, '#ffd23f'], [0.12, '#fff'], [0.32, '#b58cff']].forEach(([x, c], i) => {
      g.strokeStyle = '#2fbf5b'; g.lineWidth = 0.025; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -0.22 - (i % 2) * 0.08); g.stroke();
      const y = -0.26 - (i % 2) * 0.08; for (let k = 0; k < 5; k++) circ(g, x + Math.cos(k * 1.256) * 0.06, y + Math.sin(k * 1.256) * 0.06, 0.045, c); circ(g, x, y, 0.035, '#ff9a1f');
    });
  });
  SPR.router = mk(256, 0.8, (g) => {
    ell(g, 0, -0.02, 0.5, 0.05, 'rgba(0,0,0,.2)');
    [[-0.3, -0.7], [0, -0.78], [0.3, -0.7]].forEach(([x, y]) => { g.strokeStyle = '#2b4fd6'; g.lineWidth = 0.05; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -0.36); g.lineTo(x, y); g.stroke(); circ(g, x, y, 0.045, '#27e6ff'); });
    rr(g, -0.46, -0.4, 0.92, 0.38, 0.07); g.fillStyle = '#f4f8ff'; g.fill(); g.strokeStyle = '#b9c9ee'; g.lineWidth = 0.015; g.stroke();
    rr(g, -0.46, -0.16, 0.92, 0.14, 0.05); g.fillStyle = '#2b6cf0'; g.fill();
    [['#35e07a', -0.3], ['#27e6ff', -0.18], ['#ffd23f', -0.06]].forEach(([c, x]) => circ(g, x, -0.28, 0.025, c));
    for (let i = 0; i < 4; i++) rr(g, 0.08 + i * 0.09, -0.32, 0.06, 0.07, 0.015), g.fillStyle = '#243a8a', g.fill();
  });
  /* ----- Облачный сервер ----- */
  SPR.cloud = mk(256, 0.6, (g) => {
    const shape = (dy, col) => { [[-0.3, -0.2, 0.2], [-0.08, -0.32, 0.28], [0.22, -0.26, 0.22], [0.4, -0.16, 0.14], [-0.44, -0.12, 0.12], [0, -0.14, 0.2]].forEach(([x, y, r]) => circ(g, x, y + dy, r, col)); };
    shape(0.05, '#cfc4ff'); shape(0, '#ffffff'); circ(g, -0.12, -0.42, 0.1, '#fff');
  });
  const rack = (alt) => mk(200, 1.9, (g) => {
    ell(g, 0, -0.02, 0.5, 0.04, 'rgba(0,0,0,.2)');
    rr(g, -0.5, -1.9, 1, 1.9, 0.05); g.fillStyle = '#263066'; g.fill(); g.strokeStyle = '#6f7de0'; g.lineWidth = 0.025; g.stroke();
    for (let i = 0; i < 8; i++) {
      const y = -1.82 + i * 0.225; rr(g, -0.42, y, 0.84, 0.18, 0.02); g.fillStyle = '#131a40'; g.fill();
      for (let k = 0; k < 4; k++) { const on = ((i * 3 + k + (alt ? 1 : 0)) % 3) !== 0; circ(g, -0.32 + k * 0.1, y + 0.09, 0.025, on ? ['#35e07a', '#27e6ff', '#ff7ad9', '#ffd23f'][(i + k) % 4] : '#2a3270'); }
      g.fillStyle = '#2f3a80'; for (let k = 0; k < 5; k++) g.fillRect(0.02 + k * 0.08, y + 0.04, 0.05, 0.1);
    }
    glow(g, '#7ab8ff', 20); rr(g, -0.5, -1.9, 1, 0.04, 0.02); g.fillStyle = '#9fd0ff'; g.fill();
  });
  SPR.rack = [rack(false), rack(true)];
  SPR.cube = mk(200, 1, (g) => {
    glow(g, '#27e6ff', 24);
    pl(g, [0, -0.95, 0.42, -0.72, 0, -0.5, -0.42, -0.72], '#aef6ff', '#fff', 0.015);
    pl(g, [-0.42, -0.72, 0, -0.5, 0, -0.04, -0.42, -0.26], '#27a8ff', '#fff', 0.015);
    pl(g, [0.42, -0.72, 0, -0.5, 0, -0.04, 0.42, -0.26], '#ff4fd0', '#fff', 0.015);
    glow(g, 'transparent', 0); txt(g, '01', -0.21, -0.28, 0.2, '#fff'); txt(g, '10', 0.21, -0.28, 0.2, '#fff');
  });
  /* ----- Неоновый закат ----- */
  SPR.palm = mk(256, 2.2, (g) => {
    glow(g, '#ff2fd6', 16);
    g.strokeStyle = '#2a0f5e'; g.lineWidth = 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0.12, -0.9, -0.04, -1.7); g.stroke();
    g.strokeStyle = '#ff2fd6'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(-0.05, 0); g.quadraticCurveTo(0.07, -0.9, -0.09, -1.7); g.stroke(); g.beginPath(); g.moveTo(0.05, 0); g.quadraticCurveTo(0.17, -0.9, 0.01, -1.7); g.stroke();
    glow(g, '#27e6ff', 16); g.lineWidth = 0.05;
    [[-0.5, -1.5, '#27e6ff'], [-0.38, -1.95, '#27e6ff'], [0.48, -1.55, '#27e6ff'], [0.36, -1.98, '#ff2fd6'], [0.0, -2.12, '#ff2fd6'], [-0.1, -1.55, '#ff2fd6']].forEach(([x, y, c]) => {
      g.strokeStyle = c; g.beginPath(); g.moveTo(-0.04, -1.7); g.quadraticCurveTo(x * 0.6 - 0.04, y - 0.12, x, y + (y > -1.6 ? 0.18 : 0.12)); g.stroke();
    });
  });
  SPR.pylon = mk(200, 2.4, (g) => {
    glow(g, '#27e6ff', 18); g.strokeStyle = '#27e6ff'; g.lineWidth = 0.035; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-0.4, 0); g.lineTo(0, -2.3); g.lineTo(0.4, 0); g.stroke();
    glow(g, '#ff2fd6', 18); g.strokeStyle = '#ff2fd6';
    [[0.4, 0.28], [0.9, 0.2], [1.4, 0.13], [1.85, 0.07]].forEach(([y, w]) => { g.beginPath(); g.moveTo(-w, -y); g.lineTo(w, -y); g.stroke(); });
    glow(g, '#ffe14d', 24); circ(g, 0, -2.3, 0.05, '#fff');
  });
  SPR.tower = mk(200, 2.7, (g) => {
    const rnd = rng(7); glow(g, '#ff2fd6', 14);
    rr(g, -0.42, -2.4, 0.84, 2.4, 0.03); g.fillStyle = '#1b0f45'; g.fill(); g.strokeStyle = '#ff2fd6'; g.lineWidth = 0.02; g.stroke();
    glow(g, 'transparent', 0);
    for (let y = 0; y < 14; y++) for (let x = 0; x < 5; x++) { if (rnd() < 0.55) { g.fillStyle = ['#ffe14d', '#27e6ff', '#ff7ad9'][Math.floor(rnd() * 3)]; g.fillRect(-0.34 + x * 0.145, -2.32 + y * 0.16, 0.08, 0.09); } }
    g.strokeStyle = '#ff2fd6'; g.lineWidth = 0.02; g.beginPath(); g.moveTo(0, -2.4); g.lineTo(0, -2.68); g.stroke(); glow(g, '#ff0040', 14); circ(g, 0, -2.68, 0.025, '#ff3355');
  });
  SPR.crystal = mk(200, 1, (g) => {
    glow(g, '#ff2fd6', 20);
    pl(g, [-0.3, 0, -0.22, -0.55, -0.08, 0], '#ff7ae6', '#fff', 0.012);
    pl(g, [-0.1, 0, 0.02, -0.98, 0.18, 0], '#27e6ff', '#fff', 0.012);
    pl(g, [0.12, 0, 0.26, -0.62, 0.36, 0], '#c26bff', '#fff', 0.012);
    glow(g, 'transparent', 0); pl(g, [0.02, -0.98, 0.07, -0.5, 0.0, -0.4], 'rgba(255,255,255,.5)');
  });
  /* ----- гоночные объекты ----- */
  SPR.box = mk(200, 1, (g) => {
    glow(g, '#ffe14d', 26);
    const gr = g.createLinearGradient(-0.4, -0.9, 0.4, -0.1); gr.addColorStop(0, '#ff5fd8'); gr.addColorStop(0.5, '#ffe14d'); gr.addColorStop(1, '#27e6ff');
    rr(g, -0.4, -0.9, 0.8, 0.8, 0.14); g.fillStyle = gr; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 0.035; g.stroke();
    glow(g, 'transparent', 0); txt(g, '?', 0, -0.48, 0.62, '#fff');
    rr(g, -0.34, -0.84, 0.3, 0.07, 0.03); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
  });
  SPR.lag = mk(256, 0.85, (g) => {
    ell(g, 0, -0.02, 0.45, 0.06, 'rgba(0,0,0,.28)');
    const gr = g.createLinearGradient(0, -0.8, 0, 0); gr.addColorStop(0, '#d2b4ff'); gr.addColorStop(1, '#7a4be0');
    g.beginPath(); g.moveTo(-0.44, -0.04); g.bezierCurveTo(-0.5, -0.55, -0.26, -0.8, 0, -0.8); g.bezierCurveTo(0.26, -0.8, 0.5, -0.55, 0.44, -0.04); g.closePath();
    g.fillStyle = gr; g.fill(); g.strokeStyle = '#4b24b8'; g.lineWidth = 0.025; g.stroke();
    g.strokeStyle = '#2b1670'; g.lineWidth = 0.035; g.lineCap = 'round';
    g.beginPath(); g.arc(-0.15, -0.42, 0.07, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.beginPath(); g.arc(0.15, -0.42, 0.07, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    ell(g, 0, -0.26, 0.04, 0.05, '#2b1670'); circ(g, -0.28, -0.3, 0.05, 'rgba(255,120,200,.6)'); circ(g, 0.28, -0.3, 0.05, 'rgba(255,120,200,.6)');
    txt(g, 'z', 0.36, -0.82, 0.2, '#fff'); txt(g, 'Z', 0.46, -0.98, 0.26, '#d9c4ff');
    rr(g, -0.22, -0.72, 0.2, 0.06, 0.03); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();
  });
  SPR.glitch = mk(256, 0.95, (g) => {
    ell(g, 0, -0.02, 0.45, 0.06, 'rgba(0,0,0,.28)');
    glow(g, '#ff2f6d', 18);
    rr(g, -0.42, -0.9, 0.84, 0.86, 0.04); g.fillStyle = '#1a0a3a'; g.fill(); g.strokeStyle = '#ff2f6d'; g.lineWidth = 0.035; g.stroke();
    glow(g, 'transparent', 0);
    g.fillStyle = '#27e6ff'; g.fillRect(-0.36, -0.78, 0.5, 0.1); g.fillStyle = '#ff2f6d'; g.fillRect(-0.1, -0.2, 0.46, 0.1);
    g.fillStyle = 'rgba(255,47,109,.7)'; g.fillRect(-0.42, -0.62, 0.3, 0.07); g.fillStyle = 'rgba(39,230,255,.7)'; g.fillRect(0.14, -0.62, 0.28, 0.07);
    txt(g, '404', -0.015, -0.45, 0.3, '#27e6ff'); txt(g, '404', 0.015, -0.46, 0.3, '#ff2f6d'); txt(g, '404', 0, -0.455, 0.3, '#fff');
  });
  SPR.trap = mk(256, 0.45, (g) => {
    ell(g, 0, -0.1, 0.46, 0.1, '#4b24b8'); ell(g, 0, -0.12, 0.4, 0.085, '#7a4be0'); ell(g, 0, -0.13, 0.28, 0.06, '#35e07a'); ell(g, 0, -0.14, 0.15, 0.035, '#1a0a3a');
    g.strokeStyle = '#d9c4ff'; g.lineWidth = 0.014; g.beginPath(); g.ellipse(0, -0.13, 0.2, 0.045, 0, 0.2, 4.6); g.stroke();
    circ(g, -0.2, -0.26, 0.04, '#b58cff'); circ(g, 0.15, -0.3, 0.06, '#9d6bff'); circ(g, 0.3, -0.22, 0.03, '#35e07a');
  });
  SPR.ping = mk(160, 1, (g) => {
    glow(g, '#27e6ff', 22); g.lineCap = 'round';
    [0.14, 0.26, 0.38].forEach((r, i) => { g.strokeStyle = 'rgba(39,230,255,' + (1 - i * 0.25) + ')'; g.lineWidth = 0.05; g.beginPath(); g.arc(0, -0.5, r, 0, TAU); g.stroke(); });
    circ(g, 0, -0.5, 0.1, '#fff'); glow(g, 'transparent', 0); txt(g, '›', 0.01, -0.52, 0.2, '#0a5a9c');
  });
  SPR.arch = mk(512, 0.52, (g) => {
    const px = 0.47;
    [-px, px].forEach((x) => { rr(g, x - 0.03, -0.46, 0.06, 0.46, 0.015); g.fillStyle = '#2b4fd6'; g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(x - 0.03, -0.1, 0.06, 0.02); g.fillRect(x - 0.03, -0.25, 0.06, 0.02); });
    glow(g, '#27e6ff', 20); rr(g, -0.5, -0.52, 1, 0.14, 0.02); g.fillStyle = '#fff'; g.fill();
    glow(g, 'transparent', 0); g.save(); rr(g, -0.5, -0.52, 1, 0.14, 0.02); g.clip();
    g.fillStyle = '#111'; for (let i = 0; i < 40; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(-0.5 + i * 0.025, -0.52 + j * 0.035, 0.025, 0.035);
    g.restore();
    rr(g, -0.2, -0.505, 0.4, 0.11, 0.02); g.fillStyle = '#1a0a5e'; g.fill(); g.strokeStyle = '#ffe14d'; g.lineWidth = 0.008; g.stroke();
    txt(g, 'ФИНИШ', 0, -0.45, 0.085, '#ffe14d');
  });
}

/* ============ Карты героев (вид сзади) ============ */
function drawKart(g, c, st) {
  const t = st.t, s = clamp(st.steer || 0, -1, 1);
  g.save();
  ell(g, 0, -0.015, 0.54, 0.06, 'rgba(0,0,0,.35)');
  if (st.inv && Math.floor(t * 16) % 2) g.globalAlpha = 0.45;
  let hop = 0;
  if (st.spin) { g.translate(0, -0.04); hop = Math.abs(Math.sin(st.spinA * 0.5)) * 0.18; g.translate(0, -hop); g.scale(Math.cos(st.spinA), 1); }
  g.translate(0, -0.03 - (st.drift ? 0.02 : 0));
  g.rotate(s * 0.06 + (st.drift || 0) * 0.1);
  /* подсветка-кабель под днищем */
  glow(g, c.acc, 12); g.fillStyle = c.acc; rr(g, -0.36, -0.07, 0.72, 0.03, 0.015); g.fill(); glow(g, 'transparent', 0);
  /* колёса */
  [-0.43, 0.43].forEach((x) => {
    rr(g, x - 0.1, -0.31, 0.2, 0.31, 0.055); g.fillStyle = '#14152b'; g.fill();
    g.fillStyle = '#2b2f5c'; for (let i = 0; i < 4; i++) g.fillRect(x - 0.08, -0.27 + i * 0.07, 0.16, 0.02);
    g.fillStyle = c.acc; g.fillRect(x - Math.sign(x) * 0.095 - 0.01, -0.28, 0.02, 0.25);
  });
  /* хвост (за водителем) */
  const wag = Math.sin(t * 7) * 0.02 * (st.boost ? 2 : 1);
  if (c.ear === 'raccoon') {
    g.lineCap = 'round'; g.strokeStyle = c.fur; g.lineWidth = 0.12;
    g.beginPath(); g.moveTo(0.18, -0.46); g.quadraticCurveTo(0.5, -0.62 + wag, 0.34, -1.0); g.stroke();
    g.strokeStyle = c.furD; g.lineWidth = 0.125; g.setLineDash([0.05, 0.075]);
    g.beginPath(); g.moveTo(0.18, -0.46); g.quadraticCurveTo(0.5, -0.62 + wag, 0.34, -1.0); g.stroke(); g.setLineDash([]);
    circ(g, 0.34, -1.0, 0.065, c.furD);
  } else if (c.ear === 'squirrel') {
    g.save(); g.translate(0.17, -0.92); g.rotate(0.3 + wag * 2); ell(g, 0, 0, 0.17, 0.4, c.fur); ell(g, 0.03, -0.04, 0.09, 0.3, c.furL); ell(g, -0.07, 0.05, 0.06, 0.25, c.furD); g.restore();
  } else if (c.ear === 'fox') {
    g.save(); g.translate(0.4, -0.64); g.rotate(-0.55 + wag * 2); ell(g, 0, 0, 0.26, 0.11, c.fur); ell(g, 0.2, 0, 0.1, 0.095, '#fff'); g.restore();
  } else {
    ell(g, 0.02, -0.5, 0.08, 0.05, c.furD);
  }
  /* кузов */
  const bg = g.createLinearGradient(0, -0.5, 0, -0.14); bg.addColorStop(0, c.k1); bg.addColorStop(1, c.k2);
  rr(g, -0.37, -0.46, 0.74, 0.3, 0.09); g.fillStyle = bg; g.fill();
  g.strokeStyle = '#ffd166'; g.lineWidth = 0.022; g.stroke();
  /* оптоволокна по кузову */
  g.lineWidth = 0.012; g.lineCap = 'round';
  [['#27e6ff', -0.4, -0.36], ['#ff7ad9', -0.33, -0.3], ['#ffffff', -0.27, -0.24]].forEach(([col, y0, y1], i) => {
    g.strokeStyle = col; g.beginPath(); g.moveTo(-0.33, y1 - 0.02); g.bezierCurveTo(-0.15, y0 - 0.04 - i * 0.01, 0.15, y1 + 0.06, 0.33, y0 + 0.02); g.stroke();
  });
  /* бампер и фонари */
  rr(g, -0.31, -0.22, 0.62, 0.08, 0.03); g.fillStyle = '#1c2250'; g.fill();
  [-0.22, 0.22].forEach((x) => { glow(g, '#ff2f6d', 10); rr(g, x - 0.06, -0.21, 0.12, 0.05, 0.02); g.fillStyle = st.brake ? '#ff7a7a' : '#ff2f6d'; g.fill(); glow(g, 'transparent', 0); });
  /* выхлопные трубы */
  [-0.15, 0.15].forEach((x) => { rr(g, x - 0.045, -0.2, 0.09, 0.13, 0.03); g.fillStyle = '#aab6d8'; g.fill(); circ(g, x, -0.09, 0.03, '#2a2f55'); });
  if (st.boost) {
    const fl = 0.2 + Math.random() * 0.12;
    [-0.15, 0.15].forEach((x) => {
      g.globalCompositeOperation = 'lighter';
      const fg = g.createLinearGradient(0, -0.09, 0, -0.09 + fl); fg.addColorStop(0, '#fff'); fg.addColorStop(0.3, '#ffd23f'); fg.addColorStop(0.7, '#ff5a1f'); fg.addColorStop(1, 'rgba(255,40,100,0)');
      pl(g, [x - 0.05, -0.09, x + 0.05, -0.09, x, -0.09 + fl], fg); g.globalCompositeOperation = 'source-over';
    });
  }
  /* водитель */
  const hx = s * 0.03;
  g.save(); g.translate(hx * 0.5, 0);
  rr(g, -0.24, -0.74, 0.48, 0.34, 0.13); g.fillStyle = c.hood; g.fill();
  rr(g, -0.24, -0.58, 0.48, 0.18, 0.08); g.fillStyle = c.hoodD; g.globalAlpha *= 0.55; g.fill(); g.globalAlpha = st.inv && Math.floor(t * 16) % 2 ? 0.45 : 1;
  ell(g, 0, -0.74, 0.17, 0.065, c.hoodD);
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.018; g.lineCap = 'round';
  [0.04, 0.075, 0.11].forEach((r) => { g.beginPath(); g.arc(0, -0.5, r, -Math.PI * 0.8, -Math.PI * 0.2); g.stroke(); }); circ(g, 0, -0.5, 0.012, '#fff');
  /* руки */
  [-1, 1].forEach((d) => { g.save(); g.translate(d * 0.27, -0.55); g.rotate(d * (0.3 + s * 0.15)); rr(g, -0.045, -0.02, 0.09, 0.2, 0.045); g.fillStyle = c.hood; g.fill(); circ(g, 0, 0.19, 0.05, c.fur); g.restore(); });
  /* голова */
  g.translate(hx, 0);
  drawHead(g, c, t, st);
  g.restore();
  /* щит */
  if (st.shield) {
    const p = 0.5 + 0.5 * Math.sin(t * 8);
    glow(g, '#27e6ff', 14);
    g.beginPath(); g.ellipse(0, -0.55, 0.64, 0.7, 0, 0, TAU); g.strokeStyle = 'rgba(120,240,255,' + (0.7 + p * 0.3) + ')'; g.lineWidth = 0.025; g.stroke();
    g.fillStyle = 'rgba(39,230,255,' + (0.14 + p * 0.08) + ')'; g.fill(); glow(g, 'transparent', 0);
    g.beginPath(); g.ellipse(-0.25, -0.88, 0.14, 0.07, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill();
  }
  /* звёздочки при вращении */
  if (st.spin) for (let i = 0; i < 3; i++) {
    const a = t * 9 + i * 2.09, x = Math.cos(a) * 0.3, y = -1.28 + Math.sin(a) * 0.07;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1 / Math.max(0.2, Math.abs(Math.cos(st.spinA))), 1);
    pl(g, [0, -0.06, 0.02, -0.02, 0.06, 0, 0.02, 0.02, 0, 0.06, -0.02, 0.02, -0.06, 0, -0.02, -0.02], '#ffe14d', '#fff', 0.008); g.restore();
  }
  g.restore();
}

function drawHead(g, c, t, st) {
  const hy = -0.9;
  const e = c.ear;
  /* уши / колючки — за головой */
  if (e === 'raccoon') {
    [-1, 1].forEach((d) => { circ(g, d * 0.15, hy - 0.15, 0.085, c.fur); circ(g, d * 0.15, hy - 0.15, 0.045, c.furD); });
  } else if (e === 'squirrel') {
    [-1, 1].forEach((d) => { ell(g, d * 0.14, hy - 0.19, 0.065, 0.11, c.fur, d * 0.25); ell(g, d * 0.14, hy - 0.2, 0.03, 0.07, c.furD, d * 0.25); pl(g, [d * 0.14 - 0.02, hy - 0.29, d * 0.14 + 0.02, hy - 0.29, d * 0.14 + d * 0.03, hy - 0.37], c.furD); });
  } else if (e === 'fox') {
    [-1, 1].forEach((d) => { pl(g, [d * 0.22, hy - 0.06, d * 0.17, hy - 0.35, d * 0.03, hy - 0.16], c.fur); pl(g, [d * 0.2, hy - 0.2, d * 0.17, hy - 0.35, d * 0.1, hy - 0.22], '#2a1208'); });
  } else {
    /* ёжик: колючий купол + антенны */
    g.fillStyle = c.furD;
    for (let i = 0; i < 15; i++) {
      const a = Math.PI + (i / 14) * Math.PI, r0 = 0.17, r1 = 0.31 + (i % 2) * 0.04;
      pl(g, [Math.cos(a - 0.14) * r0, hy + Math.sin(a - 0.14) * r0, Math.cos(a) * r1, hy + Math.sin(a) * r1, Math.cos(a + 0.14) * r0, hy + Math.sin(a + 0.14) * r0], i % 3 ? c.furD : '#6b4428');
    }
    g.strokeStyle = '#c8d4ee'; g.lineWidth = 0.014; g.lineCap = 'round';
    [-1, 1].forEach((d) => { g.beginPath(); g.moveTo(d * 0.08, hy - 0.2); g.lineTo(d * 0.17, hy - 0.46); g.stroke(); glow(g, '#27e6ff', 8); circ(g, d * 0.17, hy - 0.46, 0.028 + 0.008 * Math.sin(t * 8 + d), '#27e6ff'); glow(g, 'transparent', 0); });
    [-1, 1].forEach((d) => circ(g, d * 0.2, hy + 0.03, 0.06, '#e9b6a0'));
  }
  /* голова */
  const hg = g.createRadialGradient(-0.05, hy - 0.06, 0.03, 0, hy, 0.24);
  hg.addColorStop(0, c.furL === '#fff3e6' ? c.fur : c.fur); hg.addColorStop(1, c.furD);
  g.beginPath(); g.ellipse(0, hy, 0.215, 0.2, 0, 0, TAU); g.fillStyle = e === 'hedgehog' ? c.fur : hg; g.fill();
  if (e !== 'hedgehog') { g.beginPath(); g.ellipse(0, hy - 0.02, 0.19, 0.17, 0, 0, TAU); g.fillStyle = c.fur; g.fill(); }
  if (e === 'hedgehog') { g.save(); g.beginPath(); g.ellipse(0, hy, 0.215, 0.2, 0, 0, TAU); g.clip(); g.fillStyle = c.furD; g.fillRect(-0.3, hy - 0.3, 0.6, 0.26); for (let i = -4; i <= 4; i++) pl(g, [i * 0.05 - 0.03, hy - 0.04, i * 0.05 + 0.03, hy - 0.04, i * 0.05, hy + 0.06], '#6b4428'); g.restore(); }
  /* затылок: полоски / отметины */
  if (e === 'raccoon') { g.fillStyle = c.furD; g.fillRect(-0.02, hy - 0.2, 0.04, 0.15); }
  if (e === 'fox') { ell(g, 0, hy + 0.1, 0.12, 0.07, c.furL); }
  /* очки: ремешок */
  rr(g, -0.216, hy - 0.045, 0.432, 0.055, 0.02); g.fillStyle = c.strap; g.fill();
  circ(g, 0.19, hy - 0.018, 0.02, '#8a6a12');
}

function kartStateOf(r, t) {
  return { t, steer: r.steerS, boost: r.boost > 0, shield: r.shield > 0, spin: r.spin > 0, spinA: r.spinA, inv: r.inv > 0 && r.spin <= 0 && false, drift: r.drift, brake: r.braking };
}
