/* ============ Турбо-Пинг: ядро ============ */
const W = 960, H = 540;
const SEG = 200;            // длина сегмента дороги
const ROAD = 900;           // половина ширины дороги
const CAM_H = 1000;         // высота камеры
const CAM_D = 1 / Math.tan(50 * Math.PI / 180);
const DRAW = 220;           // дальность прорисовки (сегментов)
const PLAYER_Z = CAM_H * CAM_D;
const BASE_MAX = 11000;     // базовая максимальная скорость
const LAPS = 3;
const CURVE_K = 2000 / ROAD;
const KART_F = 0.34;        // ширина карта в долях половины дороги
const CENTRI = 0.24;
const TAU = Math.PI * 2;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const mod = (a, n) => ((a % n) + n) % n;
const $ = (id) => document.getElementById(id);
const easeIn = (a, b, p) => a + (b - a) * p * p;
const easeIO = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fmtTime(t) {
  const m = Math.floor(t / 60), s = t - m * 60;
  return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2);
}
function store(key, val) {
  try { if (val === undefined) return localStorage.getItem('tp_' + key); localStorage.setItem('tp_' + key, val); } catch (e) { return null; }
}

/* ---------- герои ---------- */
const CHARS = [
  { id: 'lugacom', name: 'Енот Лугаком', short: 'Лугаком',
    desc: '<b>Главный инженер сети.</b> Надёжный универсал: уверенно едет, отлично держит руль — идеальный выбор для первой гонки!',
    stats: { speed: 4, accel: 3, handle: 4 }, img: IMG.lugacom, color: '#38a0ff',
    fur: '#8b6b52', furD: '#3b2a22', furL: '#efe3d3', hood: '#1e6ff0', hoodD: '#1550c0',
    k1: '#3a86ff', k2: '#15409e', acc: '#38d9f5', strap: '#ffcc33', ear: 'raccoon' },
  { id: 'byte', name: 'Бельчонок Байт', short: 'Байт',
    desc: '<b>Шустрый курьер данных.</b> Мгновенно разгоняется после поворотов и заносов, а пушистый хвост помогает держать баланс!',
    stats: { speed: 3, accel: 5, handle: 3 }, img: IMG.byte, color: '#35d87a',
    fur: '#d9843a', furD: '#8a4a1a', furL: '#f6c38a', hood: '#25b85f', hoodD: '#16803f',
    k1: '#3be07a', k2: '#12804a', acc: '#b8ff4d', strap: '#fff', ear: 'squirrel' },
  { id: 'pixi', name: 'Лисичка Пикси', short: 'Пикси',
    desc: '<b>Королева скорости.</b> Развивает самую высокую максимальную скорость, но разгоняется не сразу. Любит длинные прямые!',
    stats: { speed: 5, accel: 2, handle: 3 }, img: IMG.pixi, color: '#ff4fb0',
    fur: '#f2711f', furD: '#9a3d08', furL: '#fff3e6', hood: '#e83e9c', hoodD: '#a01a6b',
    k1: '#ff4fb0', k2: '#a01a6b', acc: '#ffd166', strap: '#ff8fd0', ear: 'fox' },
  { id: 'router', name: 'Ёжик Роутер', short: 'Роутер',
    desc: '<b>Колючий и надёжный.</b> Лучше всех справляется с поворотами и заносами. Две антенны всегда ловят самый быстрый сигнал!',
    stats: { speed: 3, accel: 3, handle: 5 }, img: IMG.router, color: '#9b6bff',
    fur: '#d9b48a', furD: '#4a2f1c', furL: '#f3dcc0', hood: '#7c4dff', hoodD: '#4a22b8',
    k1: '#9b6bff', k2: '#4a22b8', acc: '#ff7ad9', strap: '#27e6ff', ear: 'hedgehog' },
];

const ITEMS = {
  boost:  { ic: '⚡', name: 'Турбо-ускорение', hint: 'Жми пробел — и лети!' },
  shield: { ic: '🛡️', name: 'Антивирус-щит', hint: 'Защитит от любой беды' },
  missile:{ ic: '📡', name: 'Пинг-сигнал', hint: 'Догонит того, кто впереди' },
  trap:   { ic: '🌀', name: 'Лаг-клякса', hint: 'Брось её позади себя' },
};
