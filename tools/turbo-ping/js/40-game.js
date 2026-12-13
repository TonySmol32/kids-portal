/* ============ Игровая логика ============ */
const cv = $('cv'), ctx = cv.getContext('2d');
const G = {
  mode: 'title', rs: 'idle', char: 0, track: 0, T: 0, time: 0, cd: 0,
  segs: [], N: 0, TL: 0, boxes: [], racers: [], player: null, proj: [], parts: [], shake: 0,
  bg: null, theme: THEMES[0], buckets: new Map(), finishTimer: 0, lastCount: 4,
};
const KEYS = { left: 0, right: 0, down: 0, drift: 0, up: 0 };
const TOUCH = { left: 0, right: 0, drift: 0, item: 0 };

const segAt = (pos) => G.segs[Math.floor(mod(pos, G.TL) / SEG) % G.N];

function mkRacer(chIdx, slot, isPlayer) {
  const c = CHARS[chIdx], st = c.stats;
  const aiMul = isPlayer ? 1 : THEMES[G.track].ai * (0.97 + Math.random() * 0.05);
  return {
    ch: chIdx, c, isPlayer, name: c.short, slot,
    pos: -(300 + slot * 430), x: slot % 2 ? 0.45 : -0.45, speed: 0,
    base: BASE_MAX * (0.92 + 0.03 * st.speed) * aiMul, top: 0,
    accel: (BASE_MAX / 3.3) * (0.7 + 0.15 * st.accel), handle: 0.8 + 0.1 * st.handle,
    boost: 0, slow: 0, spin: 0, spinA: 0, inv: 0, shield: 0, item: null, itemT: 0,
    drift: 0, driftT: 0, dLvl: 0, steerS: 0, braking: false, scrape: 0,
    lapN: 0, finished: false, finishT: 0, rank: 0,
    lane: (Math.random() - 0.5) * 1.2, aiT: Math.random() * 2, dist: 0,
  };
}

function startRace() {
  G.theme = THEMES[G.track];
  const tr = buildTrack(G.theme);
  G.segs = tr.segs; G.N = tr.N; G.TL = tr.N * SEG; G.boxes = tr.boxes;
  G.bg = buildBackground(G.theme);
  G.proj = []; G.parts = []; G.shake = 0; G.time = 0; G.T = 0;
  const others = [0, 1, 2, 3].filter((i) => i !== G.char).sort(() => Math.random() - 0.5);
  const slots = [0, 1, 3];
  G.racers = [];
  G.player = mkRacer(G.char, 2, true);
  G.racers.push(G.player);
  others.forEach((ci, i) => G.racers.push(mkRacer(ci, slots[i], false)));
  G.racers.forEach((r) => { r.top = r.base; });
  G.cd = 3.6; G.lastCount = 4; G.rs = 'count'; G.finishTimer = 0;
  G.best = store('best' + G.track) ? parseFloat(store('best' + G.track)) : 0;
  G.mode = 'race';
  hudInit();
  playMusic(G.theme.music);
  engineStart();
}

/* ---------- ввод ---------- */
function playerInput() {
  let steer = (KEYS.right || TOUCH.right ? 1 : 0) - (KEYS.left || TOUCH.left ? 1 : 0);
  let drift = !!(KEYS.drift || TOUCH.drift);
  let gp = null;
  try { gp = navigator.getGamepads ? navigator.getGamepads()[0] : null; } catch (e) { gp = null; }
  if (gp) {
    const ax = gp.axes[0] || 0; if (Math.abs(ax) > 0.2) steer = clamp(ax * 1.2, -1, 1);
    if (gp.buttons[1] && gp.buttons[1].pressed || gp.buttons[5] && gp.buttons[5].pressed) drift = true;
    if (gp.buttons[0] && gp.buttons[0].pressed) { if (!G.gpA) { G.gpA = true; useItem(G.player); } } else G.gpA = false;
  }
  return { steer, drift, brake: !!KEYS.down };
}

