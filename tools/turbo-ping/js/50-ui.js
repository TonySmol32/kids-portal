/* ============ Интерфейс ============ */
G.pbY = H - 60;
const stage = $('stage');
const screens = ['title', 'chars', 'tracks'];

function fitStage() { stage.style.fontSize = (stage.clientWidth / 960 * 16) + 'px'; }
window.addEventListener('resize', fitStage); fitStage();

function showScreen(name) {
  G.mode = name;
  screens.forEach((s) => $('scr-' + s).classList.toggle('hide', s !== name));
  $('menubg').classList.remove('hide');
  cv.style.display = 'none'; $('hud').style.display = 'none'; $('touch').style.display = 'none';
  $('scr-pause').classList.add('hide'); $('scr-result').classList.add('hide');
  $('b-pause').classList.add('hide');
  engineStop();
  if (A.ctx) playMusic('menu'); else A.want = 'menu';
}
function enterRaceView() {
  screens.forEach((s) => $('scr-' + s).classList.add('hide'));
  $('menubg').classList.add('hide');
  cv.style.display = 'block'; $('hud').style.display = 'block';
  $('scr-pause').classList.add('hide'); $('scr-result').classList.add('hide');
  $('b-pause').classList.remove('hide');
  if (IS_TOUCH) $('touch').style.display = 'block';
}
const IS_TOUCH = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || 'ontouchstart' in window;

/* ---------- выбор героя ---------- */
function bar(v, col) { return '<i><b style="width:' + v * 20 + '%;background:' + col + '"></b></i>'; }
function buildCards() {
  $('cards').innerHTML = CHARS.map((c, i) =>
    '<button class="card" data-i="' + i + '"><div class="ph"><img src="' + c.img + '" alt="' + c.name + '"></div>' +
    '<div class="nm">' + c.name + '</div>' +
    '<div class="stat"><span>⚡ Скорость</span>' + bar(c.stats.speed, 'linear-gradient(90deg,#ffe14d,#ff7a3d)') + '</div>' +
    '<div class="stat"><span>🚀 Разгон</span>' + bar(c.stats.accel, 'linear-gradient(90deg,#27e6ff,#2a7bff)') + '</div>' +
    '<div class="stat"><span>🎯 Руль</span>' + bar(c.stats.handle, 'linear-gradient(90deg,#ff7ad9,#c21fb0)') + '</div></button>').join('');
  [...$('cards').children].forEach((el) => el.addEventListener('click', () => { SFX.click(); G.char = +el.dataset.i; refreshChars(); }));
}
function refreshChars() {
  [...$('cards').children].forEach((el, i) => el.classList.toggle('sel', i === G.char));
  $('cdesc').innerHTML = CHARS[G.char].desc;
}
function buildTracks() {
  $('tracks').innerHTML = THEMES.map((t, i) => {
    const b = store('best' + i);
    return '<button class="tcard" data-i="' + i + '"><div class="tp" style="background:' + t.cardBg + '"><div class="road"></div><div class="em">' + t.emoji + '</div></div>' +
      '<div class="tt"><div class="tn">' + t.name + '</div><div class="ts">Сложность: <span class="stars-d">' + '★'.repeat(t.diff) + '<span style="opacity:.3">' + '★'.repeat(3 - t.diff) + '</span></span></div>' +
      '<div class="tb">' + (b ? '🏆 ' + fmtTime(parseFloat(b)) : LAPS + ' круга') + '</div></div></button>';
  }).join('');
  [...$('tracks').children].forEach((el) => el.addEventListener('click', () => { SFX.click(); G.track = +el.dataset.i; refreshTracks(); }));
}
function refreshTracks() {
  [...$('tracks').children].forEach((el, i) => el.classList.toggle('sel', i === G.track));
  $('tdesc').textContent = THEMES[G.track].blurb;
}

