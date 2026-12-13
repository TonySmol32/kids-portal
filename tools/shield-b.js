var SND_ON='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#13264d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#36bff8"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>', SND_OFF='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#13264d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#c4cde4"/><path d="M16 9l5 6M21 9l-5 6" stroke="#e0284f"/></svg>';
/* ================= звуки ================= */
var SFX = {
  click: function () { Music.tone('square', 700, 0.06, 0.07); },
  tick: function (n) { Music.tone('square', n > 0 ? 660 : 990, 0.14, 0.1); },
  block: function () { Music.tone('square', 520, 0.09, 0.1, 0, 500); Music.tone('triangle', 1040, 0.12, 0.1, 0.04); Music.noiseHit(0.05, 0.07, 3000); },
  catch: function () { Music.tone('triangle', 784, 0.1, 0.14); Music.tone('triangle', 1175, 0.14, 0.14, 0.08); Music.tone('sine', 1568, 0.2, 0.08, 0.14); },
  hit: function () { Music.tone('sawtooth', 220, 0.28, 0.16, 0, -150); Music.noiseHit(0.2, 0.18, 300); },
  wrong: function () { Music.tone('square', 330, 0.18, 0.1, 0, -120); Music.tone('square', 240, 0.25, 0.1, 0.12, -90); },
  reveal: function () { Music.tone('square', 1250, 0.09, 0.08, 0, -500); },
  bonus: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { Music.tone('triangle', f, 0.14, 0.12, i * 0.055); }); },
  slow: function () { Music.tone('sine', 1000, 0.8, 0.15, 0, -800); Music.tone('triangle', 500, 0.8, 0.08, 0.05, -350); },
  freeze: function () { Music.tone('sine', 2000, 0.5, 0.1, 0, -1300); Music.tone('triangle', 2600, 0.4, 0.06, 0.06, -1500); },
  bossHit: function () { Music.noiseHit(0.15, 0.2, 500); Music.tone('sawtooth', 160, 0.2, 0.15, 0, -80); Music.tone('square', 880, 0.1, 0.08, 0.02); },
  win: function () { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { Music.tone('square', f, 0.28, 0.07, i * 0.1); Music.tone('triangle', f, 0.32, 0.12, i * 0.1); }); },
  lose: function () { [392, 370, 349, 262].forEach(function (f, i) { Music.tone('sawtooth', f, 0.32, 0.09, i * 0.22, -20); }); }
};

/* ================= общие переменные ================= */
var screens = { title: $('#title'), map: $('#map'), play: $('#play') };
var cur = 'title';
var cv = $('#cv'), cx = cv.getContext('2d');
var W = 520, H = 800, S = 1, DPR = 1;
var R_SH = 84, BODY = 40;
var G = null;
var keys = { l: false, r: false };
var MARK = (function () {
  var c = document.createElement('canvas'); c.width = c.height = 96;
  var x = c.getContext('2d'); x.translate(48, 50); drawRaccoon(x, 1.0, 'happy', { x: 0, y: 0 }, 0, true);
  return c.toDataURL();
})();

function isBad(k) { return k === 'spam' || k === 'fake' || k === 'virus'; }
function isBonus(k) { return k === 'slow' || k === 'freeze' || k === 'heart' || k === 'wide'; }
function wpick(list) {
  var s = 0; list.forEach(function (e) { s += e[1]; });
  var r = Math.random() * s;
  for (var i = 0; i < list.length; i++) { r -= list[i][1]; if (r <= 0) return list[i][0]; }
  return list[0][0];
}

/* ================= экраны, диалоги ================= */
function show(name) {
  cur = name;
  Object.keys(screens).forEach(function (k) { screens[k].classList.toggle('on', k === name); });
  if (name === 'play') { resize(); } else { Music.setRate(1); Music.play('map'); }
}
var toastT;
function toast(msg) {
  var t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2000);
}
function dialog(html, handlers) {
  var d = $('#dlg'); d.innerHTML = '<div class="card">' + html + '</div>'; d.classList.add('on');
  d.scrollTop = 0;
  $$('[data-a]', d).forEach(function (b) {
    b.addEventListener('click', function () { SFX.click(); var a = b.getAttribute('data-a'); if (handlers && handlers[a]) handlers[a](); });
  });
  paintIcons(d);
}
function closeDialog() { var d = $('#dlg'); d.classList.remove('on'); d.innerHTML = ''; }
function paintIcons(root) {
  $$('canvas[data-k]', root).forEach(function (cn) {
    var k = cn.getAttribute('data-k'), c = cn.getContext('2d');
    c.clearRect(0, 0, cn.width, cn.height); c.translate(cn.width / 2, cn.height / 2 + 2);
    if (k === 'boss') { c.scale(0.5, 0.5); drawBoss(c, { x: 0, y: 4, flash: 0 }, +cn.getAttribute('data-w'), 0.5); }
    else if (k === 'raccoon') { drawRaccoon(c, 0.95, 'happy', { x: 0, y: 0 }, 0, true); }
    else {
      var kind = k === 'wobble' || k === 'burst' ? 'spam' : k === 'mask' ? 'fake' : k;
      drawItem(c, kind, 28, 0.4, { masked: k === 'mask' });
    }
  });
}
function newsCard(k, extra) {
  var canvas = '<canvas width="104" height="104" data-k="' + k + '"' + (extra || '') + '></canvas>';
  return '<div class="ncard">' + canvas + '<div>' + NEWS_TEXT[k] + '</div></div>';
}