/* ---------- ИИ ---------- */
function aiInput(r, dt) {
  const segs = G.segs, N = G.N, seg = segAt(r.pos), sp = r.speed / BASE_MAX;
  r.aiT -= dt;
  if (r.aiT <= 0) { r.aiT = 1.2 + Math.random() * 2.4; r.lane = clamp(r.lane + (Math.random() - 0.5) * 1.0, -0.72, 0.72); }
  let target = r.lane, avoid = null;
  const si = seg.index;
  for (let k = 1; k <= 24; k++) {
    const s = segs[(si + k) % N];
    if (s.pad && k < 16 && !avoid) target = lerp(target, s.pad.x, 0.8);
    for (const o of s.objs) {
      if (o.dead) continue;
      if (o.k === 'box') { if (o.active && !r.item && k < 18 && !avoid) target = o.x; }
      else if (Math.abs(o.x - r.x) < 0.52 && k < 20 && !avoid) avoid = o;
    }
  }
  if (avoid) target = clamp(avoid.x >= r.x ? avoid.x - 0.62 : avoid.x + 0.62, -0.9, 0.9);
  for (const o of G.racers) {
    if (o === r) continue;
    const d = o.pos - r.pos;
    if (d > 0 && d < 900 && Math.abs(o.x - r.x) < 0.38 && !avoid) target = o.x > r.x ? o.x - 0.55 : o.x + 0.55;
  }
  target = clamp(target, -0.92, 0.92);
  const steer = clamp((target - r.x) * 3.4 + seg.curve * 0.17 * sp, -1, 1);
  /* резинка: догоняют, если отстали от игрока, и притормаживают, если уехали далеко */
  const pl = G.player;
  let rb = clamp((pl.pos - r.pos) / 12000, -1, 1);
  rb = rb > 0 ? rb * 0.07 : rb * 0.05;
  r.top = r.base * (1 + rb) * (1 - Math.abs(seg.curve) * 0.01);
  /* предметы */
  if (r.item) {
    r.itemT -= dt;
    if (r.itemT <= 0) {
      if (r.item === 'boost' || r.item === 'shield') useItem(r);
      else if (r.item === 'missile') { if (G.racers.some((o) => o !== r && o.pos > r.pos && o.pos - r.pos < G.TL * 0.6)) useItem(r); }
      else if (r.item === 'trap') { if (G.racers.some((o) => o !== r && o.pos < r.pos && r.pos - o.pos < 3000) || r.itemT < -8) useItem(r); }
    }
  }
  return { steer, drift: false, brake: false };
}