/* ---------- HUD ---------- */
const hc = {};
function hudInit() {
  enterRaceView();
  hc.pos = hc.lap = hc.it = hc.sv = hc.pg = null;
  $('h-prog').querySelectorAll('.d').forEach((e) => e.remove());
  G.racers.forEach((r) => {
    const d = document.createElement('div'); d.className = 'd' + (r.isPlayer ? ' me' : ''); d.innerHTML = '<img src="' + r.c.img + '">';
    r.dot = d; $('h-prog').appendChild(d);
  });
  $('h-best').textContent = G.best ? 'рекорд ' + fmtTime(G.best) : '';
  $('h-help').style.opacity = 1;
  $('h-lap').textContent = 'КРУГ 1/' + LAPS;
  hudItem();
}
function hudHelpShow() { $('h-help').style.opacity = 1; clearTimeout(G.helpT); G.helpT = setTimeout(() => { $('h-help').style.opacity = 0; }, 7000); }
function hudItem() {
  const it = G.player && G.player.item;
  $('h-itemic').textContent = it ? ITEMS[it].ic : '';
  $('h-item').classList.toggle('has', !!it);
  $('h-item-t').textContent = it ? ITEMS[it].name + ' — ' + (IS_TOUCH ? 'кнопка 🎁' : 'пробел') : '';
}
function hudUpdate() {
  const pr = G.player; if (!pr) return;
  const rk = pr.finished ? ranking().indexOf(pr) : pr.rank;
  if (hc.pos !== rk) { hc.pos = rk; $('h-posn').textContent = rk + 1; }
  const lap = clamp(pr.lapN, 1, LAPS);
  if (hc.lap !== lap) { hc.lap = lap; $('h-lap').textContent = 'КРУГ ' + lap + '/' + LAPS; }
  $('h-timev').textContent = fmtTime(pr.finished ? pr.finishT : G.time);
  const sp = Math.round(pr.speed / BASE_MAX * 340);
  if (hc.sv !== sp) { hc.sv = sp; $('h-sv').textContent = sp; $('h-sb').style.width = clamp(pr.speed / (BASE_MAX * 1.4) * 100, 0, 100) + '%'; $('h-ping').textContent = 'пинг: ' + Math.max(1, Math.round(32 - pr.speed / BASE_MAX * 29)) + ' мс'; }
  G.racers.forEach((r) => { const p = clamp(r.pos / (LAPS * G.TL), 0, 1); r.dot.style.left = p * 100 + '%'; r.dot.style.zIndex = r.isPlayer ? 3 : 1; });
  if (hc.it !== pr.item) { hc.it = pr.item; hudItem(); }
}
function banner(text, long, size) {
  const b = $('h-banner'); b.textContent = text; b.style.fontSize = (size ? size * 14 : text.length > 5 ? 4.2 : 7) + 'em';
  b.classList.remove('pop', 'long'); void b.offsetWidth; b.classList.add(long ? 'long' : 'pop');
}
function toast(text) {
  const b = $('h-toast'); b.textContent = text;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}

/* ---------- результаты ---------- */
function showResults() {
  G.rs = 'done';
  engineStop();
  const rank = ranking(), pr = G.player, place = rank.indexOf(pr) + 1;
  const stars = [3, 2, 1, 0][place - 1];
  const titles = ['1 место! 🏆', '2 место! 🥈', '3 место! 🥉', '4 место'];
  const msgs = [
    'Ура! Ты быстрее света — настоящий чемпион сети!',
    'Серебро! Ещё чуть-чуть до золота — лови бонусы и дрифти!',
    'Бронза! Заносы (Shift) в поворотах дают мини-турбо — попробуй!',
    'Не беда! Собирай коробки «?» и жми на ускорители — получится!',
  ];
  $('r-title').textContent = titles[place - 1];
  $('r-stars').innerHTML = [0, 1, 2].map((i) => '<span style="color:' + (i < stars ? '#ffe14d' : '#4b3a8a') + '">★</span>').join('');
  $('r-msg').textContent = msgs[place - 1];
  $('r-list').innerHTML = rank.map((r, i) =>
    '<div class="res-row' + (r.isPlayer ? ' me' : '') + '"><span class="pl">' + (i + 1) + '</span><img src="' + r.c.img + '"><span class="rn">' + r.c.name + (r.isPlayer ? ' (ты)' : '') + '</span><span class="rt">' + (r.finished ? fmtTime(r.finishT) : '—') + '</span></div>').join('');
  const prev = G.best;
  let bt = '';
  if (pr.finished && (!prev || pr.finishT < prev)) { store('best' + G.track, String(pr.finishT)); bt = prev ? '🎉 Новый рекорд трассы!' : '🎉 Рекорд трассы поставлен!'; G.best = pr.finishT; }
  else if (prev) bt = 'Рекорд трассы: ' + fmtTime(prev);
  $('r-best').textContent = bt;
  $('scr-result').classList.remove('hide');
  $('b-pause').classList.add('hide');
  if (place === 4) SFX.lose();
  buildTracks();
  if (A.ctx) playMusic('menu');
}

/* ---------- пауза ---------- */
function pauseGame(on) {
  if (G.mode !== 'race' || (G.rs !== 'run' && G.rs !== 'count' && G.rs !== 'paused')) return;
  if (on && G.rs !== 'paused') {
    G.prevRs = G.rs; G.rs = 'paused'; $('scr-pause').classList.remove('hide');
    if (A.ctx) A.ctx.suspend();
  } else if (!on && G.rs === 'paused') {
    G.rs = G.prevRs; $('scr-pause').classList.add('hide');
    if (A.ctx) A.ctx.resume();
  }
}

