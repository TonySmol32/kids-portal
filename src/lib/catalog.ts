/**
 * Shared progress catalog: activities, stars (achievements) and levels.
 * Pure functions only — used both on the client (instant feedback) and on the
 * server (authoritative XP / leaderboard).
 */

export type ActivityCategory = "portal" | "cartoon" | "game" | "club" | "creative";

export const CATEGORY_META: Record<
  ActivityCategory,
  { label: string; emoji: string; bar: string; chip: string; section: string }
> = {
  portal: {
    label: "Знакомство",
    emoji: "👋",
    bar: "from-sky-400 to-blue-500",
    chip: "bg-sky-100 text-sky-800",
    section: "top",
  },
  cartoon: {
    label: "Мультсериал",
    emoji: "🎬",
    bar: "from-emerald-400 to-green-500",
    chip: "bg-emerald-100 text-emerald-800",
    section: "cartoons",
  },
  game: {
    label: "Игры",
    emoji: "🎮",
    bar: "from-indigo-400 to-blue-600",
    chip: "bg-indigo-100 text-indigo-800",
    section: "games",
  },
  club: {
    label: "Мини-игры клуба",
    emoji: "🧠",
    bar: "from-amber-400 to-orange-500",
    chip: "bg-amber-100 text-amber-800",
    section: "club",
  },
  creative: {
    label: "Творчество",
    emoji: "🎨",
    bar: "from-rose-400 to-pink-500",
    chip: "bg-rose-100 text-rose-800",
    section: "club",
  },
};

export const CATEGORY_ORDER: ActivityCategory[] = ["cartoon", "game", "club", "creative", "portal"];

export type ClubGameId =
  | "quiz"
  | "password"
  | "draw"
  | "fake"
  | "sort"
  | "memory"
  | "words"
  | "math"
  | "english"
  | "cable"
  | "odd";

export type Tone = "blue" | "green" | "amber" | "purple" | "coral";

export interface ClubGameMeta {
  id: ClubGameId;
  title: string;
  short: string;
  emoji: string;
  skill: string;
  tone: Tone;
  isNew?: boolean;
}

export const CLUB_GAMES: ClubGameMeta[] = [
  { id: "quiz", title: "Тест: Кибер-герой", short: "6 вопросов о безопасности в сети", emoji: "🏆", skill: "Безопасность", tone: "blue" },
  { id: "password", title: "Пароль-смешилка", short: "Крути барабаны и собери пароль", emoji: "🔑", skill: "Пароли", tone: "amber" },
  { id: "draw", title: "Рисовалка", short: "Нарисуй открытку и сохрани её", emoji: "🎨", skill: "Творчество", tone: "green" },
  { id: "fake", title: "Фейк или правда?", short: "Распознай хитрые сообщения", emoji: "🕵️", skill: "Безопасность", tone: "purple", isNew: true },
  { id: "sort", title: "Секрет или нет?", short: "Что можно рассказывать в сети", emoji: "🤐", skill: "Личные данные", tone: "coral", isNew: true },
  { id: "memory", title: "Мемори: техно-пары", short: "Найди пары слов и картинок", emoji: "🧠", skill: "Память", tone: "blue", isNew: true },
  { id: "words", title: "Анаграммы", short: "Собери слово из перепутанных букв", emoji: "🔤", skill: "Русский язык", tone: "green", isNew: true },
  { id: "math", title: "Математический роутер", short: "Решай примеры на скорость", emoji: "➗", skill: "Математика", tone: "amber", isNew: true },
  { id: "english", title: "English с енотом", short: "Выбери правильный перевод", emoji: "🇬🇧", skill: "Английский", tone: "purple", isNew: true },
  { id: "cable", title: "Мастер кабеля", short: "Запомни порядок цветных проводов", emoji: "🔌", skill: "Внимание", tone: "coral", isNew: true },
  { id: "odd", title: "Что лишнее?", short: "Найди предмет, который не подходит", emoji: "🧩", skill: "Логика", tone: "blue", isNew: true },
];