/* ================= карта ================= */
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var NODES = [[200, 560], [105, 445], [292, 330], [112, 215], [205, 100]];
function starPts(x, y, R, r) {
  var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; p.push((x + Math.cos(a) * rad).toFixed(1) + ',' + (y + Math.sin(a) * rad).toFixed(1)); }
  return p.join(' ');
}
function worldBlock(w, curL) {
  var wd = WORLDS[w], rng = mulberry(w * 31 + 7), i;
  var s = '<div class="world" style="background:linear-gradient(180deg,' + STOPS[w + 1] + ',' + STOPS[w] + ')">';
  s += '<svg viewBox="0 0 400 640" xmlns="http://www.w3.org/2000/svg">';
  /* декор */
  for (i = 0; i < 18; i++) {
    var x = 14 + rng() * 372, y = 24 + rng() * 596, ok = true;
    NODES.forEach(function (n) { if (Math.hypot(n[0] - x, n[1] - y) < 66) ok = false; });
    if (y < 60) ok = false;
    var e = wd.deco[Math.floor(rng() * wd.deco.length)], fs = 22 + rng() * 18;
    if (ok) s += '<text x="' + x.toFixed(0) + '" y="' + y.toFixed(0) + '" font-size="' + fs.toFixed(0) + '" text-anchor="middle">' + e + '</text>';
  }
  /* дорога */
  var d = 'M200 640 L200 ' + NODES[0][1];
  for (i = 0; i < 4; i++) {
    var a = NODES[i], b = NODES[i + 1], my = (a[1] + b[1]) / 2;
    d += ' C' + a[0] + ' ' + my + ' ' + b[0] + ' ' + my + ' ' + b[0] + ' ' + b[1];
  }
  d += ' C205 50 200 50 200 0';
  s += '<path d="' + d + '" fill="none" stroke="rgba(19,38,77,.35)" stroke-width="36" stroke-linecap="round" transform="translate(0 4)"/>';
  s += '<path d="' + d + '" fill="none" stroke="#fff6d6" stroke-width="30" stroke-linecap="round"/>';
  s += '<path d="' + d + '" fill="none" stroke="#e8c26a" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>';
  /* вывеска мира */
  s += '<g transform="translate(200 30)"><rect x="-140" y="-17" width="280" height="34" rx="17" fill="#13264d" opacity=".9"/><text y="7" text-anchor="middle" font-size="19" fill="#fff" style="font-family:inherit;font-weight:900">Мир ' + (w + 1) + ' · ' + wd.name + '</text></g>';
  /* уровни */
  for (var k = 0; k < 5; k++) {
    var L = w * 5 + k + 1, st = starsOf(L), done = st > 0, locked = L > curL, isCur = L === curL && !done, boss = k === 4, R = boss ? 41 : 33;
    var fill = locked ? '#a9b4cc' : done ? '#35d07f' : boss ? '#ff5a6e' : '#ffb800';
    var n = NODES[k];
    s += '<g class="node ' + (locked ? 'locked' : '') + (isCur ? ' cur' : '') + '" data-l="' + L + '" transform="translate(' + n[0] + ' ' + n[1] + ')">';
    s += '<circle r="' + (R + 6) + '" cy="7" fill="rgba(19,38,77,.35)"/>';
    s += '<g class="nb"><circle r="' + R + '" fill="' + fill + '" stroke="#13264d" stroke-width="5"/>';
    s += '<circle r="' + (R - 9) + '" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/>';
    s += '<ellipse cx="-9" cy="-' + (R - 12) + '" rx="10" ry="4.5" fill="rgba(255,255,255,.55)"/>';
    if (locked) s += '<g transform="translate(0 -1)"><path d="M-9 -3 v-6 a9 9 0 0 1 18 0 v6" fill="none" stroke="#13264d" stroke-width="5" stroke-linecap="round"/><rect x="-13" y="-4" width="26" height="20" rx="5" fill="#fff" stroke="#13264d" stroke-width="4"/><circle cy="6" r="3" fill="#13264d"/></g>';
    else s += '<text y="11" font-size="' + (boss ? 31 : 30) + '" text-anchor="middle" fill="#fff" stroke="#13264d" stroke-width="5" paint-order="stroke">' + L + '</text>';
    s += '</g>';
    if (boss) s += '<text y="-' + (R + 6) + '" font-size="26" text-anchor="middle">' + (locked ? '👾' : '👑') + '</text>';
    for (var q = 0; q < 3; q++) {
      var sx = (q - 1) * 24, sy = R + 14 - Math.abs(q - 1) * 3;
      s += '<polygon points="' + starPts(sx, sy, 11, 5) + '" fill="' + (q < st ? '#ffc61a' : '#2b3a67') + '" stroke="#13264d" stroke-width="2.5" stroke-linejoin="round" opacity="' + (locked ? 0 : 1) + '"/>';
    }
    if (isCur) s += '<g class="bob"><image href="' + MARK + '" x="-30" y="-' + (R + 62) + '" width="60" height="60"/></g>';
    s += '</g>';
  }
  s += '</svg></div>';
  return s;
}
function buildMap() {
  var c = unlockedUpTo(), h = '';
  for (var w = 5; w >= 0; w--) h += worldBlock(w, c);
  $('#mapInner').innerHTML = h;
  $('#mapStars').textContent = '★ ' + totalStars() + '/90';
}
function scrollMapToCurrent(smooth) {
  var sc = $('#mapScroll'), node = $('.node[data-l="' + unlockedUpTo() + '"]', sc);
  if (!node) return;
  sc.style.scrollBehavior = smooth ? 'smooth' : 'auto';
  var nr = node.getBoundingClientRect(), sr = sc.getBoundingClientRect();
  sc.scrollTop += nr.top - sr.top - sr.height * 0.5;
}
function openMap() {
  show('map'); buildMap();
  requestAnimationFrame(function () { scrollMapToCurrent(false); });
}

/* ================= вход в уровень ================= */
function openLevel(L) {
  if (L > unlockedUpTo()) { toast('Сначала пройди предыдущие уровни!'); return; }
  var cfg = levelCfg(L), wd = WORLDS[cfg.world], news = (NEWS[L] || []).slice(), st = starsOf(L);
  var goal = cfg.boss
    ? 'Победи босса «' + wd.boss + '»! Отбивай его фейки щитом — они полетят <b>обратно в него</b>.'
    : 'Поймай писем друзей: <b>' + cfg.need + '</b>. Не пускай спам к Лугакому!';
  var cards = '';
  if (cfg.boss) cards += '<div class="ncard"><canvas width="104" height="104" data-k="boss" data-w="' + cfg.world + '"></canvas><div><b>' + wd.boss + '</b> швыряется фейками. Письма друзей по-прежнему нужно ловить!</div></div>';
  news.forEach(function (k) { cards += newsCard(k); });
  if (!cards) cards = '<p>💡 ' + TIPS[L % TIPS.length] + '</p>';
  else cards = '<div class="news">' + cards + '</div>';
  var stars = '<div class="bigstars" style="font-size:34px">' + [0, 1, 2].map(function (i) { return '<span class="s off" style="' + (i < st ? 'color:#ffc61a;text-shadow:0 3px 0 #c27b00' : '') + '">★</span>'; }).join('') + '</div>';
  dialog('<span class="ribbon">Мир ' + (cfg.world + 1) + ' · ' + wd.name + '</span><h2>' + (cfg.boss ? '👑 Уровень ' + L + ' · Босс' : 'Уровень ' + L) + '</h2><p>' + goal + '</p>' + cards + stars +
    '<div class="row"><button class="btn blue small" data-a="back">Назад</button><button class="btn big pulse" data-a="go">Поехали!</button></div>', {
    back: closeDialog,
    go: function () { closeDialog(); startLevel(L); }
  });
}