/* ---------- физика гонщика ---------- */
function stepRacer(r, dt, inp) {
  const seg = segAt(r.pos);
  r.boost = Math.max(0, r.boost - dt); r.slow = Math.max(0, r.slow - dt);
  r.inv = Math.max(0, r.inv - dt); r.shield = Math.max(0, r.shield - dt); r.scrape = Math.max(0, r.scrape - dt);
  let mf2 = 1;
  if (r.boost > 0) mf2 = 1.38;
  if (r.slow > 0) mf2 *= 0.6;
  if (Math.abs(r.x) > 1) mf2 *= 0.85;
  const mx = r.top * mf2;
  r.braking = false;
  if (r.spin > 0) {
    r.spin -= dt; r.spinA += dt * TAU * 2.1;
    r.speed += (r.top * 0.25 - r.speed) * Math.min(1, dt * 3);
    inp = { steer: 0, drift: false, brake: false };
  } else {
    r.spinA = 0;
    if (inp.brake) { r.speed = Math.max(0, r.speed - BASE_MAX * 0.9 * dt); r.braking = true; }
    else if (r.speed < mx) r.speed = Math.min(mx, r.speed + r.accel * (r.boost > 0 ? 2.6 : 1) * dt);
    else r.speed += (mx - r.speed) * Math.min(1, dt * 2.2);
  }
  const sp = r.speed / BASE_MAX;
  r.steerS += (inp.steer - r.steerS) * Math.min(1, dt * 9);
  /* занос */
  if (inp.drift && r.spin <= 0) {
    if (r.drift === 0 && !r.driftLock && sp > 0.45 && Math.abs(inp.steer) > 0.25) { r.drift = Math.sign(inp.steer); r.driftT = 0; r.dLvl = 0; }
    if (r.drift !== 0) {
      if (sp < 0.3) { r.drift = 0; r.driftT = 0; r.dLvl = 0; }
      else {
        r.driftT += dt * (r.steerS * r.drift > 0.2 ? 1.3 : 1);
        const lv = r.driftT > 1.7 ? 2 : r.driftT > 0.8 ? 1 : 0;
        if (lv > r.dLvl) { r.dLvl = lv; if (r.isPlayer) SFX.drift(lv); }
      }
    }
  } else {
    if (r.drift !== 0) {
      if (r.dLvl >= 2) { r.boost = Math.max(r.boost, 1.3); if (r.isPlayer) { SFX.boost(); G.shake = 0.2; } }
      else if (r.dLvl >= 1) { r.boost = Math.max(r.boost, 0.7); if (r.isPlayer) SFX.pad(); }
      r.drift = 0; r.driftT = 0; r.dLvl = 0;
    }
    if (!inp.drift) r.driftLock = false;
  }
  if (r.spin > 0 && r.drift) { r.drift = 0; r.dLvl = 0; r.driftT = 0; }
  const eff = r.drift ? clamp(r.drift * 0.8 + r.steerS * 0.55, -1.4, 1.4) : r.steerS;
  r.x += eff * 2.15 * r.handle * dt * clamp(sp * 1.4, 0, 1.15);
  r.x -= dt * 2 * sp * sp * seg.curve * CENTRI * (r.drift ? 0.4 : 1);
  if (r.x > 1.12) { r.x = 1.12; r.speed *= 1 - dt * 1.4; r.scrape = 0.15; }
  else if (r.x < -1.12) { r.x = -1.12; r.speed *= 1 - dt * 1.4; r.scrape = 0.15; }
  const np = r.pos + r.speed * dt;
  checkHits(r, r.pos, np);
  r.dist += r.speed * dt;
  r.pos = np;
}

function checkHits(r, p0, p1) {
  const a = Math.floor(p0 / SEG), b = Math.floor(p1 / SEG);
  for (let j = 0; j <= Math.min(6, b - a); j++) {
    const seg = G.segs[mod(a + j, G.N)];
    if (seg.pad && Math.abs(r.x - seg.pad.x) < seg.pad.w + 0.14 && r.spin <= 0) {
      if (r.boost < 0.6) { if (r.isPlayer) { SFX.pad(); G.shake = Math.max(G.shake, 0.15); toast('Ускоритель! ⚡'); } }
      r.boost = Math.max(r.boost, 1.1);
    }
    for (let i = seg.objs.length - 1; i >= 0; i--) {
      const o = seg.objs[i];
      if (o.dead) continue;
      if (Math.abs(o.x - r.x) > o.hw + 0.17) continue;
      if (o.k === 'box') {
        if (!o.active) continue;
        o.active = false; o.cd = 5;
        if (!r.item) giveItem(r);
        else if (r.isPlayer) SFX.pickup();
      } else if (o.k === 'trap') {
        if (o.owner === r && o.arm > 0) continue;
        o.dead = true; seg.objs.splice(i, 1); hitRacer(r, 'trap');
      } else hitRacer(r, o.k);
    }
  }
}

function giveItem(r) {
  const rank = rankOf(r);
  const W4 = [[2, 4, 0.5, 3], [3, 3, 2, 2], [4, 2, 3, 1], [5, 1, 4, 0.5]][clamp(rank, 0, 3)];
  const keys = ['boost', 'shield', 'missile', 'trap'];
  let t = Math.random() * W4.reduce((s, v) => s + v, 0), pick = 'boost';
  for (let i = 0; i < 4; i++) { t -= W4[i]; if (t <= 0) { pick = keys[i]; break; } }
  r.item = pick; r.itemT = 1.6 + Math.random() * 2.6;
  if (r.isPlayer) { SFX.pickup(); hudItem(); }
}

