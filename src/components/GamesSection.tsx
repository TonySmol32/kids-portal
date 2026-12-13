"use client";

import { useEffect, useState } from "react";
import {
  Gamepad2,
  HelpCircle,
  Lock,
  Play,
  Radar,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import {
  MAIN_GAME,
  UPCOMING_GAMES,
  type GameCategory,
  type UpcomingGame,
} from "../data/portalData";
import { PLAYABLE_GAMES, type EmbeddedGame } from "../data/playableGames";
import { GameModal } from "./GameModal";
import { playPop, playSuccess } from "../utils/sounds";

interface GamesSectionProps {
  onOpenGame: () => void;
  onActivity: (id: string) => void;
  onJumpToClubTab: (tab: "quiz" | "draw") => void;
}

const CATEGORIES: GameCategory[] = [
  "Все",
  "Аркада",
  "Головоломка",
  "Гонки",
  "Творчество",
  "Викторина",
];

const ACCENT_PILL: Record<UpcomingGame["accent"], string> = {
  blue: "bg-blue-100 text-blue-800",
  green: "bg-emerald-100 text-emerald-800",
  amber: "bg-amber-100 text-amber-800",
  purple: "bg-purple-100 text-purple-800",
  coral: "bg-rose-100 text-rose-800",
};

const STORAGE_GAME_VOTES = "lugacom_kids_game_votes";

export function GamesSection({ onOpenGame, onJumpToClubTab, onActivity }: GamesSectionProps) {
  const [category, setCategory] = useState<GameCategory>("Все");
  const [selectedGame, setSelectedGame] = useState<UpcomingGame | null>(null);
  /** Одна из двух новых игр — открыта в отдельном окне с iframe. */
  const [activeGame, setActiveGame] = useState<EmbeddedGame | null>(null);

  const [votedIds, setVotedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GAME_VOTES);
      if (raw) setVotedIds(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const toggleVote = (id: string) => {
    const exists = votedIds.includes(id);
    const next = exists ? votedIds.filter((item) => item !== id) : [...votedIds, id];
    if (!exists) {
      playSuccess();
      onActivity("vote-game");
    } else {
      playPop();
    }
    setVotedIds(next);
    try {
      localStorage.setItem(STORAGE_GAME_VOTES, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const showMainGame = category === "Все" || category === "Аркада";
  const visibleGames =
    category === "Все"
      ? UPCOMING_GAMES
      : UPCOMING_GAMES.filter((g) => g.category === category);
  const visibleNewGames =
    category === "Все"
      ? PLAYABLE_GAMES
      : PLAYABLE_GAMES.filter((g) => g.category === category);

  const openPlayable = (game: EmbeddedGame) => {
    playPop();
    setActiveGame(game);
    onActivity(game.activityId);
  };

  /** Всего игр, которые запускаются прямо сейчас: главная + новые. */
  const playableCount = PLAYABLE_GAMES.length + 1;

  return (
    <section
      id="games"
      className="bg-mint-dots relative scroll-mt-16 border-y-2 border-[#D4F2E1] py-14 sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-display inline-flex items-center gap-1.5 rounded-full bg-[#D7F7E5] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#00863B]">
              🕹️ Игротека
            </span>
            <h2 className="font-display mt-3 text-3xl font-black tracking-tight text-[#0E1B3D] sm:text-4xl">
              Игры с енотом Лугакомом
            </h2>
            <p className="mt-2 max-w-2xl text-base font-bold text-[#3D5750] sm:text-lg">
              Выбирай игру и запускай прямо в браузере — четыре новые игры уже ждут тебя. Ничего скачивать не нужно!
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-emerald-200 bg-white px-4 py-1.5 text-sm font-extrabold text-emerald-800">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#00C853]" />
            {playableCount} {playableCount % 10 === 1 && playableCount !== 11 ? "игра доступна" : playableCount % 10 >= 2 && playableCount % 10 <= 4 && (playableCount < 12 || playableCount > 14) ? "игры доступны" : "игр доступно"}
          </span>
        </div>

        {/* Category filter */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Жанры игр">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playPop();
                  setCategory(cat);
                }}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-display text-xs font-extrabold transition-all sm:text-sm ${
                  active
                    ? "bg-[#0E1B3D] text-white shadow-sm"
                    : "bg-white text-[#2F4568] ring-2 ring-[#CCEAD9] hover:ring-[#00B853]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Uniform games grid */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* MAIN playable game card (same size as others) */}
          {showMainGame && (
            <article className="group flex flex-col overflow-hidden rounded-3xl border-2 border-[#7FDFA8] bg-white ring-2 ring-[#DDF8E8] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(0,150,70,0.3)]">
              <button
                type="button"
                onClick={() => {
                  playPop();
                  onOpenGame();
                }}
                className="relative aspect-video w-full cursor-pointer overflow-hidden text-left focus:outline-none"
              >
                <img
                  src={MAIN_GAME.poster}
                  alt={MAIN_GAME.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A1535]/72 via-[#0A1535]/10 to-transparent" />

                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <span className="font-display rounded-full bg-[#0E1B3D]/88 px-2.5 py-1 text-xs font-black text-white backdrop-blur-sm">
                    Игра 1
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#00C853] px-2.5 py-1 text-[11px] font-black text-[#063A1D]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#063A1D]" />
                    ИГРАТЬ
                  </span>
                </div>

                {/* Play overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-[#00A84B] shadow-[0_6px_0_#007233,0_14px_30px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#10BC5A]">
                    <Play className="ml-1 h-7 w-7 fill-white text-white" />
                  </span>
                </div>

                <span className="font-display absolute bottom-2.5 right-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-black text-[#0E1B3D]">
                  {MAIN_GAME.age}
                </span>
              </button>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                    Аркада • Платформер
                  </span>
                  <span className="text-xs font-extrabold text-emerald-700">
                    4 уровня
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    onOpenGame();
                  }}
                  className="font-display mt-2.5 cursor-pointer text-left text-lg font-extrabold text-[#0E1B3D] transition-colors group-hover:text-[#008F42]"
                >
                  {MAIN_GAME.title}
                </button>

                <p className="mt-1.5 flex-1 text-sm font-semibold leading-relaxed text-[#3F5E52]">
                  {MAIN_GAME.description}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      onOpenGame();
                    }}
                    className="toy-btn toy-green font-display inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-white"
                  >
                    <Gamepad2 className="h-4 w-4" />
                    Играть
                  </button>
                  <span className="text-xs font-extrabold text-[#4E7A66]">
                    Клава / телефон / геймпад
                  </span>
                </div>
              </div>
            </article>
          )}

          {/* Two new playable games (bundled right inside the portal) */}
          {visibleNewGames.map((game) => (
            <article
              key={game.id}
              className="group relative flex flex-col overflow-hidden rounded-3xl border-2 border-[#FFC9DC] bg-white ring-2 ring-[#FFEAF3] transition-all duration-200 hover:-translate-y-1 hover:border-[#FF5D8F] hover:shadow-[0_18px_36px_-18px_rgba(255,93,143,0.3)]"
            >
              {/* Sticker ribbon: this one just landed */}
              <span className="pointer-events-none absolute -right-8 top-4 z-20 rotate-45 bg-[#FF5D8F] px-9 py-1 font-display text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-[0_4px_10px_rgba(255,93,143,0.45)]">
                Новая
              </span>

              <button
                type="button"
                onClick={() => openPlayable(game)}
                className="relative aspect-video w-full cursor-pointer overflow-hidden text-left focus:outline-none"
              >
                <img
                  src={game.poster}
                  alt={game.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A1535]/72 via-[#0A1535]/10 to-transparent" />

                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <span className="font-display rounded-full bg-[#0E1B3D]/88 px-2.5 py-1 text-xs font-black text-white backdrop-blur-sm">
                    Игра {PLAYABLE_GAMES.indexOf(game) + 2}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#00C853] px-2.5 py-1 text-[11px] font-black text-[#063A1D]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#063A1D]" />
                    ИГРАТЬ
                  </span>
                </div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-[#00A84B] shadow-[0_6px_0_#007233,0_14px_30px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#10BC5A]">
                    <Play className="ml-1 h-7 w-7 fill-white text-white" />
                  </span>
                </div>

                <span className="font-display absolute bottom-2.5 right-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-black text-[#0E1B3D]">
                  {game.age}
                </span>
              </button>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${ACCENT_PILL[game.accent]}`}
                  >
                    {game.category}
                  </span>
                  <span
                    className="inline-flex items-center gap-0.5"
                    title={`Сложность: ${game.difficulty} из 3`}
                  >
                    {[1, 2, 3].map((lvl) => (
                      <Star
                        key={lvl}
                        className={`h-3.5 w-3.5 ${
                          lvl <= game.difficulty
                            ? "fill-[#FFB800] text-[#E09B00]"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openPlayable(game)}
                  className="font-display mt-2.5 cursor-pointer text-left text-lg font-extrabold text-[#0E1B3D] transition-colors group-hover:text-[#009643]"
                >
                  {game.title}
                </button>

                <p className="mt-1.5 flex-1 text-sm font-semibold leading-relaxed text-[#3F5E52]">
                  {game.description}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openPlayable(game)}
                    className="toy-btn toy-green font-display inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-white"
                  >
                    <Gamepad2 className="h-4 w-4" />
                    Играть
                  </button>
                  <span className="text-right text-xs font-extrabold text-[#4E7A66]">
                    {game.facts}
                  </span>
                </div>
              </div>
            </article>
          ))}

          {/* Upcoming game cards */}
          {visibleGames.map((game) => {
            const voted = votedIds.includes(game.id);
            return (
              <article
                key={game.id}
                className="group flex flex-col overflow-hidden rounded-3xl border-2 border-[#CCEAD9] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#00B853] hover:shadow-[0_18px_36px_-18px_rgba(0,150,70,0.28)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setSelectedGame(game);
                  }}
                  className="relative aspect-video w-full cursor-pointer overflow-hidden text-left focus:outline-none"
                >
                  {game.poster ? (
                    <img
                      src={game.poster}
                      alt={game.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#5B32D6] via-[#3A57E8] to-[#00B853] transition-transform duration-300 group-hover:scale-105">
                      <div className="absolute h-56 w-56 rounded-full border-2 border-dashed border-white/25" />
                      <div className="absolute h-36 w-36 rounded-full border-2 border-white/30" />
                      <div className="absolute left-8 top-10 -rotate-12 rounded-2xl bg-amber-300 px-3 py-1 font-display text-sm font-black text-[#2C1A00] shadow">
                        А? Б? В!
                      </div>
                      <div className="absolute bottom-8 right-8 rotate-6 rounded-2xl bg-white/95 px-3 py-1 font-display text-sm font-black text-[#0F5BD8] shadow">
                        +100 ⭐
                      </div>
                      <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-white/80 bg-[#0E1B3D]/55 text-white shadow-xl backdrop-blur-sm">
                        <Radar className="h-10 w-10 text-[#68F7A6]" />
                      </div>
                    </div>
                  )}

                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0E1B3D]/85 px-2.5 py-1 text-[11px] font-extrabold text-white backdrop-blur-sm">
                      {game.playableClubTab === "quiz" ? (
                        <Sparkles className="h-3 w-3 text-amber-300" />
                      ) : (
                        <Lock className="h-3 w-3 text-emerald-300" />
                      )}
                      {game.statusLabel}
                    </span>
                  </div>

                  <span className="font-display absolute bottom-2.5 right-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-black text-[#0E1B3D]">
                    {game.age}
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${ACCENT_PILL[game.accent]}`}
                    >
                      {game.category}
                    </span>
                    <span className="inline-flex items-center gap-0.5" title={`Сложность: ${game.difficulty} из 3`}>
                      {[1, 2, 3].map((lvl) => (
                        <Star
                          key={lvl}
                          className={`h-3.5 w-3.5 ${
                            lvl <= game.difficulty
                              ? "fill-[#FFB800] text-[#E09B00]"
                              : "text-slate-200"
                          }`}
                        />
                      ))}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      setSelectedGame(game);
                    }}
                    className="font-display mt-2.5 cursor-pointer text-left text-lg font-extrabold text-[#0E1B3D] transition-colors group-hover:text-[#009643]"
                  >
                    {game.title}
                  </button>

                  <p className="mt-1.5 flex-1 text-sm font-semibold leading-relaxed text-[#485D85]">
                    {game.tagline}. {game.mechanic}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleVote(game.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-colors ${
                        voted
                          ? "bg-amber-100 text-amber-900 ring-2 ring-amber-400"
                          : "bg-[#F5F9FF] text-[#1D3566] ring-2 ring-[#DCEAFF] hover:bg-blue-50"
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          voted ? "fill-[#FFB800] text-[#D98E00]" : "text-[#6D82B0]"
                        }`}
                      />
                      {voted ? "Жду игру!" : "Хочу игру"}
                      <span className="tabular-nums opacity-75">
                        {game.baseVotes + (voted ? 1 : 0)}
                      </span>
                    </button>

                    {game.playableClubTab ? (
                      <button
                        type="button"
                        onClick={() => {
                          playPop();
                          onJumpToClubTab(game.playableClubTab!);
                        }}
                        className="cursor-pointer rounded-full bg-[#E8F8EE] px-3 py-1.5 text-xs font-black text-[#00863B] hover:bg-[#D1F3DF]"
                      >
                        {game.playableClubTab === "quiz" ? "Попробовать →" : "Рисовалка →"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          playPop();
                          setSelectedGame(game);
                        }}
                        className="cursor-pointer text-xs font-extrabold text-[#4B5F8B] hover:text-[#008E40]"
                      >
                        Подробнее →
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Upcoming game detail modal */}
      {selectedGame && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-modal-title"
          onClick={() => setSelectedGame(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09122B]/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-bubble-pop relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border-4 border-white bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedGame(null)}
              aria-label="Закрыть"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#0E1B3D]/80 text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-video w-full overflow-hidden">
              {selectedGame.poster ? (
                <img
                  src={selectedGame.poster}
                  alt={selectedGame.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#5B32D6] via-[#3A57E8] to-[#00B853]">
                  <HelpCircle className="h-20 w-20 text-white/90" />
                </div>
              )}
              <span className="font-display absolute bottom-3 left-4 rounded-full bg-[#0E1B3D]/88 px-3 py-1 text-xs font-black text-white">
                {selectedGame.category} • {selectedGame.age}
              </span>
            </div>

            <div className="p-6">
              <h3 id="game-modal-title" className="font-display text-2xl font-black text-[#0E1B3D]">
                {selectedGame.title}
              </h3>
              <p className="mt-2.5 text-[15px] font-semibold leading-relaxed text-[#3D507A]">
                {selectedGame.description}
              </p>

              <div className="mt-4 rounded-2xl bg-[#F2FBF6] p-4">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#1C5536]">
                  <span>Готовность: {selectedGame.statusLabel}</span>
                  <span>{selectedGame.progress}%</span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#CDEFD9]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#00B853] to-[#0F5BD8]"
                    style={{ width: `${selectedGame.progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
                {selectedGame.playableClubTab && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedGame.playableClubTab!;
                      setSelectedGame(null);
                      onJumpToClubTab(target);
                    }}
                    className="toy-btn toy-green cursor-pointer rounded-full px-5 py-2.5 font-display text-sm font-extrabold text-white"
                  >
                    Открыть мини-версию
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleVote(selectedGame.id)}
                  className={`toy-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 font-display text-sm font-extrabold ${
                    votedIds.includes(selectedGame.id)
                      ? "toy-amber text-[#2D1C00]"
                      : "toy-blue text-white"
                  }`}
                >
                  <Star
                    className={`h-4 w-4 ${votedIds.includes(selectedGame.id) ? "fill-[#2D1C00]" : ""}`}
                  />
                  {votedIds.includes(selectedGame.id) ? "Голос учтён!" : "Хочу эту игру"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Окно новой игры: весь код игры лежит внутри сборки */}
      <GameModal
        open={activeGame !== null}
        game={activeGame ?? undefined}
        onClose={() => setActiveGame(null)}
        onLevelComplete={() => {
          // Опыт за новую игру начисляется при запуске (см. playableGames.ts).
        }}
      />
    </section>
  );
}