/* ================= игра: старт ================= */
function resize() {
  var r = $('#play').getBoundingClientRect();
  if (!r.width) return;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(r.width * DPR); cv.height = Math.round(r.height * DPR);
  S = clamp(Math.min(r.width, r.height) / 520, 0.55, 1.7);
  W = r.width / S; H = r.height / S;
}
function makeBg() {
  var a = []; for (var i = 0; i < 30; i++) a.push({ x: Math.random(), y: Math.random(), s: rnd(0.5, 1.5), ph: rnd(0, TAU), c: Math.floor(Math.random() * 5) });
  return a;
}
function startLevel(L) {
  closeDialog();
  show('play');
  var cfg = levelCfg(L);
  G = {
    L: L, cfg: cfg, wd: WORLDS[cfg.world], items: [], parts: [], bg: makeBg(),
    hearts: 5, lost: 0, caught: 0, score: 0, combo: 0, bestCombo: 0, kills: 0,
    t: 0, bt: 0, spawnT: 1.1, sinceLetter: 0, ang: -Math.PI / 2, target: -Math.PI / 2,
    slowT: 0, freezeT: 0, wideT: 0, ts: 1,
    boss: cfg.boss ? { x: W / 2, y: Math.max(104, H / 2 - 175), hp: cfg.bossHp, max: cfg.bossHp, flash: 0, dead: false, sc: 1 } : null,
    state: 'count', mood: 'idle', moodT: 0, shake: 0, flash: 0, hintT: L <= 2 ? 9 : 0, pending: null, buffTxt: ''
  };
  Music.setRate(cfg.boss ? 1.06 : 1); Music.play('play');
  var hint = $('#hint');
  hint.style.opacity = G.hintT ? 1 : 0;
  $('span', hint).textContent = L === 1 ? '👆 Води мышкой или пальцем — щит повернётся! Отбивай спам, лови письма друзей 💌' : L === 2 ? '✨ Бонусы ловят телом, а не щитом! Часы замедляют время.' : '';
  $('#gbar').classList.toggle('boss', cfg.boss);
  updateHud();
  startCountdown();
}
function startCountdown() {
  var tk = G, n = 3, el = $('#count'), sp = $('span', el);
  el.classList.add('on');
  (function step() {
    if (G !== tk || G.state !== 'count') { el.classList.remove('on'); return; }
    if (n > 0) { sp.textContent = n; sp.style.animation = 'none'; void sp.offsetWidth; sp.style.animation = ''; SFX.tick(n); n--; setTimeout(step, 700); }
    else { sp.textContent = tk.cfg.boss ? 'БОСС!' : 'ЛОВИ!'; sp.style.animation = 'none'; void sp.offsetWidth; sp.style.animation = ''; SFX.tick(0); G.state = 'run'; setTimeout(function () { el.classList.remove('on'); }, 650); }
  })();
}

/* ================= игра: логика ================= */
function heartSVG(full) {
  return '<svg viewBox="0 0 32 30" width="26" height="24"><path d="M16 28 C2 18 1 8 8 4 C12 2 15 4 16 8 C17 4 20 2 24 4 C31 8 30 18 16 28Z" fill="' + (full ? '#ff3b66' : '#c4cde4') + '" stroke="#13264d" stroke-width="2.6" stroke-linejoin="round"/></svg>';
}
function updateHud() {
  if (!G) return;
  var h = ''; for (var i = 0; i < 5; i++) h += heartSVG(i < G.hearts);
  $('#hearts').innerHTML = h;
  $('#score').textContent = G.score;
  if (G.cfg.boss) {
    $('#gfill').style.width = (G.boss ? Math.max(0, G.boss.hp / G.boss.max) * 100 : 0) + '%';
    $('#gtext').textContent = '👑 ' + G.wd.boss;
  } else {
    $('#gfill').style.width = Math.min(100, G.caught / G.cfg.need * 100) + '%';
    $('#gtext').textContent = '✉ ' + G.caught + ' / ' + G.cfg.need;
  }
}
function updateBuffs() {
  var t = '';
  if (G.freezeT > 0) t += '<span class="buff">❄️ ' + Math.ceil(G.freezeT) + '</span>';
  if (G.slowT > 0) t += '<span class="buff">🐌 ' + Math.ceil(G.slowT) + '</span>';
  if (G.wideT > 0) t += '<span class="buff">🛡️ ' + Math.ceil(G.wideT) + '</span>';
  if (t !== G.buffTxt) { G.buffTxt = t; $('#buffs').innerHTML = t; }
}
function applyMusicRate() { Music.setRate(G.freezeT > 0 ? 0.45 : G.slowT > 0 ? 0.65 : G.cfg.boss ? 1.06 : 1); }
function shieldHalf() { return G.wideT > 0 ? 1.0 : 0.62; }
function mult() { return 1 + Math.min(4, Math.floor(G.combo / 5)); }

function addCombo() {
  G.combo++; if (G.combo > G.bestCombo) G.bestCombo = G.combo;
  if (G.combo > 0 && G.combo % 5 === 0) {
    var el = $('#combo'); el.textContent = '🔥 КОМБО ×' + (1 + Math.min(4, Math.floor(G.combo / 5))) + '!';
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  }
}
function addPart(p) { G.parts.push(p); }
function burst(x, y, col, n, sp) {
  for (var i = 0; i < (n || 10); i++) { var a = rnd(0, TAU), v = rnd(50, sp || 260); addPart({ type: 'dot', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6, max: 0.6, size: rnd(2.5, 5.5), color: col, g: 260 }); }
}
function sparks(x, y, n, cols) {
  for (var i = 0; i < n; i++) { var a = rnd(0, TAU), v = rnd(40, 200); addPart({ type: 'star', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.8, max: 0.8, size: rnd(5, 10), color: pick(cols || ['#fff6a8', '#ffd23f', '#fff']), g: 120, rot: rnd(0, 3) }); }
}
function popText(x, y, text, color, size) { addPart({ type: 'text', x: x, y: y, vx: 0, vy: -70, life: 0.95, max: 0.95, size: size || 22, color: color || '#fff', text: text }); }
function ring(x, y, col) { addPart({ type: 'ring', x: x, y: y, vx: 0, vy: 0, life: 0.4, max: 0.4, size: 50, color: col }); }

