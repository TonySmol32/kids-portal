import CRIMP_HTML from "@/assets/game-crimp.html?raw";
import VIRUS_PUZZLE_HTML from "@/assets/game-virus-puzzle.html?raw";
import SHIELD_HTML from "@/assets/game-shield.html?raw";
import TURBO_PING_HTML from "@/assets/game-turbo-ping.html?raw";
import DRESSUP_HTML from "@/assets/game-dressup.html?raw";
import { IMG } from "./images";
import type { GameCategory } from "./portalData";

/**
 * Новые игры портала. Каждая собрана в отдельный статический index.html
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
    tagline: "Протяни интернет-провода в каждый домик",
    description:
      "Возьми в лапы кримпер Лугакома! Раскладывай цветные интернет-провода по схеме, крути узлы и подключай сказочные домики к главной башне-роутеру — пока в окошке каждого домика не появится значок Wi-Fi. Мы проводим в дома не свет, а интернет! Играет весёлая музыка.",
    category: "Головоломка",
    age: "6+",
    difficulty: 2,
    facts: "36 уровней • музыка",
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
  {
    id: "lugacom-shield",
    title: "Щит Лугакома: охота на фейки",
    subtitle: "Аркада • 6+ • 30 уровней • весёлая музыка",
    tagline: "Отражай спам и лови письма друзей",
    description:
      "Динамичная игра на скорость реакции и зоркость! Поворачивай щит Лугакома: отбивай спам, фейки и вирусы, но не трогай настоящие письма друзей — их нужно поймать. Лови бонусы замедления, проходи 30 уровней по карте мира и побеждай боссов.",
    category: "Аркада",
    age: "6+",
    difficulty: 2,
    facts: "30 уровней • 6 миров • 6 боссов",
    poster: IMG.gameShield,
    accent: "coral",
    controls: [
      { keys: "Мышь / палец", action: "Повернуть щит к курсору" },
      { keys: "← → / A D", action: "Повернуть щит клавишами" },
      { keys: "Щит", action: "Отбивает спам, фейки и вирусы" },
      { keys: "Письма друзей", action: "Ловить телом, а не щитом" },
      { keys: "Бонусы", action: "Замедление, заморозка, сердце, широкий щит" },
      { keys: "P / Esc", action: "Пауза" },
      { keys: "M", action: "Звук и музыка" },
    ],
    hint: "Письма с сердечком лови, а спам и фейки с крючком отбивай щитом. Уровни открываются по мере прохождения!",
    activityId: "game-shield",
    html: SHIELD_HTML,
  },
  {
    id: "turbo-ping",
    title: "Турбо-Пинг: гонка по кабелю",
    subtitle: "Гонки • 6+ • 3 трассы • ретровейв-музыка",
    tagline: "Мчись быстрее света по оптоволокну",
    description:
      "3D-гонка в духе Mario Kart в мире Интернета! Выбери героя — енота Лугакома, бельчонка Байта, лисичку Пикси или ёжика Роутера — и мчись по трём трассам: «Солнечное утро», «Облачный сервер» и «Неоновый закат». Лови коробки с бонусами, дрифти в поворотах, прыгай на ускорители и обгоняй соперников под яркий ретровейв!",
    category: "Гонки",
    age: "6+",
    difficulty: 3,
    facts: "3 трассы • 4 героя • бонусы",
    poster: IMG.gameFiber,
    accent: "amber",
    controls: [
      { keys: "← → / A D", action: "Руль" },
      { keys: "Shift / Z", action: "Занос: удерживай в повороте, отпусти — мини-турбо" },
      { keys: "Пробел / E", action: "Использовать бонус" },
      { keys: "↓ / S", action: "Тормоз (газ — автоматически)" },
      { keys: "Коробка «?»", action: "Турбо, антивирус-щит, пинг-сигнал или лаг-клякса" },
      { keys: "Стрелки на дороге", action: "Ускоритель" },
      { keys: "P / Esc", action: "Пауза" },
      { keys: "M", action: "Звук и музыка" },
      { keys: "Телефон", action: "Кнопки ◀ ▶, 🌀 занос и 🎁 бонус на экране" },
    ],
    hint: "Объезжай сонные «лаги» и ошибки 404, собирай коробки «?» и жми на ускорители. В поворотах держи Shift — мини-турбо!",
    activityId: "game-turbo-ping",
    html: TURBO_PING_HTML,
  },
  {
    id: "dressup-atelier",
    title: "Примерочная Енота: одень Лугакома",
    subtitle: "Творчество • 5+ • 44 вещи • 6 фонов",
    tagline: "Гардероб, зеркало и фото на память",
    description:
      "Открой гардероб енота Лугакома! Примеряй худи, куртки и смокинги, джинсы и шорты, кеды и ролики, кепки, короны, наушники, очки-сердечки и плащ героя. Выбери фон — комнату, пляж, горы, город, космос или зиму — собери случайный образ, поверни маскота и сохрани готовое фото в альбом.",
    category: "Творчество",
    age: "5+",
    difficulty: 1,
    facts: "44 вещи • 6 фонов • фото",
    poster: IMG.gameDressup,
    accent: "coral",
    controls: [
      { keys: "Клик / тап", action: "Надеть вещь или выбрать фон" },
      { keys: "Вкладки", action: "Верх, низ, обувь, аксессуары, очки, фоны" },
      { keys: "◀ ▶", action: "Повернуть маскота влево и вправо" },
      { keys: "СЛУЧАЙНЫЙ ОБРАЗ", action: "Собрать случайный наряд" },
      { keys: "СОХРАНИТЬ ОБРАЗ", action: "Фото 1080×1350 уходит в альбом" },
      { keys: "СБРОСИТЬ", action: "Вернуть стартовый образ" },
      { keys: "Звук и альбом", action: "Кнопки слева на сцене" },
    ],
    hint: "Вещи можно примерять в любом порядке — образ меняется сколько угодно раз. Собери случайный образ, а потом жми «СОХРАНИТЬ ОБРАЗ»: картинка останется в альбоме на память!",
    activityId: "game-dressup",
    html: DRESSUP_HTML,
  },
];

export const PLAYABLE_GAME_MAP: Record<string, EmbeddedGame> = Object.fromEntries(
  PLAYABLE_GAMES.map((g) => [g.id, g])
);