export interface ActivityDef {
  id: string;
  category: ActivityCategory;
  title: string;
  emoji: string;
  /** XP for the first successful completion. */
  xp: number;
  /** Extra XP for a perfect score (best >= maxScore). */
  perfectBonus?: number;
  /** Max score of the activity (default 1 = simple "done"). */
  maxScore?: number;
  /** Minimal score/maxScore ratio for a completion to count. */
  passRatio?: number;
  /** XP for every repeated completion... */
  replayXp?: number;
  /** ...up to this number of repeats. */
  maxReplays?: number;
  /** Where to send the kid to complete it. */
  target: string;
  clubGame?: ClubGameId;
  hint: string;
}

const MINI = { xp: 35, perfectBonus: 15, passRatio: 0.5, replayXp: 3, maxReplays: 10 } as const;

export const ACTIVITIES: ActivityDef[] = [
  // Знакомство
  { id: "greet-mascot", category: "portal", title: "Дать пять еноту", emoji: "🐾", xp: 5, target: "top", hint: "Нажми на енота Лугакома на главной" },
  { id: "vote-game", category: "portal", title: "Голос за будущую игру", emoji: "🗳️", xp: 5, target: "games", hint: "Поддержи любую будущую игру" },

  // Мультсериал
  { id: "watch-ep1", category: "cartoon", title: "Серия 1 «Пароль-невидимка»", emoji: "🎬", xp: 60, target: "cartoons", hint: "Включи первую серию мультсериала" },
  { id: "wait-ep-2", category: "cartoon", title: "Жду серию 2", emoji: "⏳", xp: 5, target: "cartoons", hint: "Нажми «Жду серию» у серии 2" },
  { id: "wait-ep-3", category: "cartoon", title: "Жду серию 3", emoji: "⏳", xp: 5, target: "cartoons", hint: "Нажми «Жду серию» у серии 3" },
  { id: "wait-ep-4", category: "cartoon", title: "Жду серию 4", emoji: "⏳", xp: 5, target: "cartoons", hint: "Нажми «Жду серию» у серии 4" },
  { id: "wait-ep-5", category: "cartoon", title: "Жду серию 5", emoji: "⏳", xp: 5, target: "cartoons", hint: "Нажми «Жду серию» у серии 5" },
  { id: "poll-ep6", category: "cartoon", title: "Голос за идею серии 6", emoji: "💡", xp: 10, target: "cartoons", hint: "Выбери идею для 6-й серии" },
  { id: "watch-clip", category: "cartoon", title: "Клип «Хитрый маленький енот»", emoji: "🎵", xp: 45, target: "cartoons", hint: "Включи музыкальный клип в разделе видео" },

  // Игры
  { id: "game-launch", category: "game", title: "Запустить «Спаси Интернет»", emoji: "🚀", xp: 30, target: "games", hint: "Нажми «Играть» в главной игре" },
  { id: "game-level-1", category: "game", title: "Пройти уровень 1", emoji: "🌲", xp: 20, target: "games", hint: "Дойди до конца 1-го уровня игры" },
  { id: "game-level-2", category: "game", title: "Пройти уровень 2", emoji: "☁️", xp: 20, target: "games", hint: "Дойди до конца 2-го уровня игры" },
  { id: "game-level-3", category: "game", title: "Пройти уровень 3", emoji: "⚡", xp: 20, target: "games", hint: "Дойди до конца 3-го уровня игры" },
  { id: "game-level-4", category: "game", title: "Пройти уровень 4", emoji: "🛡️", xp: 20, target: "games", hint: "Дойди до конца 4-го уровня игры" },
  { id: "game-level-5", category: "game", title: "Пройти уровень 5", emoji: "🔥", xp: 20, target: "games", hint: "Дойди до конца 5-го уровня игры" },
  { id: "game-finish", category: "game", title: "Победить Супервируса", emoji: "👑", xp: 80, target: "games", hint: "Пройди последний уровень и победи босса" },
  { id: "game-crimp", category: "game", title: "«Мастер обжима: почини сеть»", emoji: "🔌", xp: 35, target: "games", hint: "Запусти новую игру про цветные провода" },
  { id: "game-virus-puzzle", category: "game", title: "«Лугаком против вирусов»", emoji: "🧬", xp: 35, target: "games", hint: "Запусти пиксельную головоломку с вирусами" },
  { id: "game-shield", category: "game", title: "«Щит Лугакома: охота на фейки»", emoji: "🛡️", xp: 35, target: "games", hint: "Запусти игру, где нужно отражать спам и ловить письма друзей" },
  { id: "game-turbo-ping", category: "game", title: "«Турбо-Пинг: гонка по кабелю»", emoji: "🏎️", xp: 35, target: "games", hint: "Запусти гонку с енотом Лугакомом и друзьями по оптоволокну" },
  { id: "game-dressup", category: "game", title: "«Примерочная Енота»", emoji: "🎩", xp: 35, target: "games", hint: "Наряди енота Лугакома и сохрани фото в альбом" },

  // Клуб: мини-игры
  { id: "club-quiz", category: "club", title: "Тест «Кибер-герой»", emoji: "🏆", xp: 40, perfectBonus: 20, maxScore: 6, replayXp: 3, maxReplays: 10, target: "club", clubGame: "quiz", hint: "Ответь на 6 вопросов в клубе" },
  { id: "club-password", category: "club", title: "Пароль-смешилка", emoji: "🔑", xp: 25, target: "club", clubGame: "password", hint: "Собери пароль в клубе" },
  { id: "club-fake", category: "club", title: "Фейк или правда?", emoji: "🕵️", maxScore: 8, ...MINI, target: "club", clubGame: "fake", hint: "Определи 8 сообщений" },
  { id: "club-sort", category: "club", title: "Секрет или нет?", emoji: "🤐", maxScore: 10, ...MINI, target: "club", clubGame: "sort", hint: "Рассортируй 10 карточек" },
  { id: "club-memory", category: "club", title: "Мемори: техно-пары", emoji: "🧠", maxScore: 3, ...MINI, passRatio: 0.3, target: "club", clubGame: "memory", hint: "Найди все пары" },
  { id: "club-words", category: "club", title: "Анаграммы", emoji: "🔤", maxScore: 6, ...MINI, target: "club", clubGame: "words", hint: "Собери 6 слов" },
  { id: "club-math", category: "club", title: "Математический роутер", emoji: "➗", maxScore: 10, ...MINI, target: "club", clubGame: "math", hint: "Реши примеры за минуту" },
  { id: "club-english", category: "club", title: "English с енотом", emoji: "🇬🇧", maxScore: 8, ...MINI, target: "club", clubGame: "english", hint: "Переведи 8 слов" },
  { id: "club-cable", category: "club", title: "Мастер кабеля", emoji: "🔌", maxScore: 5, ...MINI, target: "club", clubGame: "cable", hint: "Повтори 5 цветовых схем" },
  { id: "club-odd", category: "club", title: "Что лишнее?", emoji: "🧩", maxScore: 8, ...MINI, target: "club", clubGame: "odd", hint: "Найди лишнее в 8 рядах" },

  // Творчество
  { id: "club-draw", category: "creative", title: "Открытка в Рисовалке", emoji: "🎨", xp: 30, target: "club", clubGame: "draw", hint: "Нарисуй или сохрани картинку" },
];