function updateItemPos(it) {
  var a = it.ang0 + it.wob * Math.sin(it.ph + it.age * 3) * clamp(it.d / it.d0, 0, 1);
  it.ang = a; it.x = W / 2 + Math.cos(a) * it.d; it.y = H / 2 + Math.sin(a) * it.d;
}
function spawnOne(kind, angle, fromBoss) {
  var cfg = G.cfg, ang, d;
  if (fromBoss && G.boss && !G.boss.dead) {
    ang = Math.atan2(G.boss.y + 30 - H / 2, G.boss.x - W / 2); d = Math.hypot(G.boss.x - W / 2, G.boss.y + 30 - H / 2);
  } else {
    ang = angle !== undefined ? angle : rnd(0, TAU);
    var ca = Math.abs(Math.cos(ang)), sa = Math.abs(Math.sin(ang));
    d = Math.min(ca > 1e-4 ? (W / 2 + 40) / ca : 1e9, sa > 1e-4 ? (H / 2 + 40) / sa : 1e9);
  }
  var it = {
    kind: kind, ang0: ang, d: d, d0: d, x: 0, y: 0, ang: ang, state: 'in', age: 0, rot: 0,
    spd: cfg.speed * rnd(0.88, 1.12) * (kind === 'virus' ? 1.4 : kind === 'friend' ? 0.92 : isBonus(kind) ? 0.85 : 1),
    wob: 0, ph: rnd(0, TAU), masked: false, revealed: false, spin: 0, vx: 0, vy: 0, life: 0
  };
  if (isBad(kind) && Math.random() < cfg.wobP) it.wob = rnd(0.18, 0.34) * (Math.random() < 0.5 ? -1 : 1);
  if (kind === 'fake' && Math.random() < cfg.disguise) it.masked = true;
  G.items.push(it); updateItemPos(it);
}
function pickKind(noLetter) {
  var cfg = G.cfg;
  if (!noLetter && (Math.random() < cfg.letterP || G.sinceLetter >= cfg.letterGap)) { G.sinceLetter = 0; return 'friend'; }
  G.sinceLetter++;
  if (cfg.bonus.length && Math.random() < cfg.bonusP) {
    var k = wpick(cfg.bonus);
    if (k === 'heart' && G.hearts >= 5 && Math.random() < 0.6) k = 'slow';
    return k;
  }
  return wpick(cfg.bad);
}
function spawnEvent() {
  var cfg = G.cfg;
  if (cfg.burst > 0 && Math.random() < cfg.burst) {
    var base = rnd(0, TAU), n = 2 + (Math.random() < 0.4 ? 1 : 0);
    for (var i = 0; i < n; i++) spawnOne(wpick(cfg.bad), base + (i - (n - 1) / 2) * 0.4);
    return;
  }
  var k = pickKind();
  spawnOne(k, undefined, cfg.boss && isBad(k) && Math.random() < 0.65);
}

function hurt(msg) {
  G.hearts = Math.max(0, G.hearts - 1); G.lost++; G.combo = 0; G.shake = 0.35; G.flash = 0.4; G.mood = 'ouch'; G.moodT = 0.7;
  SFX.hit(); popText(W / 2, H / 2 - 70, msg || 'Ой!', '#ff6b6b', 28);
  updateHud();
  if (G.hearts <= 0 && !G.pending) G.pending = 'lose';
}
function bounceAway(it, speed) {
  it.state = 'out'; it.life = 0;
  var dx = it.x - W / 2, dy = it.y - H / 2, dd = Math.hypot(dx, dy) || 1;
  if (G.boss && !G.boss.dead && isBad(it.kind)) {
    dx = G.boss.x - it.x; dy = G.boss.y - it.y; dd = Math.hypot(dx, dy) || 1; speed = 640;
  }
  it.vx = dx / dd * speed; it.vy = dy / dd * speed; it.spin = rnd(-14, 14);
}
function hitShield(it) {
  if (it.kind === 'friend') {
    SFX.wrong(); burst(it.x, it.y, '#ff9fb7', 8, 180); ring(it.x, it.y, '#ff6b9a');
    hurt('Это же друг!'); bounceAway(it, 420);
  } else if (isBonus(it.kind)) {
    burst(it.x, it.y, '#fff', 10); popText(it.x, it.y - 20, 'Бонус! Лови телом', '#fff', 16); G.combo = 0; it.state = 'dead'; SFX.wrong();
  } else {
    var m = mult(), pts = 10 * m * (it.kind === 'virus' ? 2 : 1);
    addCombo(); G.score += pts; G.kills++;
    SFX.block(); ring(it.x, it.y, '#fff'); burst(it.x, it.y, '#7fe9ff', 10); sparks(it.x, it.y, 4);
    popText(it.x, it.y - 18, '+' + pts, '#fff', 20);
    bounceAway(it, 560);
    updateHud();
  }
}
function touchBody(it) {
  var k = it.kind;
  if (k === 'friend') {
    var m = mult(); addCombo(); G.caught++; G.score += 25 * m; SFX.catch();
    sparks(it.x, it.y, 10); burst(it.x, it.y, '#ff7aa0', 8); popText(W / 2, H / 2 - 66, '+' + 25 * m + ' ✉', '#ffe45e', 24);
    G.mood = 'happy'; G.moodT = 0.8;
    if (G.cfg.boss && G.caught % 3 === 0 && G.hearts < 5) { G.hearts++; popText(W / 2, H / 2 - 100, '+❤', '#ff6b9a', 24); }
    it.state = 'dead';
    updateHud();
    if (!G.cfg.boss && G.caught >= G.cfg.need && !G.pending) G.pending = 'win';
  } else if (isBonus(k)) {
    G.score += 15; SFX.bonus(); sparks(it.x, it.y, 12, ['#fff', '#7fe9ff', '#ffe45e']); ring(it.x, it.y, '#ffe45e');
    G.mood = 'happy'; G.moodT = 0.7; it.state = 'dead';
    if (k === 'slow') { G.slowT = 7; SFX.slow(); popText(W / 2, H / 2 - 70, '🐌 Замедление!', '#7fe9ff', 26); }
    else if (k === 'freeze') { G.freezeT = 3.2; SFX.freeze(); popText(W / 2, H / 2 - 70, '❄️ Всё замерло!', '#c8f1ff', 26); }
    else if (k === 'wide') { G.wideT = 9; popText(W / 2, H / 2 - 70, '🛡️ Широкий щит!', '#ffe45e', 26); }
    else if (k === 'heart') { if (G.hearts < 5) { G.hearts++; popText(W / 2, H / 2 - 70, '+1 ❤', '#ff9fb7', 28); } else { G.score += 100; popText(W / 2, H / 2 - 70, '+100', '#ffe45e', 26); } }
    applyMusicRate(); updateHud();
  } else {
    burst(it.x, it.y, '#ff5d5d', 12); ring(it.x, it.y, '#ff5d5d');
    hurt(k === 'virus' ? 'Вирус!' : k === 'fake' ? 'Фейк!' : 'Спам!'); it.state = 'dead';
  }
}
function hitBoss(it) {
  var b = G.boss; b.hp--; b.flash = 0.35; G.score += 30; SFX.bossHit();
  burst(it.x, it.y, '#fff', 12); sparks(it.x, it.y, 6, ['#ffe45e', '#fff', '#ff9f1a']); popText(b.x, b.y - 70, '-1', '#fff', 26);
  it.state = 'dead';
  updateHud();
  if (b.hp <= 0 && !G.pending) { b.hp = 0; b.dead = true; G.pending = 'win'; }
}