function hitRacer(r, kind) {
  if (r.inv > 0 || r.finished && !r.isPlayer && false) return;
  if (r.shield > 0) {
    r.shield = 0; r.inv = 0.7;
    if (r.isPlayer) { SFX.pop(); toast('Щит отбил! 🛡️'); G.shake = 0.15; }
    return;
  }
  if (kind === 'lag' || kind === 'glitch') {
    r.slow = 1.1; r.speed *= 0.55; r.inv = 0.8; r.boost = 0;
    if (r.isPlayer) { SFX.hit(); G.shake = 0.4; toast(kind === 'lag' ? 'Лаг! Всё затормозило 🐌' : 'Ошибка 404! 💥'); }
  } else {
    r.spin = 1.0; r.inv = 1.7; r.speed *= 0.4; r.boost = 0; r.slow = 0.4;
    if (r.isPlayer) { SFX.hit(); G.shake = 0.5; toast(kind === 'ping' ? 'Тебя запинговали! 📡' : 'Липкая лаг-клякса! 🌀'); }
  }
}

function rankOf(r) { return ranking().indexOf(r); }
function ranking() {
  return G.racers.slice().sort((a, b) => {
    if (a.finished && b.finished) return a.finishT - b.finishT;
    if (a.finished) return -1; if (b.finished) return 1;
    return b.pos - a.pos;
  });
}

function useItem(r) {
  if (!r || !r.item || (G.rs !== 'run' && G.rs !== 'finish')) return;
  const it = r.item; r.item = null; r.itemT = 0;
  if (it === 'boost') { r.boost = Math.max(r.boost, 2.0); if (r.isPlayer) { SFX.boost(); G.shake = 0.3; } }
  else if (it === 'shield') { r.shield = 7; if (r.isPlayer) SFX.shield(); }
  else if (it === 'missile') {
    let tgt = null, best = 1e9;
    G.racers.forEach((o) => { const d = o.pos - r.pos; if (o !== r && d > 0 && d < best && d < G.TL * 0.8) { best = d; tgt = o; } });
    G.proj.push({ pos: r.pos + 500, x: r.x, spd: Math.max(r.speed + 3000, BASE_MAX * 1.2), owner: r, tgt, life: 8 });
    if (r.isPlayer) { SFX.fire(); toast(tgt ? 'Пинг пошёл! 📡' : 'Некого пинговать — ты впереди!'); }
  } else if (it === 'trap') {
    const seg = segAt(r.pos - 520);
    seg.objs.push({ k: 'trap', x: clamp(r.x, -0.85, 0.85), hw: 0.26, owner: r, arm: 1.2, born: G.T });
    if (r.isPlayer) { SFX.pop(); toast('Лаг-клякса позади! 🌀'); }
  }
  if (r.isPlayer) hudItem();
}

function updateProj(dt) {
  for (let i = G.proj.length - 1; i >= 0; i--) {
    const p = G.proj[i];
    p.life -= dt;
    if (p.tgt) {
      p.spd = Math.max(p.tgt.speed * 1.4 + 2000, BASE_MAX * 1.15);
      p.x += clamp((p.tgt.x - p.x) * 5 * dt, -1.8 * dt, 1.8 * dt);
    }
    p.pos += p.spd * dt;
    let hit = false;
    for (const r of G.racers) {
      if (r === p.owner) continue;
      if (Math.abs(r.pos - p.pos) < 300 && Math.abs(r.x - p.x) < 0.32) { hitRacer(r, 'ping'); hit = true; break; }
    }
    if (hit || p.life <= 0) G.proj.splice(i, 1);
  }
}

function bumpRacers() {
  const rs = G.racers;
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    const a = rs[i], b = rs[j], dz = a.pos - b.pos;
    if (Math.abs(dz) < 250 && Math.abs(a.x - b.x) < 0.34) {
      const f = dz > 0 ? a : b, rr2 = dz > 0 ? b : a;
      rr2.pos = Math.min(rr2.pos, f.pos - 250); rr2.speed = Math.min(rr2.speed, f.speed * 0.97);
      const s = a.x >= b.x ? 1 : -1;
      a.x = clamp(a.x + s * 0.035, -1.1, 1.1); b.x = clamp(b.x - s * 0.035, -1.1, 1.1);
      if ((a.isPlayer || b.isPlayer) && G.T - (G.lastBump || 0) > 0.4) { G.lastBump = G.T; SFX.bump(); G.shake = Math.max(G.shake, 0.12); }
    }
  }
}