export const ACTIVITY_MAP: Record<string, ActivityDef> = Object.fromEntries(
  ACTIVITIES.map((a) => [a.id, a])
);

export const CLUB_ACTIVITY_IDS = ACTIVITIES.filter((a) => a.clubGame).map((a) => a.id);

export interface ActivityProgress {
  best: number;
  times: number;
}
export type ProgressState = Record<string, ActivityProgress>;

const MAX_TIMES = 60;

function clampInt(v: unknown, min: number, max: number): number {
  const n = typeof v === "number" && Number.isFinite(v) ? Math.floor(v) : 0;
  return Math.max(min, Math.min(max, n));
}

/** Validate untrusted input (localStorage / request body). */
export function sanitizeState(input: unknown): ProgressState {
  const out: ProgressState = {};
  if (!input || typeof input !== "object") return out;
  for (const [id, raw] of Object.entries(input as Record<string, unknown>)) {
    const def = ACTIVITY_MAP[id];
    if (!def || !raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const times = clampInt(r.times, 0, MAX_TIMES);
    if (times < 1) continue;
    const max = def.maxScore ?? 1;
    out[id] = { best: clampInt(r.best, 0, max), times };
  }
  return out;
}

export function mergeStates(a: ProgressState, b: ProgressState): ProgressState {
  const out: ProgressState = { ...a };
  for (const [id, p] of Object.entries(b)) {
    const prev = out[id];
    out[id] = prev
      ? { best: Math.max(prev.best, p.best), times: Math.max(prev.times, p.times) }
      : { ...p };
  }
  return out;
}

export function isDone(state: ProgressState, id: string): boolean {
  return (state[id]?.times ?? 0) > 0;
}

export function isPerfect(state: ProgressState, id: string): boolean {
  const def = ACTIVITY_MAP[id];
  const p = state[id];
  if (!def || !p || p.times < 1) return false;
  return p.best >= (def.maxScore ?? 1);
}

/**
 * Record a completion. Returns the next state and whether it counted
 * (a score under `passRatio` does not count).
 */
export function recordActivity(
  state: ProgressState,
  id: string,
  score?: number
): { state: ProgressState; counted: boolean } {
  const def = ACTIVITY_MAP[id];
  if (!def) return { state, counted: false };
  const max = def.maxScore ?? 1;
  const s = clampInt(score ?? max, 0, max);
  if (s / max < (def.passRatio ?? 0)) return { state, counted: false };
  const prev = state[id];
  const next: ActivityProgress = {
    best: Math.max(prev?.best ?? 0, s),
    times: Math.min(MAX_TIMES, (prev?.times ?? 0) + 1),
  };
  // Simple one-time activities don't need to be recounted.
  if (prev && !def.replayXp && prev.best >= next.best) return { state, counted: false };
  return { state: { ...state, [id]: next }, counted: true };
}

export function activityReward(def: ActivityDef, p?: ActivityProgress): number {
  if (!p || p.times < 1) return 0;
  let xp = def.xp;
  const max = def.maxScore ?? 1;
  if (def.perfectBonus && p.best >= max) xp += def.perfectBonus;
  if (def.replayXp) xp += Math.min(p.times - 1, def.maxReplays ?? 0) * def.replayXp;
  return xp;
}

/* ---------------- Stars (achievements) ---------------- */

export const STAR_BONUS_XP = 10;

export interface StarDef {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  color: string;
  sectionId: string;
  check: (s: ProgressState) => boolean;
}

const countDone = (s: ProgressState, ids: string[]) => ids.filter((id) => isDone(s, id)).length;
const GAME_LEVEL_IDS = ["game-level-1", "game-level-2", "game-level-3", "game-level-4", "game-level-5"];
const PERFECTABLE_IDS = ACTIVITIES.filter((a) => (a.maxScore ?? 1) > 1).map((a) => a.id);

export const STARS: StarDef[] = [
  { id: "greeted", title: "Дал пять еноту", desc: "Поздоровался с маскотом Лугакомом на главной", emoji: "🐾", color: "bg-blue-100 text-blue-700 border-blue-200", sectionId: "top", check: (s) => isDone(s, "greet-mascot") },
  { id: "watched", title: "Юный зритель", desc: "Включил 1-ю серию «Пароль-невидимка»", emoji: "🎬", color: "bg-emerald-100 text-emerald-700 border-emerald-200", sectionId: "cartoons", check: (s) => isDone(s, "watch-ep1") },
  { id: "played", title: "Спасатель Сети", desc: "Запустил игру «Лугаком — спаси Интернет»", emoji: "🎮", color: "bg-indigo-100 text-indigo-700 border-indigo-200", sectionId: "games", check: (s) => isDone(s, "game-launch") },
  { id: "quiz", title: "Знаток правил", desc: "Прошёл викторину «Кибер-герой»", emoji: "🏆", color: "bg-amber-100 text-amber-800 border-amber-200", sectionId: "club", check: (s) => isDone(s, "club-quiz") },
  { id: "password", title: "Мастер замков", desc: "Придумал суперпароль-смешилку", emoji: "🔐", color: "bg-purple-100 text-purple-700 border-purple-200", sectionId: "club", check: (s) => isDone(s, "club-password") },
  { id: "drew", title: "Художник Клуба", desc: "Нарисовал или сохранил открытку в Рисовалке", emoji: "🎨", color: "bg-rose-100 text-rose-700 border-rose-200", sectionId: "club", check: (s) => isDone(s, "club-draw") },
  { id: "fake-hunter", title: "Охотник на фейки", desc: "Прошёл игру «Фейк или правда?»", emoji: "🕵️", color: "bg-purple-100 text-purple-700 border-purple-200", sectionId: "club", check: (s) => isDone(s, "club-fake") },
  { id: "secret-keeper", title: "Хранитель секретов", desc: "Прошёл игру «Секрет или нет?»", emoji: "🤐", color: "bg-rose-100 text-rose-700 border-rose-200", sectionId: "club", check: (s) => isDone(s, "club-sort") },
  { id: "memory-pro", title: "Память енота", desc: "Нашёл все пары в «Мемори»", emoji: "🧠", color: "bg-blue-100 text-blue-700 border-blue-200", sectionId: "club", check: (s) => isDone(s, "club-memory") },
  { id: "word-wizard", title: "Словесный волшебник", desc: "Собрал слова в «Анаграммах»", emoji: "🔤", color: "bg-emerald-100 text-emerald-700 border-emerald-200", sectionId: "club", check: (s) => isDone(s, "club-words") },
  { id: "math-router", title: "Счётный роутер", desc: "Справился с «Математическим роутером»", emoji: "➗", color: "bg-amber-100 text-amber-800 border-amber-200", sectionId: "club", check: (s) => isDone(s, "club-math") },
  { id: "polyglot", title: "Юный полиглот", desc: "Прошёл «English с енотом»", emoji: "🇬🇧", color: "bg-purple-100 text-purple-700 border-purple-200", sectionId: "club", check: (s) => isDone(s, "club-english") },
  { id: "cable-master", title: "Мастер кабеля", desc: "Повторил схемы в «Мастере кабеля»", emoji: "🔌", color: "bg-rose-100 text-rose-700 border-rose-200", sectionId: "club", check: (s) => isDone(s, "club-cable") },
  { id: "logic-star", title: "Звезда логики", desc: "Нашёл лишнее в игре «Что лишнее?»", emoji: "🧩", color: "bg-blue-100 text-blue-700 border-blue-200", sectionId: "club", check: (s) => isDone(s, "club-odd") },
  { id: "level-hero", title: "Покоритель уровней", desc: "Прошёл 3 уровня игры «Спаси Интернет»", emoji: "🏁", color: "bg-indigo-100 text-indigo-700 border-indigo-200", sectionId: "games", check: (s) => countDone(s, GAME_LEVEL_IDS) >= 3 },
  { id: "internet-savior", title: "Спаситель Интернета", desc: "Победил Супервируса в главной игре", emoji: "👑", color: "bg-amber-100 text-amber-800 border-amber-200", sectionId: "games", check: (s) => isDone(s, "game-finish") },
  { id: "club-5", title: "Завсегдатай Клуба", desc: "Прошёл 5 разных игр в Клубе", emoji: "⭐", color: "bg-emerald-100 text-emerald-700 border-emerald-200", sectionId: "club", check: (s) => countDone(s, CLUB_ACTIVITY_IDS) >= 5 },
  { id: "club-all", title: "Чемпион Клуба", desc: "Прошёл все игры Клуба енота", emoji: "🥇", color: "bg-amber-100 text-amber-800 border-amber-200", sectionId: "club", check: (s) => countDone(s, CLUB_ACTIVITY_IDS) >= CLUB_ACTIVITY_IDS.length },
  { id: "perfect-3", title: "Без единой ошибки", desc: "Набрал максимум баллов в 3 играх", emoji: "💯", color: "bg-rose-100 text-rose-700 border-rose-200", sectionId: "club", check: (s) => PERFECTABLE_IDS.filter((id) => isPerfect(s, id)).length >= 3 },
  { id: "tv-fan", title: "Фанат мультсериала", desc: "Посмотрел 1-ю серию и ждёшь все остальные", emoji: "📺", color: "bg-emerald-100 text-emerald-700 border-emerald-200", sectionId: "cartoons", check: (s) => isDone(s, "watch-ep1") && countDone(s, ["wait-ep-2", "wait-ep-3", "wait-ep-4", "wait-ep-5"]) === 4 },
  { id: "voter", title: "Голос юного зрителя", desc: "Проголосовал за серию и за игру", emoji: "🗳️", color: "bg-purple-100 text-purple-700 border-purple-200", sectionId: "cartoons", check: (s) => isDone(s, "poll-ep6") && isDone(s, "vote-game") },
  { id: "clip-fan", title: "Подпевай, Лугаком!", desc: "Включил музыкальный клип «Хитрый маленький енот»", emoji: "🎵", color: "bg-amber-100 text-amber-700 border-amber-200", sectionId: "cartoons", check: (s) => isDone(s, "watch-clip") },
  { id: "new-games", title: "Открыватель новых игр", desc: "Запустил все новые игры портала", emoji: "🎁", color: "bg-rose-100 text-rose-700 border-rose-200", sectionId: "games", check: (s) => isDone(s, "game-crimp") && isDone(s, "game-virus-puzzle") && isDone(s, "game-shield") && isDone(s, "game-turbo-ping") && isDone(s, "game-dressup") },
];

export const STAR_MAP: Record<string, StarDef> = Object.fromEntries(STARS.map((s) => [s.id, s]));

export function unlockedStars(state: ProgressState): string[] {
  return STARS.filter((s) => s.check(state)).map((s) => s.id);
}

/* ---------------- Levels ---------------- */

export interface LevelDef {
  level: number;
  xp: number;
  title: string;
  emoji: string;
}

export const LEVELS: LevelDef[] = [
  { level: 1, xp: 0, title: "Новичок-енотик", emoji: "🐣" },
  { level: 2, xp: 30, title: "Юный зритель", emoji: "👀" },
  { level: 3, xp: 90, title: "Помощник Лугакома", emoji: "🐾" },
  { level: 4, xp: 170, title: "Кабельный мастер", emoji: "🔌" },
  { level: 5, xp: 270, title: "Страж паролей", emoji: "🔐" },
  { level: 6, xp: 390, title: "Хранитель Wi-Fi", emoji: "📶" },
  { level: 7, xp: 530, title: "Кибер-детектив", emoji: "🕵️" },
  { level: 8, xp: 690, title: "Инженер Сети", emoji: "🛠️" },
  { level: 9, xp: 860, title: "Герой Интернета", emoji: "🦸" },
  { level: 10, xp: 1000, title: "Легенда Лугакома", emoji: "👑" },
];

export interface LevelInfo {
  level: number;
  title: string;
  emoji: string;
  xpIntoLevel: number;
  xpNeeded: number;
  pct: number;
  isMax: boolean;
  nextTitle: string | null;
  nextAt: number | null;
}

export function levelInfo(xp: number): LevelInfo {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].xp) idx = i;
  const cur = LEVELS[idx];
  const next = LEVELS[idx + 1];
  const into = xp - cur.xp;
  const needed = next ? next.xp - cur.xp : 0;
  return {
    level: cur.level,
    title: cur.title,
    emoji: cur.emoji,
    xpIntoLevel: into,
    xpNeeded: needed,
    pct: next ? Math.min(100, Math.round((into / needed) * 100)) : 100,
    isMax: !next,
    nextTitle: next ? next.title : null,
    nextAt: next ? next.xp : null,
  };
}