function update(dt) {
  G.t += dt;
  var kd = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
  if (kd) G.target += kd * 5.2 * dt;
  G.ang += angDiff(G.target, G.ang) * Math.min(1, dt * 26);
  if (G.moodT > 0) { G.moodT -= dt; if (G.moodT <= 0) G.mood = 'idle'; }
  G.shake = Math.max(0, G.shake - dt); G.flash = Math.max(0, G.flash - dt);
  if (G.hintT > 0) { G.hintT -= dt; if (G.hintT <= 0) $('#hint').style.opacity = 0; }
  if (G.boss) {
    G.boss.flash = Math.max(0, G.boss.flash - dt);
    if (G.boss.dead) { G.boss.sc = Math.max(0, G.boss.sc - dt * 1.1); if (Math.random() < 0.5) burst(G.boss.x + rnd(-40, 40), G.boss.y + rnd(-40, 40), pick(['#ffe45e', '#ff9f1a', '#fff']), 6, 300); }
  }

  if (G.state === 'run') {
    G.slowT = Math.max(0, G.slowT - dt); G.freezeT = Math.max(0, G.freezeT - dt); G.wideT = Math.max(0, G.wideT - dt);
    var rk = G.freezeT > 0 ? 2 : G.slowT > 0 ? 1 : 0;
    if (rk !== G.rk) { G.rk = rk; applyMusicRate(); }
    var tts = G.freezeT > 0 ? 0.05 : G.slowT > 0 ? 0.45 : 1;
    G.ts += (tts - G.ts) * Math.min(1, dt * 8);
    updateBuffs();
    G.bt += dt * G.ts;
    if (G.boss && !G.boss.dead) { G.boss.x = W / 2 + Math.sin(G.bt * 0.7) * Math.min(W * 0.3, 190); G.boss.y = Math.max(104, H / 2 - 175) + Math.sin(G.bt * 1.3) * 8; }

    G.spawnT -= dt * G.ts;
    var active = 0; G.items.forEach(function (it) { if (it.state === 'in') active++; });
    if (active === 0) G.spawnT = Math.min(G.spawnT, 0.25);
    if (G.spawnT <= 0 && !G.pending) { spawnEvent(); G.spawnT = G.cfg.spawnEvery * rnd(0.75, 1.25); }

    var dtI = dt * G.ts, remain = [];
    G.items.forEach(function (it) {
      if (it.state === 'in') {
        it.age += dtI; it.d -= it.spd * dtI; it.rot = Math.sin(it.age * 4 + it.ph) * 0.18; updateItemPos(it);
        if (it.masked && !it.revealed && it.d < R_SH + 170) { it.revealed = true; burst(it.x, it.y, '#ffd24a', 8, 150); SFX.reveal(); popText(it.x, it.y - 36, 'Фейк!', '#ff5d5d', 20); }
        var ir = 22;
        if (it.d <= BODY + ir * 0.5) touchBody(it);
        else if (it.d <= R_SH + 14 + ir * 0.4 && it.d > R_SH - 34) {
          if (Math.abs(angDiff(it.ang, G.ang)) <= shieldHalf() + ir / R_SH * 0.8) hitShield(it);
        }
      } else if (it.state === 'out') {
        it.life += dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.spin * dt;
        if (G.boss && !G.boss.dead && isBad(it.kind) && Math.hypot(G.boss.x - it.x, G.boss.y - it.y) < 58) hitBoss(it);
        else if (it.life > 1.3 || it.x < -80 || it.y < -80 || it.x > W + 80 || it.y > H + 80) it.state = 'dead';
      }
      if (it.state !== 'dead') remain.push(it);
    });
    G.items = remain;
    if (G.pending) endLevel(G.pending);
  }
  var np = [];
  G.parts.forEach(function (p) {
    p.life -= dt; if (p.life <= 0) return;
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; if (p.rot !== undefined) p.rot += dt * 4;
    np.push(p);
  });
  G.parts = np;
}