/* ---------- цикл обновления ---------- */
function update(dt) {
  G.T += dt;
  G.shake = Math.max(0, G.shake - dt * 1.6);
  const pr = G.player;
  if (G.rs === 'count') {
    G.cd -= dt;
    const n = Math.ceil(G.cd - 0.6);
    if (n !== G.lastCount) {
      G.lastCount = n;
      if (n >= 1 && n <= 3) { banner(String(n), false); SFX.beep(false); }
    }
    if (G.cd <= 0.6 && G.rs === 'count') { G.rs = 'run'; banner('ГО!', false); SFX.beep(true); hudHelpShow(); }
    G.racers.forEach((r) => { r.steerS *= 0.9; });
    hudUpdate(); return;
  }
  G.time += dt;
  /* коробки */
  G.boxes.forEach((o) => { if (!o.active) { o.cd -= dt; if (o.cd <= 0) o.active = true; } });
  /* гонщики */
  G.racers.forEach((r) => {
    let inp;
    if (r.isPlayer && !r.finished) inp = playerInput(); else inp = aiInput(r, dt);
    if (r.isPlayer && r.finished) r.top = r.base * 0.97;
    stepRacer(r, dt, inp);
  });
  bumpRacers();
  updateProj(dt);
  /* круги и финиш */
  G.racers.forEach((r) => {
    const lap = Math.floor(r.pos / G.TL) + 1;
    if (lap > r.lapN) {
      r.lapN = lap;
      if (r.isPlayer && lap >= 2 && lap <= LAPS) { banner(lap === LAPS ? 'ПОСЛЕДНИЙ КРУГ!' : 'КРУГ ' + lap, true, lap === LAPS ? 0.5 : 0.6); SFX.lap(); }
    }
    if (!r.finished && r.pos >= LAPS * G.TL) {
      r.finished = true; r.finishT = G.time;
      if (r.isPlayer) { G.rs = 'finish'; G.finishTimer = 3.4; banner('ФИНИШ!', true); SFX.finish(); }
    }
  });
  G.racers.forEach((r) => { r.rank = rankOf(r); });
  /* фон */
  const seg = segAt(pr.pos);
  G.bg.layers.forEach((l, i) => { G.bg.off[i] += seg.cr * (pr.speed * dt / SEG) * l.speed * 1.6; });
  /* частицы */
  const sparkY = pr.drift ? 1 : 0;
  if ((pr.drift || pr.scrape > 0) && pr.speed > 2000) {
    for (let k = 0; k < 2; k++) {
      const side = pr.scrape > 0 ? Math.sign(pr.x) : (Math.random() < 0.5 ? -1 : 1);
      G.parts.push({ x: W / 2 + side * 62, y: G.pbY - 8, vx: -pr.drift * 90 + (Math.random() - 0.5) * 120 + side * 20, vy: -(80 + Math.random() * 200), life: 0.45, l0: 0.45,
        c: pr.scrape > 0 ? '#ffd23f' : ['#ffe14d', '#38d9f5', '#ff2fd6'][pr.dLvl] });
    }
  }
  if (pr.boost > 0) {
    for (let k = 0; k < 2; k++) G.parts.push({ x: W / 2 + (k ? 25 : -25) + (Math.random() - 0.5) * 10, y: G.pbY - 18, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 120, life: 0.35, l0: 0.35, c: ['#ffd23f', '#ff7a1f', '#fff'][Math.floor(Math.random() * 3)] });
  }
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const p = G.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt;
    if (p.life <= 0) G.parts.splice(i, 1);
  }
  engineSet(pr.speed / BASE_MAX, pr.boost > 0);
  if (G.rs === 'finish') {
    G.finishTimer -= dt;
    if (G.finishTimer <= 0) showResults();
  }
  hudUpdate();
}