/* ---------------- Summary ---------------- */

export interface CategorySummary {
  earned: number;
  total: number;
  done: number;
  count: number;
}

export interface Summary {
  xp: number;
  activityXp: number;
  starXp: number;
  stars: string[];
  level: number;
  byCategory: Record<ActivityCategory, CategorySummary>;
}

export function computeSummary(state: ProgressState): Summary {
  const byCategory = Object.fromEntries(
    CATEGORY_ORDER.map((c) => [c, { earned: 0, total: 0, done: 0, count: 0 }])
  ) as Record<ActivityCategory, CategorySummary>;

  let activityXp = 0;
  for (const def of ACTIVITIES) {
    const cat = byCategory[def.category];
    const reward = activityReward(def, state[def.id]);
    const firstTime = def.xp + (def.perfectBonus ?? 0);
    cat.total += firstTime;
    cat.count += 1;
    if (isDone(state, def.id)) cat.done += 1;
    // Category bars show the "first-time" part (without replays).
    cat.earned += Math.min(reward, firstTime);
    activityXp += reward;
  }
  const stars = unlockedStars(state);
  const starXp = stars.length * STAR_BONUS_XP;
  const xp = activityXp + starXp;
  return { xp, activityXp, starXp, stars, level: levelInfo(xp).level, byCategory };
}