function endLevel(res) {
  G.pending = null;
  if (res === 'win') {
    G.state = 'win';
    G.items.forEach(function (it) { if (isBad(it.kind) || isBonus(it.kind)) burst(it.x, it.y, '#fff', 8); });
    G.items = []; G.slowT = G.freezeT = G.wideT = 0; applyMusicRate(); updateBuffs();
    G.mood = 'happy'; G.moodT = 99;
    for (var i = 0; i < 70; i++) addPart({ type: 'dot', x: rnd(0, W), y: rnd(-60, 0), vx: rnd(-40, 40), vy: rnd(80, 260), life: rnd(1.4, 2.6), max: 2.6, size: rnd(4, 7), color: pick(['#ff5d8f', '#ffd23f', '#36bff8', '#5be07f', '#b388ff']), g: 40 });
    SFX.win();
    var stars = G.lost <= 1 ? 3 : G.lost <= 3 ? 2 : 1;
    G.stars = stars;
    var prev = starsOf(G.L); if (stars > prev) save.stars[G.L - 1] = stars;
    for (var j = 0; j < G.L - 1; j++) if (!save.stars[j]) save.stars[j] = 1;
    if (G.score > (save.best[G.L - 1] || 0)) save.best[G.L - 1] = G.score;
    persist();
    setTimeout(showWin, 1100);
  } else {
    G.state = 'lose'; G.mood = 'ouch'; G.moodT = 99; SFX.lose();
    Music.setRate(0.8);
    setTimeout(showLose, 800);
  }
}
var PRAISE = ['Отлично!', 'Молодец!', 'Так держать!', 'Супер-щит!', 'Ловко!'];
function showWin() {
  if (!G || G.state !== 'win') return;
  var L = G.L, st = G.stars, final = L === 30, wd = G.wd;
  var starHtml = '<div class="bigstars">' + [0, 1, 2].map(function () { return '<span class="s">★</span>'; }).join('') + '</div>';
  var title = final ? '🏆 Интернет спасён!' : G.cfg.boss ? '👑 Босс побеждён!' : pick(PRAISE);
  var sub = final ? 'Ты прошёл все 30 уровней, победил Короля Спама и отстоял сеть. Лугаком гордится тобой!' : G.cfg.boss ? 'Босс «' + wd.boss + '» убегает! Впереди новый мир.' : 'Уровень ' + L + ' пройден!';
  var best = save.best[L - 1] || G.score;
  dialog('<span class="ribbon">' + (final ? 'Финал' : 'Уровень ' + L) + '</span><h2>' + title + '</h2><p>' + sub + '</p>' + starHtml +
    '<div class="stat"><span>Очки: ' + G.score + '</span><span>Рекорд: ' + best + '</span><span>Серия: ' + G.bestCombo + '</span></div>' +
    (st < 3 ? '<p style="font-size:14px">3 звезды — если потерять не больше 1 сердца.</p>' : '') +
    '<div class="row"><button class="btn blue small" data-a="map">Карта</button><button class="btn orange small" data-a="again">Ещё раз ↻</button>' +
    (final ? '' : '<button class="btn" data-a="next">Дальше ▶</button>') + '</div>', {
    map: function () { closeDialog(); openMap(); },
    again: function () { startLevel(L); },
    next: function () { closeDialog(); openMap(); setTimeout(function () { openLevel(L + 1); }, 60); }
  });
  $$('#dlg .bigstars .s').forEach(function (s, i) { setTimeout(function () { s.classList.add(i < st ? 'on' : 'off'); if (i < st) SFX.bonus(); }, 300 + i * 380); });
}
function showLose() {
  if (!G || G.state !== 'lose') return;
  var L = G.L;
  dialog('<span class="ribbon" style="background:#e0284f">Уровень ' + L + '</span><h2>Спам прорвался!</h2><canvas width="160" height="140" data-k="raccoon" style="width:110px;height:96px"></canvas><p>Не сдавайся! Подсказка: ' + pick(TIPS) + '</p>' +
    '<div class="row"><button class="btn blue small" data-a="map">Карта</button><button class="btn big" data-a="again">Ещё раз ↻</button></div>', {
    map: function () { closeDialog(); openMap(); },
    again: function () { startLevel(L); }
  });
}
function pauseGame() {
  if (!G || cur !== 'play' || G.state !== 'run') return;
  G.state = 'paused'; Music.pause();
  dialog('<h2>⏸ Пауза</h2><p>Лугаком отдыхает. Спам подождёт!</p><div class="row"><button class="btn blue small" data-a="map">На карту</button><button class="btn orange small" data-a="again">Заново</button><button class="btn" data-a="go">Продолжить</button></div>', {
    go: resumeGame,
    again: function () { Music.resume(); startLevel(G.L); },
    map: function () { Music.resume(); closeDialog(); G = null; openMap(); }
  });
}
function resumeGame() { if (G && G.state === 'paused') { closeDialog(); Music.resume(); G.state = 'run'; } }