/* ============ Отрисовка ============ */
function project(p, camX, camY, camZ) {
  p.camera.x = -camX; p.camera.y = p.world.y - camY; p.camera.z = p.world.z - camZ;
  const s = p.screen;
  s.scale = CAM_D / p.camera.z;
  s.x = Math.round(W / 2 + s.scale * p.camera.x * W / 2);
  s.y = Math.round(H / 2 - s.scale * p.camera.y * H / 2);
  s.w = Math.round(s.scale * ROAD * W / 2);
}
function quad(g, x1, y1, x2, y2, x3, y3, x4, y4, c) {
  g.fillStyle = c; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill();
}
function blit(g, img, dx, bottomY, dw, clipY) {
  const dh = dw * img.height / img.width, dy = bottomY - dh;
  if (dw < 2 || dx > W || dx + dw < 0) return;
  const ch = clipY ? Math.max(0, dy + dh - clipY) : 0;
  if (ch < dh) g.drawImage(img, 0, 0, img.width, img.height - img.height * ch / dh, dx, dy, dw, dh - ch);
}
const OBJ_F = { box: 0.3, lag: 0.36, glitch: 0.34, trap: 0.46 };

function renderSegment(g, seg, n, th) {
  const p1 = seg.p1.screen, p2 = seg.p2.screen;
  const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y, w2 = p2.w;
  g.fillStyle = th.ground[seg.alt]; g.fillRect(0, y2, W, y1 - y2);
  const r1 = w1 * 0.09, r2 = w2 * 0.09;
  const rc = th.rumble[seg.alt];
  quad(g, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, rc);
  quad(g, x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, rc);
  quad(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, th.road[seg.alt]);
  /* светящиеся края кабеля */
  const e1 = w1 * 0.035, e2 = w2 * 0.035;
  quad(g, x1 - w1, y1, x1 - w1 + e1, y1, x2 - w2 + e2, y2, x2 - w2, y2, th.edge);
  quad(g, x1 + w1 - e1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 - e2, y2, th.edge);
  if (n < 150) {
    /* оптоволокна */
    [[-0.74, 0], [0.74, 0]].forEach(([o]) => { const a = w1 * 0.012, b = w2 * 0.012; quad(g, x1 + o * w1 - a, y1, x1 + o * w1 + a, y1, x2 + o * w2 + b, y2, x2 + o * w2 - b, y2, th.fib[0]); });
    [[-0.88], [0.88]].forEach(([o]) => { const a = w1 * 0.008, b = w2 * 0.008; quad(g, x1 + o * w1 - a, y1, x1 + o * w1 + a, y1, x2 + o * w2 + b, y2, x2 + o * w2 - b, y2, th.fib[1]); });
    if (seg.alt) [-0.34, 0.34].forEach((o) => { const a = w1 * 0.014, b = w2 * 0.014; quad(g, x1 + o * w1 - a, y1, x1 + o * w1 + a, y1, x2 + o * w2 + b, y2, x2 + o * w2 - b, y2, th.lane); });
  }
  if (seg.pad) {
    const pd = seg.pad, a0 = pd.x - pd.w, a1 = pd.x + pd.w;
    const pulse = Math.floor(G.T * 8 + seg.index) % 2;
    quad(g, x1 + a0 * w1, y1, x1 + a1 * w1, y1, x2 + a1 * w2, y2, x2 + a0 * w2, y2, pulse ? '#ffe14d' : '#ff9a1f');
    const m0 = pd.x - pd.w * 0.45, m1 = pd.x + pd.w * 0.45;
    quad(g, x1 + m0 * w1, y1, x1 + m1 * w1, y1, x2 + m1 * w2, y2, x2 + m0 * w2, y2, '#4a1060');
    const cxm = pd.x, k1 = (y1 - y2) * 0.2;
    quad(g, x1 + (cxm - pd.w * 0.35) * w1, y1 - k1 * 2.4, x1 + cxm * w1, y1 - k1 * 4.4, x1 + (cxm + pd.w * 0.35) * w1, y1 - k1 * 2.4, x1 + cxm * w1, y1 - k1 * 3.1, '#ffe14d');
  }
  if (seg.checker) {
    for (let i = 0; i < 14; i++) if ((i + seg.index) % 2) {
      const a = -1 + i / 7, b = -1 + (i + 1) / 7;
      quad(g, x1 + a * w1, y1, x1 + b * w1, y1, x2 + b * w2, y2, x2 + a * w2, y2, '#fff');
    } else {
      const a = -1 + i / 7, b = -1 + (i + 1) / 7;
      quad(g, x1 + a * w1, y1, x1 + b * w1, y1, x2 + b * w2, y2, x2 + a * w2, y2, '#111');
    }
  }
  /* туман */
  const fog = clamp(1 - 1 / Math.exp((n / DRAW) * (n / DRAW) * 4.2), 0, 1);
  if (fog > 0.03) { g.globalAlpha = fog; g.fillStyle = th.fog; g.fillRect(0, y2, W, y1 - y2); g.globalAlpha = 1; }
  if (th.grid && n < DRAW * 0.72) {
    const buf = G.grid;
    if (seg.index % 2 === 0) buf.push(0, y1, W, y1);
    for (let k = 1; k <= 7; k++) { const o = 1.3 + k * 0.85; buf.push(x1 - o * w1, y1, x2 - o * w2, y2); buf.push(x1 + o * w1, y1, x2 + o * w2, y2); }
  }
}

