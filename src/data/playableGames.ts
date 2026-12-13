import CRIMP_HTML from "@/assets/game-crimp.html?raw";
import VIRUS_PUZZLE_HTML from "@/assets/game-virus-puzzle.html?raw";
import { IMG } from "./images";
import type { GameCategory } from "./portalData";

/**
 * Две новые игры портала. Каждая собрана в отдельный статический index.html
 * и лежит внутри сборки целиком — открывается через srcDoc в iframe,
 * без сервера, без папки public и без внешних запросов.
 */
export interface EmbeddedGame {
  id: string;
  title: string;
  /** Строка под заголовком в шапке игрового окна. */
  subtitle: string;
  tagline: string;
  description: string;
  category: Exclude<GameCategory, "Все">;
  age: string;
  difficulty: 1 | 2 | 3;
  /** Короткий факт для карточки (уровни, режимы). */
  facts: string;
  poster: string;
  accent: "blue" | "green" | "amber" | "purple" | "coral";
  controls: { keys: string; action: string }[];
  /** Совет в подвале окна игры. */
  hint: string;
  /** Достижение, которое засчитывается при запуске. */
  activityId: string;
  html: string;
}

export const PLAYABLE_GAMES: EmbeddedGame[] = [
  {
    id: "crimp-master",
    title: "Мастер обжима: почини сеть",
    subtitle: "Головоломка • 6+ • 36 уровней без таймера",
    tagline: "Соедини провода и зажги свет в домиках",
    description:
      "Возьми в лапы кримпер Лугакома! Раскладывай цветные интернет-провода по схеме, крути узлы и подключай сказочные домики к главной башне-роутеру — пока в каждом домике не зажжётся свет.",
    category: "Головоломка",
    age: "6+",
    difficulty: 2,
    facts: "36 уровней",
    poster: IMG.gameCable,
    accent: "blue",
    controls: [
      { keys: "Клик / тап", action: "Повернуть провод на 90°" },
      { keys: "Подсказка", action: "Подсветить верную схему" },
      { keys: "Заново", action: "Начать уровень сначала" },
      { keys: "Без таймера", action: "Ошибиться нельзя — пробуй" },
    ],
    hint: "Таймера нет, ошибиться нельзя — просто пробуй и крути провода!",
    activityId: "game-crimp",
    html: CRIMP_HTML,
  },
  {
    id: "virus-puzzle",
    title: "Лугаком против вирусов",
    subtitle: "Головоломка • 6+ • 30 уровней",
    tagline: "Пиксельная головоломка: собери 4 в ряд",
    description:
      "Вирусы заполонили компьютер! Енот Лугаком кидает антивирусные патчи — собери 4 и больше клеток одного цвета в ряд, и вирусы этого цвета исчезнут. Главное — не дать стопке дорасти до самого верха.",
    category: "Головоломка",
    age: "6+",
    difficulty: 3,
    facts: "30 уровней • 5 бонусов",
    poster: IMG.gameVirus,
    accent: "purple",
    controls: [
      { keys: "← → / A D", action: "Двигать патч" },
      { keys: "↓ / S", action: "Ускорить падение" },
      { keys: "↑ / X / Z", action: "Повернуть патч" },
      { keys: "Пробел", action: "Мгновенно сбросить" },
      { keys: "1 – 5", action: "Применить бонус" },
      { keys: "P / Esc", action: "Пауза" },
    ],
    hint: "Собери 4 клетки одного цвета в ряд — и вирусы лопнут. Новые уровни открываются по мере прохождения!",
    activityId: "game-virus-puzzle",
    html: VIRUS_PUZZLE_HTML,
  },
];

export const PLAYABLE_GAME_MAP: Record<string, EmbeddedGame> = Object.fromEntries(
  PLAYABLE_GAMES.map((g) => [g.id, g])
);