/* ================= игра: отрисовка ================= */
function cloud(x, y, s) {
  cx.beginPath(); cx.arc(x, y, s * 0.55, 0, TAU); cx.arc(x + s * 0.6, y + s * 0.1, s * 0.45, 0, TAU); cx.arc(x - s * 0.6, y + s * 0.15, s * 0.4, 0, TAU); cx.arc(x + s * 0.2, y - s * 0.3, s * 0.45, 0, TAU); cx.fill();
}
function hills(base, amp, f, ph) {
  cx.beginPath(); cx.moveTo(0, H);
  for (var x = 0; x <= W + 20; x += 20) cx.lineTo(x, base + Math.sin(x * f + ph) * amp);
  cx.lineTo(W, H); cx.closePath(); cx.fill();
}
function drawBG() {
  var wd = G.wd, t = G.t, g = cx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, wd.sky[0]); g.addColorStop(1, wd.sky[1]); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  var i, p;
  switch (wd.fx) {
    case 'clouds': cx.fillStyle = 'rgba(255,255,255,.92)'; for (i = 0; i < 7; i++) { p = G.bg[i]; cloud(((p.x * (W + 240) + t * (6 + p.s * 9)) % (W + 240)) - 120, 50 + p.y * H * 0.55, 18 + p.s * 22); } break;
    case 'bubbles': cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 2; for (i = 0; i < 22; i++) { p = G.bg[i]; cx.beginPath(); cx.arc(p.x * W + Math.sin(t + p.ph) * 12, H - ((t * 22 * p.s + p.y * H) % H), 4 + p.s * 6, 0, TAU); cx.stroke(); } break;
    case 'snow': cx.fillStyle = '#fff'; for (i = 0; i < 30; i++) { p = G.bg[i]; cx.beginPath(); cx.arc(p.x * W + Math.sin(t * 0.8 + p.ph) * 22, (t * 32 * p.s + p.y * H) % H, 2 + p.s * 2, 0, TAU); cx.fill(); } break;
    case 'confetti': for (i = 0; i < 26; i++) { p = G.bg[i]; cx.save(); cx.translate(p.x * W + Math.sin(t + p.ph) * 14, (t * 26 * p.s + p.y * H) % H); cx.rotate(t * 2 + p.ph); cx.fillStyle = ['#ff5d8f', '#ffd23f', '#36bff8', '#5be07f', '#b388ff'][p.c]; cx.fillRect(-4, -2, 8, 4); cx.restore(); } break;
    case 'stars': cx.fillStyle = '#fff'; for (i = 0; i < 30; i++) { p = G.bg[i]; cx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + p.ph)); cx.beginPath(); cx.arc(p.x * W, p.y * H, 1 + p.s, 0, TAU); cx.fill(); } cx.globalAlpha = 1;
      ell(cx, W * 0.82, H * 0.2, 34, 34, '#ff9ed2', '#2a1060', 4); cx.beginPath(); cx.ellipse(W * 0.82, H * 0.2, 56, 12, -0.3, 0, TAU); cx.lineWidth = 5; cx.strokeStyle = '#ffe45e'; cx.stroke(); break;
    case 'embers': var gg = cx.createLinearGradient(0, H * 0.6, 0, H); gg.addColorStop(0, 'rgba(255,120,40,0)'); gg.addColorStop(1, 'rgba(255,120,40,.5)'); cx.fillStyle = gg; cx.fillRect(0, H * 0.6, W, H * 0.4);
      for (i = 0; i < 26; i++) { p = G.bg[i]; cx.fillStyle = p.c % 2 ? '#ffb347' : '#ff6a3d'; cx.beginPath(); cx.arc(p.x * W + Math.sin(t + p.ph) * 14, H - ((t * 36 * p.s + p.y * H) % H), 1.5 + p.s * 2, 0, TAU); cx.fill(); } break;
  }
  cx.fillStyle = wd.hill2; hills(H * 0.84, 22, 0.011, 1);
  cx.fillStyle = wd.hill; hills(H * 0.92, 18, 0.015, 3);
  var ax = W / 2, ay = H / 2;
  cx.beginPath(); cx.arc(ax, ay + 6, 112, 0, TAU); cx.fillStyle = 'rgba(0,0,0,.18)'; cx.fill();
  cx.beginPath(); cx.arc(ax, ay, 110, 0, TAU); cx.fillStyle = wd.ground; cx.fill(); cx.lineWidth = 5; cx.strokeStyle = 'rgba(255,255,255,.65)'; cx.stroke();
  cx.beginPath(); cx.setLineDash([5, 9]); cx.arc(ax, ay, R_SH, 0, TAU); cx.lineWidth = 3; cx.strokeStyle = 'rgba(255,255,255,.45)'; cx.stroke(); cx.setLineDash([]);
}
function drawParts() {
  G.parts.forEach(function (p) {
    var a = clamp(p.life / p.max, 0, 1); cx.globalAlpha = a;
    if (p.type === 'text') {
      cx.font = '900 ' + p.size + 'px ' + FONT; cx.textAlign = 'center'; cx.lineWidth = 5; cx.strokeStyle = '#13264d'; cx.lineJoin = 'round';
      cx.strokeText(p.text, p.x, p.y); cx.fillStyle = p.color; cx.fillText(p.text, p.x, p.y);
    } else if (p.type === 'ring') {
      cx.beginPath(); cx.arc(p.x, p.y, 8 + (1 - a) * p.size, 0, TAU); cx.lineWidth = 4; cx.strokeStyle = p.color; cx.stroke();
    } else if (p.type === 'star') {
      cx.fillStyle = p.color; sparkle(cx, p.x, p.y, p.size * (0.5 + a * 0.5), p.rot);
    } else {
      cx.fillStyle = p.color; cx.beginPath(); cx.arc(p.x, p.y, p.size * (0.4 + a * 0.6), 0, TAU); cx.fill();
    }
  });
  cx.globalAlpha = 1;
}
function draw() {
  cx.setTransform(S * DPR, 0, 0, S * DPR, 0, 0);
  cx.save();
  if (G.shake > 0) cx.translate(rnd(-1, 1) * G.shake * 18, rnd(-1, 1) * G.shake * 18);
  drawBG();
  if (G.boss && G.boss.sc > 0) { cx.save(); cx.translate(G.boss.x, G.boss.y); cx.scale(G.boss.sc, G.boss.sc); cx.rotate(G.boss.dead ? (1 - G.boss.sc) * 6 : 0); cx.translate(-G.boss.x, -G.boss.y); drawBoss(cx, G.boss, G.cfg.world, G.t); cx.restore(); }
  var ax = W / 2, ay = H / 2;
  G.items.forEach(function (it) {
    cx.save(); cx.translate(it.x, it.y); cx.rotate(it.rot);
    if (it.state === 'out') { cx.globalAlpha = clamp(1.2 - it.life / 1.1, 0, 1); }
    if (G.slowT > 0 || G.freezeT > 0) { cx.shadowColor = '#7fe9ff'; cx.shadowBlur = 14; }
    drawItem(cx, it.kind, 24, G.t * 1 + it.ph, it);
    cx.restore();
  });
  cx.save(); cx.translate(ax, ay);
  drawRaccoon(cx, 0.95, G.mood, { x: Math.cos(G.ang) * 0.9, y: Math.sin(G.ang) * 0.9 }, G.t, false);
  drawShield(cx, G.ang, shieldHalf(), R_SH, G.t, G.wideT > 0);
  cx.restore();
  drawParts();
  cx.restore();
  if (G.freezeT > 0) { cx.fillStyle = 'rgba(190,235,255,.3)'; cx.fillRect(0, 0, W, H); }
  else if (G.slowT > 0) { cx.fillStyle = 'rgba(80,170,255,.15)'; cx.fillRect(0, 0, W, H); }
  if (G.slowT > 0 || G.freezeT > 0) {
    var vg = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
    vg.addColorStop(0, 'rgba(60,150,255,0)'); vg.addColorStop(1, 'rgba(60,150,255,.4)'); cx.fillStyle = vg; cx.fillRect(0, 0, W, H);
  }
  if (G.flash > 0) {
    var rg = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7);
    rg.addColorStop(0, 'rgba(255,40,60,0)'); rg.addColorStop(1, 'rgba(255,40,60,' + (G.flash * 1.3) + ')'); cx.fillStyle = rg; cx.fillRect(0, 0, W, H);
  }
}