function drawKartWorld(g, r, sx, sy, px, clipY) {
  g.save();
  if (clipY && sy > clipY) { g.beginPath(); g.rect(0, 0, W, clipY); g.clip(); }
  g.translate(sx, sy); g.scale(px, px);
  drawKart(g, r.c, kartStateOf(r, G.T));
  g.restore();
}

function render() {
  const g = ctx, pr = G.player, segs = G.segs, N = G.N, TL = G.TL, th = G.theme, T = G.T;
  g.save();
  if (G.shake > 0) g.translate((Math.random() - 0.5) * G.shake * 16, (Math.random() - 0.5) * G.shake * 11);
  g.drawImage(G.bg.sky, 0, 0);
  const P = W * 2;
  G.bg.layers.forEach((l, i) => { const o = mod(G.bg.off[i], P); g.drawImage(l.img, -o, l.y); g.drawImage(l.img, P - o, l.y); });
  g.fillStyle = th.ground[0]; g.fillRect(0, H / 2 + 22, W, H / 2);

  const camPos = mod(pr.pos - PLAYER_Z, TL);
  const base = segs[Math.floor(camPos / SEG) % N], basePct = (camPos % SEG) / SEG;
  const pPos = mod(pr.pos, TL), pSeg = segs[Math.floor(pPos / SEG) % N], pPct = (pPos % SEG) / SEG;
  const playerY = lerp(pSeg.p1.world.y, pSeg.p2.world.y, pPct);
  let x = 0, dx = -(base.cr * basePct), maxy = H;
  G.grid = [];
  for (let n = 0; n < DRAW; n++) {
    const seg = segs[(base.index + n) % N];
    const camZ = camPos - (seg.index < base.index ? TL : 0);
    project(seg.p1, pr.x * ROAD - x, playerY + CAM_H, camZ);
    project(seg.p2, pr.x * ROAD - x - dx, playerY + CAM_H, camZ);
    x += dx; dx += seg.cr;
    seg.clip = maxy; seg.vis = seg.p1.camera.z > CAM_D;
    if (!seg.vis || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) continue;
    renderSegment(g, seg, n, th);
    maxy = seg.p1.screen.y;
  }
  if (th.grid && G.grid.length) {
    g.strokeStyle = 'rgba(255,47,214,.5)'; g.lineWidth = 1.2; g.beginPath();
    const b = G.grid; for (let i = 0; i < b.length; i += 4) { g.moveTo(b[i], b[i + 1]); g.lineTo(b[i + 2], b[i + 3]); }
    g.stroke();
  }
  /* динамические спрайты по сегментам */
  const bk = G.buckets; bk.clear();
  const put = (idx, o) => { let a = bk.get(idx); if (!a) { a = []; bk.set(idx, a); } a.push(o); };
  G.racers.forEach((r) => { if (r !== pr) put(Math.floor(mod(r.pos, TL) / SEG) % N, { k: 'kart', r, pct: (mod(r.pos, TL) % SEG) / SEG }); });
  G.proj.forEach((p) => put(Math.floor(mod(p.pos, TL) / SEG) % N, { k: 'proj', x: p.x, pct: (mod(p.pos, TL) % SEG) / SEG }));
  /* спрайты: от дальних к ближним */
  for (let n = DRAW - 1; n >= 0; n--) {
    const seg = segs[(base.index + n) % N];
    if (!seg.vis) continue;
    const p1 = seg.p1.screen, p2 = seg.p2.screen, half = p1.scale * ROAD * W / 2;
    const fa = n < DRAW * 0.5 ? 1 : clamp(1 - (n - DRAW * 0.5) / (DRAW * 0.5), 0, 1);
    if (fa <= 0.02) continue;
    g.globalAlpha = fa;
    for (const s of seg.sprites) {
      let img = SPR[s.k]; if (Array.isArray(img)) img = img[(Math.floor(T * 2) + s.alt) & 1];
      const dw = half * s.f;
      blit(g, img, p1.x + s.off * half - dw / 2, p1.y - (s.lift || 0) * dw, dw, seg.clip);
    }
    for (const o of seg.objs) {
      if (o.dead) continue;
      if (o.k === 'box') {
        if (!o.active) continue;
        const dw = half * OBJ_F.box * (0.72 + 0.28 * Math.abs(Math.cos(T * 2.2 + o.x * 3)));
        blit(g, SPR.box, p1.x + o.x * half - dw / 2, p1.y - half * 0.1 * (1.6 + Math.sin(T * 3 + o.x * 5)), dw, seg.clip);
      } else {
        const dw = half * OBJ_F[o.k];
        blit(g, SPR[o.k], p1.x + o.x * half - dw / 2, p1.y, dw, seg.clip);
      }
    }
    const bl = bk.get(seg.index);
    if (bl) for (const d of bl) {
      const sc = lerp(p1.scale, p2.scale, d.pct), hf = sc * ROAD * W / 2;
      const sx = lerp(p1.x, p2.x, d.pct), sy = lerp(p1.y, p2.y, d.pct);
      if (d.k === 'kart') drawKartWorld(g, d.r, sx + d.r.x * hf, sy, hf * KART_F, seg.clip);
      else { const dw = hf * 0.3; blit(g, SPR.ping, sx + d.x * hf - dw / 2, sy - hf * 0.04, dw * (0.85 + 0.2 * Math.sin(T * 20)), seg.clip); }
    }
  }
  g.globalAlpha = 1;
  /* игрок */
  const pxs = KART_F * ROAD * (CAM_D / PLAYER_Z) * W / 2;
  const py = H / 2 - (CAM_D / PLAYER_Z) * lerp(pSeg.p1.camera.y, pSeg.p2.camera.y, pPct) * H / 2;
  const bounce = Math.sin(T * 38) * (pr.speed / BASE_MAX) * 1.2 + (pr.scrape > 0 ? Math.sin(T * 90) * 2 : 0);
  G.pbY = py - 26;
  g.save();
  g.translate(W / 2 + pr.drift * 8, py - 26 + bounce); g.scale(pxs, pxs);
  drawKart(g, pr.c, kartStateOf(pr, T));
  g.restore();
  /* частицы */
  g.globalCompositeOperation = 'lighter';
  G.parts.forEach((p) => { g.globalAlpha = clamp(p.life / p.l0, 0, 1); g.fillStyle = p.c; g.fillRect(p.x - 3, p.y - 3, 6, 6); });
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  /* линии скорости */
  const spd = pr.speed / BASE_MAX;
  if (pr.boost > 0 || spd > 1.05) {
    g.strokeStyle = pr.boost > 0 ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath();
    const cnt = pr.boost > 0 ? 22 : 8;
    for (let i = 0; i < cnt; i++) {
      const a = Math.random() * TAU, r0 = 220 + Math.random() * 120, r1 = r0 + 60 + Math.random() * 120;
      g.moveTo(W / 2 + Math.cos(a) * r0 * 1.5, H / 2 + Math.sin(a) * r0); g.lineTo(W / 2 + Math.cos(a) * r1 * 1.5, H / 2 + Math.sin(a) * r1);
    }
    g.stroke();
  }
  if (pr.boost > 0) { const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95); vg.addColorStop(0, 'rgba(39,230,255,0)'); vg.addColorStop(1, 'rgba(255,47,214,.28)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  g.restore();
}
