/**
 * Kid-safe nicknames: they are never typed freely, only assembled from
 * fixed word lists (adjective + noun + number), like in the password lab.
 */

export const NICK_ADJECTIVES = [
  "Прыгучий",
  "Звёздный",
  "Быстрый",
  "Пушистый",
  "Весёлый",
  "Зелёный",
  "Солнечный",
  "Смелый",
  "Небесный",
  "Радужный",
  "Умный",
  "Космичный",
  "Ловкий",
  "Добрый",
  "Шустрый",
  "Сказочный",
];

export const NICK_NOUNS = [
  "Енот",
  "Роутер",
  "Кабель",
  "Пингвин",
  "Дракон",
  "Кекс",
  "Спутник",
  "Компас",
  "Маяк",
  "Дельфин",
  "Ёжик",
  "Робот",
  "Комета",
  "Лисёнок",
  "Тигрёнок",
  "Светлячок",
];

export const AVATARS = ["🦝", "🐧", "🐉", "🦊", "🐯", "🐬", "🤖", "🚀", "🌈", "⭐", "🦄", "🐼", "🦁", "🐸", "🛰️", "🎮"];

export interface ProfileInput {
  adj: number;
  noun: number;
  num: number;
  avatar: number;
  visible: boolean;
}

function int(v: unknown, min: number, max: number): number | null {
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  const n = Math.floor(v);
  return n >= min && n <= max ? n : null;
}

export function sanitizeProfile(raw: unknown): ProfileInput | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const adj = int(r.adj, 0, NICK_ADJECTIVES.length - 1);
  const noun = int(r.noun, 0, NICK_NOUNS.length - 1);
  const num = int(r.num, 1, 99);
  const avatar = int(r.avatar, 0, AVATARS.length - 1);
  if (adj === null || noun === null || num === null || avatar === null) return null;
  return { adj, noun, num, avatar, visible: r.visible !== false };
}

export function buildNickname(adj: number, noun: number, num: number): string {
  return `${NICK_ADJECTIVES[adj]}${NICK_NOUNS[noun]}${num}`;
}

export function randomProfile(): ProfileInput {
  const rnd = (n: number) => Math.floor(Math.random() * n);
  return {
    adj: rnd(NICK_ADJECTIVES.length),
    noun: rnd(NICK_NOUNS.length),
    num: 1 + rnd(99),
    avatar: rnd(AVATARS.length),
    visible: true,
  };
}