/* ================= заставка: демо-игра ================= */
var tcv = $('#tcv'), tc = tcv.getContext('2d');
var T = { items: [], t: 0, spawn: 0.3, ang: -Math.PI / 2, mood: 'idle', moodT: 0, parts: [] };
function titleFrame(dt) {
  T.t += dt; T.spawn -= dt;
  if (T.spawn <= 0) {
    T.spawn = rnd(0.7, 1.2);
    var a = rnd(0, TAU), kind = pick(['spam', 'spam', 'fake', 'virus', 'friend', 'friend']);
    T.items.push({ kind: kind, a: a, d: 250, out: false, vx: 0, vy: 0, x: 0, y: 0, life: 0, rot: 0, ph: rnd(0, TAU) });
  }
  /* «автопилот» щита: следит за ближайшим врагом */
  var best = null;
  T.items.forEach(function (it) { if (!it.out && it.kind !== 'friend' && (!best || it.d < best.d)) best = it; });
  if (best) T.ang += angDiff(best.a, T.ang) * Math.min(1, dt * 9);
  T.moodT -= dt; if (T.moodT <= 0) T.mood = 'idle';
  var keep = [];
  T.items.forEach(function (it) {
    if (!it.out) {
      it.d -= 70 * dt; it.rot = Math.sin(T.t * 4 + it.ph) * 0.2;
      it.x = Math.cos(it.a) * it.d; it.y = Math.sin(it.a) * it.d;
      if (it.d < 104 && it.d > 80 && it.kind !== 'friend' && Math.abs(angDiff(it.a, T.ang)) < 0.62) { it.out = true; it.vx = Math.cos(it.a) * 420; it.vy = Math.sin(it.a) * 420; T.parts.push({ x: it.x, y: it.y, life: 0.4, max: 0.4 }); }
      else if (it.d < 40) { if (it.kind === 'friend') { T.mood = 'happy'; T.moodT = 0.8; T.parts.push({ x: it.x, y: it.y, life: 0.5, max: 0.5, star: true }); } else { T.mood = 'ouch'; T.moodT = 0.5; } return; }
    } else { it.life += dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += dt * 10; if (it.life > 0.9) return; }
    keep.push(it);
  });
  T.items = keep;
  T.parts = T.parts.filter(function (p) { p.life -= dt; return p.life > 0; });
  tc.setTransform(2, 0, 0, 2, 0, 0); tc.clearRect(0, 0, 400, 320);
  tc.save(); tc.translate(200, 168);
  tc.beginPath(); tc.arc(0, 8, 96, 0, TAU); tc.fillStyle = 'rgba(255,255,255,.35)'; tc.fill();
  T.items.forEach(function (it) { tc.save(); tc.translate(it.x, it.y); tc.rotate(it.rot); if (it.out) tc.globalAlpha = clamp(1 - it.life / 0.9, 0, 1); drawItem(tc, it.kind, 22, T.t + it.ph, {}); tc.restore(); });
  drawRaccoon(tc, 1.25, T.mood, { x: Math.cos(T.ang) * 0.9, y: Math.sin(T.ang) * 0.9 }, T.t, false);
  drawShield(tc, T.ang, 0.62, 92, T.t, false);
  T.parts.forEach(function (p) { var a = p.life / p.max; tc.globalAlpha = a; tc.fillStyle = p.star ? '#ffe45e' : '#fff'; if (p.star) sparkle(tc, p.x, p.y, 14 * a + 4, T.t * 4); else { tc.beginPath(); tc.arc(p.x, p.y, 10 + (1 - a) * 22, 0, TAU); tc.lineWidth = 4; tc.strokeStyle = '#fff'; tc.stroke(); } });
  tc.globalAlpha = 1;
  tc.restore();
}

/* ================= ввод ================= */
function aimAt(e) {
  if (!G || cur !== 'play') return;
  var r = cv.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  if (dx * dx + dy * dy < 100) return;
  G.target = Math.atan2(dy, dx);
}
cv.addEventListener('pointermove', aimAt);
cv.addEventListener('pointerdown', function (e) { aimAt(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
window.addEventListener('keydown', function (e) {
  Music.unlock();
  var k = e.code;
  if (k === 'ArrowLeft' || k === 'KeyA') { keys.l = true; if (cur === 'play') e.preventDefault(); }
  else if (k === 'ArrowRight' || k === 'KeyD') { keys.r = true; if (cur === 'play') e.preventDefault(); }
  else if (k === 'KeyP' || k === 'Escape') { if (G && G.state === 'paused') resumeGame(); else pauseGame(); }
  else if (k === 'KeyM') toggleSound();
});
window.addEventListener('keyup', function (e) {
  var k = e.code;
  if (k === 'ArrowLeft' || k === 'KeyA') keys.l = false;
  else if (k === 'ArrowRight' || k === 'KeyD') keys.r = false;
});
window.addEventListener('pointerdown', function () { Music.unlock(); }, true);
window.addEventListener('blur', function () { keys.l = keys.r = false; pauseGame(); });
document.addEventListener('visibilitychange', function () { if (document.hidden) pauseGame(); });
window.addEventListener('resize', function () { if (cur === 'play') resize(); });

function toggleSound() {
  save.muted = !save.muted; Music.setMuted(save.muted); persist(); $('#btnSound').innerHTML = save.muted ? SND_OFF : SND_ON;
}
$('#btnSound').addEventListener('click', toggleSound);
$('#btnPause').addEventListener('click', function () { SFX.click(); pauseGame(); });
$('#btnStart').addEventListener('click', function () { Music.unlock(); SFX.click(); openMap(); });
$('#mapBack').addEventListener('click', function () { SFX.click(); show('title'); });
$('#btnHelp').addEventListener('click', function () {
  SFX.click();
  dialog('<span class="ribbon">Как играть</span><h2>Щит Лугакома</h2><p>Води мышкой или пальцем — <b>щит</b> поворачивается за тобой (или клавиши ← → / A D).</p><div class="news">' +
    ['friend', 'spam', 'fake', 'virus', 'slow', 'freeze', 'heart', 'wide'].map(function (k) { return newsCard(k); }).join('') +
    '</div><p>Потерял все 5 сердец — уровень придётся начать заново. Чем меньше потерь, тем больше звёзд ⭐</p><div class="row"><button class="btn" data-a="ok">Понятно!</button></div>', { ok: closeDialog });
});
$('#mapInner').addEventListener('click', function (e) {
  var n = e.target.closest ? e.target.closest('.node') : null;
  if (!n) return;
  var L = +n.getAttribute('data-l');
  if (L > unlockedUpTo()) { n.classList.remove('shake'); void n.getBoundingClientRect(); n.classList.add('shake'); SFX.wrong(); toast('Сначала пройди предыдущие уровни!'); return; }
  SFX.click(); openLevel(L);
});

/* ================= запуск ================= */
Music.setMuted(save.muted); $('#btnSound').innerHTML = save.muted ? SND_OFF : SND_ON;
Music.play('map');
var last = performance.now();
function frame(now) {
  var dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (cur === 'title') titleFrame(dt);
  else if (cur === 'play' && G) { if (G.state !== 'paused') update(dt); draw(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__shield = { openLevel: openLevel, get G() { return G; }, save: save };