/* ---------- кнопки ---------- */
function go(fn) { return () => { audioInit(); SFX.click(); fn(); }; }
$('b-play').addEventListener('click', go(() => showScreen('chars')));
$('b-chars-next').addEventListener('click', go(() => showScreen('tracks')));
$('b-start').addEventListener('click', go(() => { startRace(); }));
document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', go(() => showScreen(b.dataset.back))));
$('b-resume').addEventListener('click', go(() => pauseGame(false)));
$('b-restart').addEventListener('click', go(() => { if (A.ctx) A.ctx.resume(); startRace(); }));
$('b-exit').addEventListener('click', go(() => { if (A.ctx) A.ctx.resume(); G.rs = 'idle'; showScreen('tracks'); }));
$('b-pause').addEventListener('click', go(() => pauseGame(true)));
$('b-mute').addEventListener('click', () => { audioInit(); setMuted(!A.muted); });
$('r-again').addEventListener('click', go(() => startRace()));
$('r-tracks').addEventListener('click', go(() => showScreen('tracks')));
$('r-chars').addEventListener('click', go(() => showScreen('chars')));

/* ---------- клавиатура ---------- */
const KMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', ShiftLeft: 'drift', ShiftRight: 'drift', KeyZ: 'drift', KeyX: 'drift' };
window.addEventListener('keydown', (e) => {
  audioInit();
  if (A.want && A.ctx) { const w = A.want; A.want = null; playMusic(w); }
  const k = KMAP[e.code];
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyM') { setMuted(!A.muted); return; }
  if (G.mode === 'race') {
    if (k) { KEYS[k] = 1; if (k === 'drift') { /* повторное нажатие разрешает новый занос */ } }
    if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'ControlLeft' || e.code === 'Enter' || e.code === 'ArrowUp' && false) { if (!e.repeat) useItem(G.player); }
    if (e.code === 'KeyP' || e.code === 'Escape') pauseGame(G.rs !== 'paused');
    return;
  }
  if (e.code === 'Enter' || e.code === 'Space') {
    if (!$('scr-result').classList.contains('hide')) { $('r-again').click(); return; }
    if (G.mode === 'title') $('b-play').click(); else if (G.mode === 'chars') $('b-chars-next').click(); else if (G.mode === 'tracks') $('b-start').click();
  }
  if (e.code === 'Escape') { if (G.mode === 'chars') showScreen('title'); else if (G.mode === 'tracks') showScreen('chars'); }
  if (G.mode === 'chars' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { G.char = mod(G.char + (e.code === 'ArrowLeft' ? -1 : 1), 4); SFX.click(); refreshChars(); }
  if (G.mode === 'tracks' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { G.track = mod(G.track + (e.code === 'ArrowLeft' ? -1 : 1), 3); SFX.click(); refreshTracks(); }
});
window.addEventListener('keyup', (e) => { const k = KMAP[e.code]; if (k) KEYS[k] = 0; });
window.addEventListener('blur', () => { Object.keys(KEYS).forEach((k) => (KEYS[k] = 0)); Object.keys(TOUCH).forEach((k) => (TOUCH[k] = 0)); pauseGame(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(true); });
window.addEventListener('pointerdown', () => { audioInit(); if (A.want && A.ctx) { const w = A.want; A.want = null; playMusic(w); } try { window.focus(); } catch (e) {} });

/* ---------- сенсорные кнопки ---------- */
document.querySelectorAll('#touch .tb').forEach((b) => {
  const k = b.dataset.k;
  const on = (e) => { e.preventDefault(); b.setPointerCapture && b.setPointerCapture(e.pointerId); b.classList.add('on'); if (k === 'item') useItem(G.player); else TOUCH[k] = 1; };
  const off = (e) => { e.preventDefault(); b.classList.remove('on'); if (k !== 'item') TOUCH[k] = 0; };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
});

/* ---------- главный цикл ---------- */
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.mode === 'race' && G.rs !== 'paused' && G.rs !== 'idle') {
    try {
      if (dt > 1 / 40) { update(dt / 2); update(dt / 2); } else update(dt);
      if (G.mode === 'race') render();
    } catch (e) { if (window.console) console.error(e); }
  }
}

/* ---------- старт ---------- */
function boot() {
  $('img-poster').src = IMG.poster;
  buildSprites(); buildCards(); buildTracks(); refreshChars(); refreshTracks();
  $('b-mute').textContent = A.muted ? '🔇' : '🔊';
  showScreen('title');
  requestAnimationFrame(loop);
}
boot();

/* для отладки/тестов */
window.__TP = { aiInput, segAt, G, KEYS, useItem, ranking, startRace, CHARS, THEMES, update, render, SPR, TRACKS_MUSIC };
