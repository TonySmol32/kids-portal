/**
 * Локальная таблица лидеров.
 *
 * Сервера нет: рейтинг целиком считается в браузере из LocalStorage.
 * Демо-персонажи из мультика (BOTS) живут здесь же — они задают планку,
 * которую ребёнок догоняет. Ничего никуда не отправляется.
 */
import { computeSummary, levelInfo, type ProgressState } from "./catalog";
import { AVATARS, buildNickname, type ProfileInput } from "./nickname";

export const WEEK_MS = 7 * 24 * 3600 * 1000;

export interface LeaderboardEntry {
  rank: number;
  nickname: string;
  avatar: string;
  level: number;
  stars: number;
  xp: number;
  isBot: boolean;
}

export interface RankInfo {
  all: number | null;
  week: number | null;
  weekXp: number;
}

/** Демонстрационные персонажи: заполняют рейтинг с первого визита. */
export const BOTS: { nickname: string; avatar: string; xp: number; stars: number }[] = [
  { nickname: "Дуб-Роутер", avatar: "🌳", xp: 940, stars: 19 },
  { nickname: "Светлячок Люми", avatar: "🧚", xp: 760, stars: 16 },
  { nickname: "Щит-Защитник", avatar: "🛡️", xp: 610, stars: 13 },
  { nickname: "Пингвин Пикси", avatar: "🐧", xp: 480, stars: 11 },
  { nickname: "Дракончик Бит", avatar: "🐉", xp: 350, stars: 8 },
  { nickname: "Спутник Звёздочка", avatar: "🛰️", xp: 250, stars: 6 },
  { nickname: "Кекс-Байт", avatar: "🧁", xp: 160, stars: 4 },
  { nickname: "Вирус-Хулиган", avatar: "🦠", xp: 80, stars: 2 },
  { nickname: "Дельфин Вайфай", avatar: "🐬", xp: 40, stars: 1 },
];

const LS_WEEK = "lugacom_week_xp_v1";

export interface WeekBucket {
  start: number;
  xp: number;
}

/** Опыт за текущую неделю: сбрасывается сам, когда неделя заканчивается. */
export function readWeekBucket(now = Date.now()): WeekBucket {
  try {
    const raw = localStorage.getItem(LS_WEEK);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WeekBucket>;
      if (
        typeof parsed?.start === "number" &&
        typeof parsed?.xp === "number" &&
        now - parsed.start < WEEK_MS
      ) {
        return { start: parsed.start, xp: parsed.xp };
      }
    }
  } catch {
    // повреждённое значение — начинаем неделю заново
  }
  return { start: now, xp: 0 };
}

export function writeWeekBucket(bucket: WeekBucket) {
  try {
    localStorage.setItem(LS_WEEK, JSON.stringify(bucket));
  } catch {
    // приватный режим / квота — рейтинг просто не обновится
  }
}

export function clearWeekBucket() {
  try {
    localStorage.removeItem(LS_WEEK);
  } catch {
    // ignore
  }
}

/** Начислить опыт за текущую неделю (вызывается при получении XP). */
export function addWeekXp(delta: number) {
  if (!Number.isFinite(delta) || delta <= 0) return;
  const bucket = readWeekBucket();
  writeWeekBucket({ start: bucket.start, xp: bucket.xp + delta });
}

interface RosterPlayer {
  nickname: string;
  avatar: string;
  level: number;
  stars: number;
  xp: number;
  weekXp: number;
  isBot: boolean;
  visible: boolean;
}

/** Полный состав рейтинга: демо-персонажи + этот браузер. */
function buildRoster(progress: ProgressState, profile: ProfileInput) {
  const summary = computeSummary(progress);
  const week = readWeekBucket();

  const me: RosterPlayer = {
    nickname: buildNickname(profile.adj, profile.noun, profile.num),
    avatar: AVATARS[profile.avatar] ?? AVATARS[0],
    level: levelInfo(summary.xp).level,
    stars: summary.stars.length,
    xp: summary.xp,
    weekXp: week.xp,
    isBot: false,
    visible: profile.visible !== false,
  };

  const bots: RosterPlayer[] = BOTS.map((b) => ({
    nickname: b.nickname,
    avatar: b.avatar,
    level: levelInfo(b.xp).level,
    stars: b.stars,
    xp: b.xp,
    weekXp: Math.max(5, Math.round(b.xp * 0.35)),
    isBot: true,
    visible: true,
  }));

  return { me, roster: [...bots, me] };
}

export function getLocalLeaderboard(
  period: "all" | "week",
  progress: ProgressState,
  profile: ProfileInput,
  limit = 20
): { entries: LeaderboardEntry[]; total: number } {
  const { roster } = buildRoster(progress, profile);
  const visible = roster.filter((p) => p.visible);

  const ranked =
    period === "week"
      ? visible
          .filter((p) => p.weekXp > 0)
          .sort((a, b) => b.weekXp - a.weekXp || b.stars - a.stars)
      : visible
          .filter((p) => p.xp > 0)
          .sort((a, b) => b.xp - a.xp || b.stars - a.stars);

  const entries = ranked.slice(0, limit).map((p, i) => ({
    rank: i + 1,
    nickname: p.nickname,
    avatar: p.avatar,
    level: p.level,
    stars: p.stars,
    xp: period === "week" ? p.weekXp : p.xp,
    isBot: p.isBot,
  }));

  return { entries, total: visible.filter((p) => p.xp > 0).length };
}

/** Место этого браузера в рейтинге — считается здесь же, без запросов. */
export function computeLocalRank(progress: ProgressState, profile: ProfileInput): RankInfo {
  const { me, roster } = buildRoster(progress, profile);
  const others = roster.filter((p) => p.visible && p.nickname !== me.nickname);

  const all = me.visible && me.xp > 0 ? 1 + others.filter((p) => p.xp > me.xp).length : null;
  const week =
    me.visible && me.weekXp > 0 ? 1 + others.filter((p) => p.weekXp > me.weekXp).length : null;

  return { all, week, weekXp: me.weekXp };
}

/** Ник не должен совпадать с персонажем мультика. */
export function isNicknameTaken(nickname: string): boolean {
  return BOTS.some((b) => b.nickname === nickname);
}
