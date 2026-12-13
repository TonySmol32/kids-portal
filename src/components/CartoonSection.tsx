"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  BellRing,
  Check,
  Clock,
  Heart,
  Lightbulb,
  Lock,
  Play,
  Sparkles,
  Vote,
  X,
} from "lucide-react";
import {
  CLIP_EMBED_URL,
  EPISODE_6_IDEAS,
  EPISODES,
  MUSIC_CLIP,
  type Episode,
} from "../data/portalData";
import { playPop, playSuccess } from "../utils/sounds";

interface CartoonSectionProps {
  onOpenVideo: () => void;
  onActivity: (id: string) => void;
  liked: boolean;
  likeCount: number;
  onToggleLike: () => void;
}

const BADGE_STYLES: Record<Episode["badgeColor"], string> = {
  green: "bg-emerald-100 text-emerald-800",
  blue: "bg-blue-100 text-blue-800",
  purple: "bg-purple-100 text-purple-800",
  amber: "bg-amber-100 text-amber-800",
  coral: "bg-rose-100 text-rose-800",
};

const STORAGE_WAITS = "lugacom_kids_ep_waits";
const STORAGE_POLL = "lugacom_kids_ep6_vote";

export function CartoonSection({
  onOpenVideo,
  onActivity,
  liked,
  likeCount,
  onToggleLike,
}: CartoonSectionProps) {
  const [selectedUpcoming, setSelectedUpcoming] = useState<Episode | null>(null);
  // Плеер клипа создаётся только по нажатию — страница не тормозит и музыка не играет сама.
  const [clipPlaying, setClipPlaying] = useState(false);
  const startClip = () => {
    setClipPlaying(true);
    onActivity("watch-clip");
  };

  const [waitingIds, setWaitingIds] = useState<string[]>([]);
  const [votedIdeaId, setVotedIdeaId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_WAITS);
      if (raw) setWaitingIds(JSON.parse(raw));
      setVotedIdeaId(localStorage.getItem(STORAGE_POLL));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedUpcoming(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleWait = (id: string) => {
    const exists = waitingIds.includes(id);
    const next = exists ? waitingIds.filter((item) => item !== id) : [...waitingIds, id];
    if (!exists) {
      playSuccess();
      onActivity(`wait-${id}`);
    } else {
      playPop();
    }
    setWaitingIds(next);
    try {
      localStorage.setItem(STORAGE_WAITS, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleVoteIdea = (id: string) => {
    playSuccess();
    onActivity("poll-ep6");
    setVotedIdeaId(id);
    try {
      localStorage.setItem(STORAGE_POLL, id);
    } catch {
      // ignore
    }
  };

  const totalPollVotes = EPISODE_6_IDEAS.reduce(
    (sum, item) => sum + item.baseVotes + (votedIdeaId === item.id ? 1 : 0),
    0
  );

  return (
    <section id="cartoons" className="relative scroll-mt-16 bg-white py-14 sm:py-18">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-display inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FF] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0F5BD8]">
              🎬 Видео: мультсериал и клипы
            </span>
            <h2 className="font-display mt-3 text-3xl font-black tracking-tight text-[#0E1B3D] sm:text-4xl">
              Приключения Лугакома
            </h2>
            <p className="mt-2 max-w-2xl text-base font-bold text-[#4B5F8B] sm:text-lg">
              Выбирай серию и смотри онлайн, а ниже включай новый музыкальный клип «Хитрый маленький енот».
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-extrabold text-emerald-800">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#00C853]" />
            1 серия и 1 клип в эфире
          </span>
        </div>

        {/* Uniform episode grid */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EPISODES.map((ep) => {
            const isWaiting = waitingIds.includes(ep.id);
            const isMain = ep.available;

            return (
              <article
                key={ep.id}
                className={`group flex flex-col overflow-hidden rounded-3xl border-2 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(15,91,216,0.28)] ${
                  isMain
                    ? "border-[#7FDFA8] ring-2 ring-[#DDF8E8]"
                    : "border-[#DCEAFF] hover:border-[#9CC3FF]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    if (isMain) onOpenVideo();
                    else setSelectedUpcoming(ep);
                  }}
                  className="relative aspect-video w-full cursor-pointer overflow-hidden text-left focus:outline-none"
                >
                  <img
                    src={ep.poster}
                    alt={`Серия ${ep.number}: ${ep.title}`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B3D]/72 via-[#0E1B3D]/10 to-transparent" />

                  {/* Top badges */}
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="font-display rounded-full bg-[#0E1B3D]/88 px-2.5 py-1 text-xs font-black text-white backdrop-blur-sm">
                      Серия {ep.number}
                    </span>
                    {isMain ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#00C853] px-2.5 py-1 text-[11px] font-black text-[#063A1D]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#063A1D]" />
                        СМОТРИ
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-extrabold text-[#0E1B3D]">
                        <Lock className="h-3 w-3 text-[#0F5BD8]" />
                        {ep.releaseLabel}
                      </span>
                    )}
                  </div>

                  {/* Play overlay for ep1 */}
                  {isMain && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-[#0F5BD8] shadow-[0_6px_0_#093A8E,0_14px_30px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#1C6FF5]">
                        <Play className="ml-1 h-7 w-7 fill-white text-white" />
                      </span>
                    </div>
                  )}

                  <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur-sm">
                    <Clock className="h-3 w-3" />
                    {ep.duration}
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${BADGE_STYLES[ep.badgeColor]}`}
                    >
                      {ep.theme}
                    </span>
                    {isMain ? (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                        <Heart className={`h-3.5 w-3.5 ${liked ? "fill-rose-500 text-rose-500" : "text-rose-400"}`} />
                        {likeCount}
                      </span>
                    ) : (
                      <span className="text-xs font-extrabold text-[#5B709C]">
                        Готово {ep.progress}%
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      if (isMain) onOpenVideo();
                      else setSelectedUpcoming(ep);
                    }}
                    className="font-display mt-2.5 cursor-pointer text-left text-lg font-extrabold text-[#0E1B3D] transition-colors group-hover:text-[#0F5BD8]"
                  >
                    {ep.title}
                  </button>

                  <p className="mt-1.5 flex-1 text-sm font-semibold leading-relaxed text-[#4A5E8A]">
                    {ep.shortDesc}
                  </p>

                  {/* Progress bar for upcoming */}
                  {!isMain && (
                    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#DCEAFF]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0F5BD8] to-[#00C853]"
                        style={{ width: `${ep.progress}%` }}
                      />
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between gap-2">
                    {isMain ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            playPop();
                            onOpenVideo();
                          }}
                          className="toy-btn toy-blue font-display inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-white"
                        >
                          <Play className="h-4 w-4 fill-white" />
                          Смотреть
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!liked) playSuccess();
                            else playPop();
                            onToggleLike();
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-colors ${
                            liked
                              ? "bg-rose-50 text-rose-600 ring-2 ring-rose-300"
                              : "bg-[#F7FAFF] text-[#50638F] ring-2 ring-[#DCEAFF] hover:bg-rose-50 hover:text-rose-600"
                          }`}
                        >
                          <Heart className={`h-3.5 w-3.5 ${liked ? "fill-rose-500" : ""}`} />
                          {liked ? "Любимая" : "Нравится"}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleWait(ep.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-colors ${
                            isWaiting
                              ? "bg-[#E5F9ED] text-[#00863B] ring-2 ring-[#00C853]"
                              : "bg-white text-[#0F5BD8] ring-2 ring-[#CFE1FF] hover:bg-[#EAF3FF]"
                          }`}
                        >
                          {isWaiting ? (
                            <BellRing className="h-3.5 w-3.5" />
                          ) : (
                            <Bell className="h-3.5 w-3.5" />
                          )}
                          {isWaiting ? "Жду премьеру!" : "Жду серию"}
                          <span className="tabular-nums opacity-75">
                            {ep.baseWaitCount + (isWaiting ? 1 : 0)}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playPop();
                            setSelectedUpcoming(ep);
                          }}
                          className="cursor-pointer text-xs font-extrabold text-[#4B5F8B] hover:text-[#0F5BD8]"
                        >
                          О серии →
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}

          {/* Episode 6 poll card - same grid size */}
          <article className="flex flex-col justify-between rounded-3xl border-2 border-dashed border-[#8DBAFF] bg-gradient-to-br from-[#EEF5FF] via-white to-[#EBFAF1] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display inline-flex items-center gap-1.5 rounded-full bg-[#0F5BD8] px-3 py-1 text-xs font-black text-white">
                  <Vote className="h-3.5 w-3.5" />
                  Серия 6
                </span>
                <span className="text-xs font-extrabold text-[#008B3E]">Выбираешь ты!</span>
              </div>

              <h4 className="font-display mt-3 text-lg font-black text-[#0E1B3D]">
                Про что снять 6-ю серию?
              </h4>
              <p className="mt-1 text-sm font-semibold text-[#4B5F8B]">
                Проголосуй за приключение Лугакома, которое хочешь увидеть:
              </p>

              <div className="mt-4 space-y-2.5">
                {EPISODE_6_IDEAS.map((idea) => {
                  const count = idea.baseVotes + (votedIdeaId === idea.id ? 1 : 0);
                  const pct = Math.round((count / totalPollVotes) * 100);
                  const chosen = votedIdeaId === idea.id;

                  return (
                    <button
                      key={idea.id}
                      type="button"
                      onClick={() => handleVoteIdea(idea.id)}
                      className={`relative w-full cursor-pointer overflow-hidden rounded-2xl border-2 p-3 text-left transition-all ${
                        chosen
                          ? "border-[#00B853] bg-white shadow-sm"
                          : "border-[#D6E6FF] bg-white/85 hover:border-[#0F5BD8]"
                      }`}
                    >
                      {votedIdeaId && (
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                            chosen ? "bg-emerald-100/90" : "bg-blue-50/90"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      )}
                      <div className="relative flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <span className="text-lg leading-none">{idea.emoji}</span>
                          <div>
                            <span className="block text-sm font-extrabold text-[#0E1B3D]">
                              {idea.title}
                            </span>
                            <span className="block text-[11.5px] font-semibold text-[#546894]">
                              {idea.hint}
                            </span>
                          </div>
                        </div>
                        {votedIdeaId && (
                          <span className="font-display shrink-0 text-xs font-black text-[#0F5BD8] tabular-nums">
                            {pct}%
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-4 flex items-center gap-1.5 text-xs font-extrabold text-[#4B5F8B]">
              {votedIdeaId ? (
                <>
                  <Check className="h-4 w-4 text-[#00A84B]" />
                  Спасибо! Твой голос учтён ({totalPollVotes} ответов)
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#FFB800]" />
                  Нажми на понравившийся вариант
                </>
              )}
            </p>
          </article>
        </div>

        {/* Музыкальный клип — новый блок в разделе видео */}
        <div className="mt-10 overflow-hidden rounded-[2rem] border-2 border-[#FFD98A] bg-gradient-to-br from-[#FFF8EC] via-white to-[#EEF5FF]">
          <div className="flex flex-col gap-4 border-b-2 border-dashed border-[#FFE3B0] bg-[#FFFDF7] px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-7">
            <div>
              <span className="font-display inline-flex items-center gap-1.5 rounded-full bg-[#FFF1D6] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#B26A00]">
                {MUSIC_CLIP.kicker}
              </span>
              <h3 className="font-display mt-3 text-2xl font-black tracking-tight text-[#0E1B3D] sm:text-3xl">
                {MUSIC_CLIP.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm font-semibold leading-relaxed text-[#4B5F8B] sm:text-base">
                {MUSIC_CLIP.description}
              </p>
            </div>
            <span className="font-display inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-[#FF5D8F] px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-white shadow-[0_4px_0_#D93A6E]">
              <Sparkles className="h-3.5 w-3.5" />
              {MUSIC_CLIP.badge}
            </span>
          </div>

          <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_290px]">
            {/* Плеер VK — iframe из вставленного кода, создаётся по клику (autoplay=1 стартует сразу) */}
            <div className="relative aspect-[853/480] w-full overflow-hidden rounded-2xl border-4 border-[#0E1B3D] bg-black shadow-[0_18px_36px_-18px_rgba(14,27,61,0.55)]">
              {clipPlaying ? (
                <iframe
                  src={CLIP_EMBED_URL}
                  width="853"
                  height="480"
                  style={{ backgroundColor: "#000" }}
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;"
                  allowFullScreen
                  frameBorder="0"
                  title={`${MUSIC_CLIP.title} — музыкальный клип`}
                  className="absolute inset-0 h-full w-full border-0"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playSuccess();
                    startClip();
                  }}
                  aria-label={`Смотреть клип «${MUSIC_CLIP.title}»`}
                  className="group absolute inset-0 cursor-pointer focus:outline-none"
                >
                  <img
                    src={MUSIC_CLIP.poster}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 bg-[#0E1B3D]/25 transition-colors group-hover:bg-[#0E1B3D]/10" />
                  <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFB800] shadow-[0_6px_0_#B97A00] transition-transform group-hover:scale-110">
                    <Play className="ml-1 h-9 w-9 fill-[#2D1C00] text-[#2D1C00]" />
                  </span>
                </button>
              )}
            </div>

            <aside className="flex flex-col gap-3">
              <div className="relative overflow-hidden rounded-2xl border-2 border-white shadow-[0_10px_24px_-14px_rgba(14,27,61,0.6)]">
                <img
                  src={MUSIC_CLIP.poster}
                  alt={MUSIC_CLIP.title}
                  className="aspect-[3/2] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B3D]/75 via-[#0E1B3D]/5 to-transparent" />
                <span className="font-display absolute bottom-2.5 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-black text-[#0E1B3D]">
                  🎵 Клип
                </span>
              </div>

              <dl className="rounded-2xl bg-white/90 p-4 ring-2 ring-[#FFE9C7]">
                {MUSIC_CLIP.facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-baseline justify-between gap-3 border-b border-dashed border-[#F1E4CC] py-1.5 last:border-0 last:pb-0 first:pt-0"
                  >
                    <dt className="text-xs font-extrabold uppercase tracking-wide text-[#9A7A3B]">
                      {fact.label}
                    </dt>
                    <dd className="text-right text-sm font-extrabold text-[#0E1B3D]">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <button
                type="button"
                onClick={() => {
                  playSuccess();
                  startClip();
                }}
                className="toy-btn toy-amber font-display inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-[#2D1C00]"
              >
                <Play className="h-4 w-4 fill-[#2D1C00]" />
                Смотреть клип
              </button>
              <p className="text-center text-xs font-bold text-[#7B6A93]">
                За просмотр начисляется опыт и звезда «Подпевай, Лугаком!»
              </p>
            </aside>
          </div>
        </div>
      </div>

      {/* Upcoming episode detail modal */}
      {selectedUpcoming && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ep-modal-title"
          onClick={() => setSelectedUpcoming(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09122B]/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-bubble-pop relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[2rem] border-4 border-white bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedUpcoming(null)}
              aria-label="Закрыть"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#0E1B3D]/80 text-white transition-transform hover:scale-105"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-video w-full overflow-hidden">
              <img
                src={selectedUpcoming.poster}
                alt={selectedUpcoming.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B3D]/85 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center gap-2">
                <span className="font-display rounded-full bg-[#0F5BD8] px-3 py-1 text-xs font-black text-white">
                  Серия {selectedUpcoming.number}
                </span>
                <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0E1B3D]">
                  {selectedUpcoming.releaseLabel} • {selectedUpcoming.progress}%
                </span>
              </div>
            </div>

            <div className="p-6">
              <h3 id="ep-modal-title" className="font-display text-2xl font-black text-[#0E1B3D]">
                {selectedUpcoming.title}
              </h3>
              <p className="mt-3 text-[15px] font-semibold leading-relaxed text-[#3D507A]">
                {selectedUpcoming.fullDesc}
              </p>

              <div className="mt-4 space-y-2.5">
                <div className="rounded-2xl bg-[#EEF5FF] p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-[#0F5BD8]">
                    <Lightbulb className="h-4 w-4" />
                    Чему научимся
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#1B2E5B]">{selectedUpcoming.lesson}</p>
                </div>
                <div className="rounded-2xl bg-[#EBFAF1] p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-[#008C3E]">
                    <Sparkles className="h-4 w-4" />
                    Секретик от Лугакома
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#0F3D22]">{selectedUpcoming.funFact}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedUpcoming(null)}
                  className="cursor-pointer rounded-full px-5 py-2.5 text-sm font-extrabold text-[#4B5F8B] hover:bg-slate-100"
                >
                  Закрыть
                </button>
                <button
                  type="button"
                  onClick={() => toggleWait(selectedUpcoming.id)}
                  className={`toy-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 font-display text-sm font-extrabold text-white ${
                    waitingIds.includes(selectedUpcoming.id) ? "toy-green" : "toy-blue"
                  }`}
                >
                  {waitingIds.includes(selectedUpcoming.id) ? (
                    <>
                      <BellRing className="h-4 w-4" />
                      Ты в списке ждущих!
                    </>
                  ) : (
                    <>
                      <Bell className="h-4 w-4" />
                      Жду эту серию!
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
