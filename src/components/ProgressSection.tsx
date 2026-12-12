"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, Crown, Eye, EyeOff, Lock, Pencil, RefreshCw, Star, Trophy, X } from "lucide-react";
import {
  ACTIVITIES,
  CATEGORY_META,
  CATEGORY_ORDER,
  LEVELS,
  STARS,
  STAR_BONUS_XP,
  isDone,
  type ClubGameId,
} from "@/lib/catalog";
import { AVATARS, NICK_ADJECTIVES, NICK_NOUNS, buildNickname, type ProfileInput } from "@/lib/nickname";
import { getLocalLeaderboard } from "@/lib/localLeaderboard";
import { useProgress } from "@/hooks/ProgressProvider";
import { playPop, playSpin } from "@/utils/sounds";

interface ProgressSectionProps {
  onJumpClub: (game: ClubGameId) => void;
}

interface BoardEntry {
  rank: number;
  nickname: string;
  avatar: string;
  level: number;
  stars: number;
  xp: number;
  isBot: boolean;
}

export function ProgressSection({ onJumpClub }: ProgressSectionProps) {
  const { ready, progress, summary, level, nickname, avatar, rank, profile } = useProgress();

  const doneCount = ACTIVITIES.filter((a) => isDone(progress, a.id)).length;
  const totalFirstXp = ACTIVITIES.reduce((s, a) => s + a.xp + (a.perfectBonus ?? 0), 0) + STARS.length * STAR_BONUS_XP;

  // Next steps: biggest rewards first, only the next level of the main game.
  let levelShown = false;
  const nextSteps = ACTIVITIES.filter((a) => !isDone(progress, a.id))
    .filter((a) => {
      if (!a.id.startsWith("game-level-")) return true;
      if (levelShown) return false;
      levelShown = true;
      return true;
    })
    .sort((a, b) => b.xp + (b.perfectBonus ?? 0) - (a.xp + (a.perfectBonus ?? 0)))
    .slice(0, 6);

  return (
    <section id="progress" className="relative scroll-mt-16 overflow-hidden bg-white py-14 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-[#FFF0B8] opacity-60 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="font-display inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            🌟 Твои успехи
          </span>
          <h2 className="font-display mt-3 text-3xl font-black tracking-tight text-[#0E1B3D] sm:text-4xl">
            Звёздочки, уровень и таблица лидеров
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-base font-bold text-[#485C87] sm:text-lg">
            Смотри мультфильмы, проходи игры и мини-игры клуба — за всё это копится опыт, растёт уровень и
            появляются звёздочки!
          </p>
        </div>

        <div className="mt-9 grid gap-6 lg:grid-cols-12">
          {/* Profile + level */}
          <div className="lg:col-span-5">
            <ProfileCard
              ready={ready}
              nickname={nickname}
              avatar={avatar}
              profile={profile}
              levelNum={level.level}
              levelTitle={level.title}
              levelEmoji={level.emoji}
              pct={level.pct}
              isMax={level.isMax}
              xpNeeded={level.xpNeeded - level.xpIntoLevel}
              nextTitle={level.nextTitle}
              xp={summary.xp}
              stars={summary.stars.length}
              rankAll={rank?.all ?? null}
            />
          </div>

          {/* Leaderboard */}
          <div className="lg:col-span-7">
            <Leaderboard myNickname={nickname} />
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* XP sources */}
          <div className="rounded-[2rem] border-2 border-[#CFE1FF] bg-[#F7FAFF] p-5 sm:p-6 lg:col-span-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-black text-[#0E1B3D]">Откуда берётся опыт</h3>
                <p className="text-sm font-bold text-[#4B5F8B]">
                  Пройдено заданий: {doneCount} из {ACTIVITIES.length} · собрано {Math.min(summary.xp, totalFirstXp)} из{" "}
                  {totalFirstXp} XP
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-3.5">
              {CATEGORY_ORDER.map((cat) => {
                const meta = CATEGORY_META[cat];
                const c = summary.byCategory[cat];
                const pct = c.total ? Math.round((c.earned / c.total) * 100) : 0;
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between gap-2 text-sm font-extrabold text-[#1B2B52]">
                      <span className="flex items-center gap-2">
                        <span className="text-lg">{meta.emoji}</span>
                        {meta.label}
                      </span>
                      <span className="text-xs font-black tabular-nums text-[#4B5F8B]">
                        {c.done}/{c.count} · {c.earned}/{c.total} XP
                      </span>
                    </div>
                    <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white ring-1 ring-[#D6E6FF]">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${meta.bar} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center justify-between rounded-2xl bg-white px-3.5 py-2.5 text-sm font-extrabold text-[#1B2B52] ring-1 ring-[#D6E6FF]">
                <span className="flex items-center gap-2">
                  <Star className="h-4 w-4 fill-[#FFB800] text-[#D98E00]" />
                  Бонус за звёздочки (+{STAR_BONUS_XP} XP за каждую)
                </span>
                <span className="font-black tabular-nums text-[#B87C00]">+{summary.starXp} XP</span>
              </div>
            </div>
          </div>

          {/* Next steps */}
          <div className="rounded-[2rem] border-2 border-[#C2EED5] bg-[#F1FCF6] p-5 sm:p-6 lg:col-span-6">
            <h3 className="font-display text-xl font-black text-[#0E1B3D]">Что сделать дальше</h3>
            <p className="text-sm font-bold text-[#3F6B54]">Самые щедрые на опыт задания — выбирай и вперёд!</p>
            {nextSteps.length === 0 ? (
              <p className="mt-5 rounded-2xl bg-white p-4 text-center text-sm font-black text-[#007D37]">
                🎉 Ты выполнил все задания портала! Теперь можно просто играть и улучшать рекорды.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {nextSteps.map((a) => {
                  const reward = a.xp + (a.perfectBonus ?? 0);
                  const content = (
                    <>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6FAEE] text-xl">
                        {a.emoji}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="font-display block truncate text-sm font-extrabold text-[#0E1B3D]">
                          {a.title}
                        </span>
                        <span className="block truncate text-xs font-bold text-[#4B6F5D]">{a.hint}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-black text-amber-800">
                        +{a.xp}
                        {a.perfectBonus ? `…${reward}` : ""} XP
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#00A64B]" />
                    </>
                  );
                  const cls =
                    "flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-white p-2.5 text-left ring-1 ring-[#CDEFD9] transition-transform hover:-translate-y-0.5";
                  return (
                    <li key={a.id}>
                      {a.clubGame ? (
                        <button
                          type="button"
                          onClick={() => {
                            playPop();
                            onJumpClub(a.clubGame as ClubGameId);
                          }}
                          className={cls}
                        >
                          {content}
                        </button>
                      ) : (
                        <a href={`#${a.target}`} onClick={() => playPop()} className={cls}>
                          {content}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Stars grid */}
        <div className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="font-display text-2xl font-black text-[#0E1B3D]">Коллекция звёздочек</h3>
              <p className="text-sm font-bold text-[#4B5F8B]">
                Собрано {summary.stars.length} из {STARS.length}. Нажми на серую звёздочку, чтобы узнать, где её получить.
              </p>
            </div>
            <div className="h-3 w-full max-w-xs overflow-hidden rounded-full bg-[#EAF2FF] sm:w-64">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F5BD8] via-[#00C853] to-[#FFB800] transition-all duration-500"
                style={{ width: `${Math.round((summary.stars.length / STARS.length) * 100)}%` }}
              />
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {STARS.map((star) => {
              const done = summary.stars.includes(star.id);
              return (
                <a
                  key={star.id}
                  href={`#${star.sectionId}`}
                  onClick={() => playPop()}
                  className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 transition-transform hover:-translate-y-0.5 ${
                    done ? star.color : "border-dashed border-slate-200 bg-slate-50 text-slate-400"
                  }`}
                >
                  <span className={`text-3xl leading-none ${done ? "" : "opacity-40 grayscale"}`}>{star.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-extrabold">{star.title}</span>
                      {done ? <Check className="h-4 w-4 shrink-0" /> : <Lock className="h-3.5 w-3.5 shrink-0 opacity-60" />}
                    </div>
                    <p className="mt-0.5 text-xs font-bold leading-snug opacity-85">{star.desc}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-black">
                      +{STAR_BONUS_XP} XP
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================== Profile card =========================== */

interface ProfileCardProps {
  ready: boolean;
  nickname: string;
  avatar: string;
  profile: ProfileInput;
  levelNum: number;
  levelTitle: string;
  levelEmoji: string;
  pct: number;
  isMax: boolean;
  xpNeeded: number;
  nextTitle: string | null;
  xp: number;
  stars: number;
  rankAll: number | null;
}

function ProfileCard(p: ProfileCardProps) {
  const { updateProfile } = useProgress();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ProfileInput>(p.profile);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const startEdit = () => {
    playPop();
    setDraft(p.profile);
    setMessage(null);
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    const msg = await updateProfile(draft);
    setSaving(false);
    setMessage(msg);
    if (!msg) setEditing(false);
  };

  const randomize = () => {
    playSpin();
    setDraft((d) => ({
      ...d,
      adj: Math.floor(Math.random() * NICK_ADJECTIVES.length),
      noun: Math.floor(Math.random() * NICK_NOUNS.length),
      num: 1 + Math.floor(Math.random() * 99),
    }));
  };

  return (
    <div className="h-full rounded-[2rem] border-2 border-[#CFE1FF] bg-gradient-to-b from-[#F3F8FF] to-white p-5 shadow-[0_22px_50px_-28px_rgba(15,91,216,0.35)] sm:p-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#2A84FF] to-[#00C060] text-5xl shadow-lg ring-4 ring-white">
            {p.ready ? p.avatar : "🦝"}
          </span>
          <span className="font-display absolute -bottom-2 -right-2 flex h-9 min-w-9 items-center justify-center rounded-full border-[3px] border-white bg-[#FFB800] px-1 text-sm font-black text-[#2C1A00] shadow">
            {p.levelNum}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F5BD8]">Твой профиль</p>
          <h3 className="font-display truncate text-xl font-black text-[#0E1B3D]">{p.ready ? p.nickname : "…"}</h3>
          <p className="text-sm font-extrabold text-[#3F5682]">
            {p.levelEmoji} Уровень {p.levelNum} · {p.levelTitle}
          </p>
        </div>
        <button
          type="button"
          onClick={editing ? () => setEditing(false) : startEdit}
          aria-label={editing ? "Закрыть редактор ника" : "Изменить ник и аватар"}
          title="Изменить ник и аватар"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#DCEAFF] bg-white text-[#233768] hover:border-[#0F5BD8] hover:text-[#0F5BD8]"
        >
          {editing ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
        </button>
      </div>

      {/* XP bar */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs font-extrabold text-[#3F5682]">
          <span>{p.xp} XP</span>
          <span>{p.isMax ? "Максимальный уровень!" : `ещё ${p.xpNeeded} XP до «${p.nextTitle}»`}</span>
        </div>
        <div className="mt-1.5 h-4 overflow-hidden rounded-full bg-[#E3EEFF] ring-1 ring-[#CFE1FF]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0F5BD8] via-[#00C853] to-[#FFB800] transition-all duration-700"
            style={{ width: `${Math.max(4, p.pct)}%` }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
        <div className="rounded-2xl bg-white p-2.5 ring-1 ring-[#D6E6FF]">
          <p className="font-display text-xl font-black text-[#0F5BD8]">{p.xp}</p>
          <p className="text-[11px] font-extrabold text-[#5A6E98]">всего XP</p>
        </div>
        <div className="rounded-2xl bg-white p-2.5 ring-1 ring-amber-200">
          <p className="font-display flex items-center justify-center gap-1 text-xl font-black text-[#B87C00]">
            <Star className="h-4 w-4 fill-[#FFB800] text-[#D98E00]" />
            {p.stars}/{STARS.length}
          </p>
          <p className="text-[11px] font-extrabold text-[#5A6E98]">звёздочек</p>
        </div>
        <div className="rounded-2xl bg-white p-2.5 ring-1 ring-[#CDEFD9]">
          <p className="font-display text-xl font-black text-[#009443]">{p.rankAll ? `#${p.rankAll}` : "—"}</p>
          <p className="text-[11px] font-extrabold text-[#5A6E98]">в рейтинге</p>
        </div>
      </div>

      {/* Level roadmap */}
      <div className="mt-5">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#5A6E98]">Путь к Легенде Лугакома</p>
        <div className="grid grid-cols-5 gap-2">
          {LEVELS.map((l) => {
            const reached = l.level <= p.levelNum;
            const current = l.level === p.levelNum;
            return (
              <div
                key={l.level}
                title={`Уровень ${l.level}: ${l.title} (от ${l.xp} XP)`}
                className={`flex flex-col items-center rounded-xl px-1 py-1.5 text-center ${
                  current
                    ? "bg-[#FFB800] text-[#2C1A00] shadow-[0_3px_0_#B87C00]"
                    : reached
                      ? "bg-[#DDF7E8] text-[#0A6B35]"
                      : "bg-slate-100 text-slate-400"
                }`}
              >
                <span className={`text-lg leading-none ${reached ? "" : "opacity-50 grayscale"}`}>{l.emoji}</span>
                <span className="font-display mt-0.5 text-[11px] font-black">{l.level}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor */}
      {editing && (
        <div className="animate-bubble-pop mt-5 rounded-2xl border-2 border-[#DCEAFF] bg-white p-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5BD8]">Аватар</p>
          <div className="mt-2 grid grid-cols-8 gap-1.5">
            {AVATARS.map((a, i) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  playPop();
                  setDraft((d) => ({ ...d, avatar: i }));
                }}
                className={`flex h-9 w-full cursor-pointer items-center justify-center rounded-xl text-xl ${
                  draft.avatar === i ? "bg-amber-100 ring-2 ring-amber-400" : "bg-[#F3F8FF] hover:bg-[#E3EEFF]"
                }`}
              >
                {a}
              </button>
            ))}
          </div>

          <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#0F5BD8]">
            Ник (собирается из слов — так безопаснее)
          </p>
          <div className="mt-2 grid grid-cols-[1fr_1fr_72px] gap-2">
            <select
              aria-label="Прилагательное"
              value={draft.adj}
              onChange={(e) => setDraft((d) => ({ ...d, adj: Number(e.target.value) }))}
              className="min-w-0 cursor-pointer rounded-xl border-2 border-[#DCEAFF] bg-[#F7FAFF] px-2 py-2 text-sm font-extrabold text-[#0E1B3D]"
            >
              {NICK_ADJECTIVES.map((w, i) => (
                <option key={w} value={i}>
                  {w}
                </option>
              ))}
            </select>
            <select
              aria-label="Существительное"
              value={draft.noun}
              onChange={(e) => setDraft((d) => ({ ...d, noun: Number(e.target.value) }))}
              className="min-w-0 cursor-pointer rounded-xl border-2 border-[#DCEAFF] bg-[#F7FAFF] px-2 py-2 text-sm font-extrabold text-[#0E1B3D]"
            >
              {NICK_NOUNS.map((w, i) => (
                <option key={w} value={i}>
                  {w}
                </option>
              ))}
            </select>
            <input
              aria-label="Число"
              type="number"
              min={1}
              max={99}
              value={draft.num}
              onChange={(e) =>
                setDraft((d) => ({ ...d, num: Math.max(1, Math.min(99, Math.floor(Number(e.target.value) || 1))) }))
              }
              className="w-full rounded-xl border-2 border-[#DCEAFF] bg-[#F7FAFF] px-2 py-2 text-center text-sm font-extrabold text-[#0E1B3D]"
            />
          </div>
          <p className="font-display mt-2 text-center text-lg font-black text-[#0F5BD8]">
            {draft.avatar >= 0 ? AVATARS[draft.avatar] : ""} {buildNickname(draft.adj, draft.noun, draft.num)}
          </p>

          <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-xl bg-[#F5F9FF] px-3 py-2 text-xs font-extrabold text-[#1E3566]">
            <input
              type="checkbox"
              checked={draft.visible}
              onChange={(e) => setDraft((d) => ({ ...d, visible: e.target.checked }))}
              className="h-4 w-4 accent-[#0F5BD8]"
            />
            {draft.visible ? <Eye className="h-4 w-4 text-[#009443]" /> : <EyeOff className="h-4 w-4 text-slate-500" />}
            Показывать меня в таблице лидеров
          </label>

          {message && <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">{message}</p>}

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={randomize}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#DCEAFF] px-3.5 py-2 text-xs font-extrabold text-[#233768] hover:border-[#0F5BD8]"
            >
              🎲 Случайный ник
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="toy-btn toy-green font-display ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-sm font-extrabold text-white disabled:opacity-60"
            >
              {saving ? "Сохраняю…" : "Сохранить"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================== Leaderboard =========================== */

function Leaderboard({ myNickname }: { myNickname: string }) {
  const { leaderboardVersion, rank, summary, level, avatar, profile, progress } = useProgress();
  const [period, setPeriod] = useState<"all" | "week">("all");
  const [entries, setEntries] = useState<BoardEntry[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  // Рейтинг собирается прямо в браузере: LocalStorage + демо-персонажи мультика.
  const load = useCallback(() => {
    setLoading(true);
    try {
      const data = getLocalLeaderboard(period, progress, profile);
      setEntries(data.entries);
      setTotal(data.total);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [period, progress, profile]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load, leaderboardVersion]);

  const myRank = period === "all" ? rank?.all : rank?.week;
  const inList = entries?.some((e) => e.nickname === myNickname) ?? false;
  const myXp = period === "all" ? summary.xp : (rank?.weekXp ?? 0);
  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="h-full rounded-[2rem] border-2 border-[#CFE1FF] bg-white p-5 shadow-[0_22px_50px_-28px_rgba(15,91,216,0.35)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF3C4] text-[#B87C00]">
            <Trophy className="h-6 w-6" />
          </span>
          <div>
            <h3 className="font-display text-xl font-black text-[#0E1B3D]">Таблица лидеров</h3>
            <p className="text-xs font-bold text-[#4B5F8B]">Игроков в рейтинге: {total}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div role="tablist" aria-label="Период рейтинга" className="flex rounded-full bg-[#EEF4FF] p-1">
            {(
              [
                { id: "all", label: "За всё время" },
                { id: "week", label: "За неделю" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={period === t.id}
                onClick={() => {
                  playPop();
                  setPeriod(t.id);
                }}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                  period === t.id ? "bg-[#0F5BD8] text-white shadow" : "text-[#2B4374] hover:bg-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              playPop();
              void load();
            }}
            aria-label="Обновить таблицу"
            title="Обновить"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#DCEAFF] text-[#233768] hover:border-[#0F5BD8]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="mt-4">
        {error && !entries ? (
          <p className="rounded-2xl bg-rose-50 p-4 text-center text-sm font-bold text-rose-700">
            Не получилось загрузить таблицу. Попробуй обновить чуть позже.
          </p>
        ) : !entries ? (
          <div className="space-y-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-2xl bg-[#F1F6FF]" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl bg-[#F5F9FF] p-6 text-center">
            <p className="text-4xl">🏁</p>
            <p className="font-display mt-2 text-lg font-black text-[#0E1B3D]">Пока здесь никого нет</p>
            <p className="text-sm font-bold text-[#4B5F8B]">Заработай первые XP — и ты станешь лидером недели!</p>
          </div>
        ) : (
          <ol className="space-y-2">
            {entries.map((e) => {
              const me = e.nickname === myNickname;
              return (
                <li
                  key={`${e.nickname}-${e.rank}`}
                  className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-2 ${
                    me
                      ? "border-[#0F5BD8] bg-[#EAF2FF]"
                      : e.rank <= 3
                        ? "border-amber-200 bg-[#FFFBEA]"
                        : "border-[#E6EFFF] bg-white"
                  }`}
                >
                  <span className="font-display w-8 shrink-0 text-center text-lg font-black text-[#3F5682]">
                    {e.rank <= 3 ? medals[e.rank - 1] : e.rank}
                  </span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-xl">
                    {e.avatar}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display flex items-center gap-1.5 truncate text-sm font-extrabold text-[#0E1B3D]">
                      <span className="truncate">{e.nickname}</span>
                      {me && (
                        <span className="shrink-0 rounded-full bg-[#0F5BD8] px-1.5 py-0.5 text-[9px] font-black uppercase text-white">
                          это ты
                        </span>
                      )}
                      {e.isBot && (
                        <span className="shrink-0 rounded-full bg-[#E8F8EE] px-1.5 py-0.5 text-[9px] font-black uppercase text-[#009242]">
                          из мульта
                        </span>
                      )}
                    </p>
                    <p className="flex items-center gap-2 text-[11px] font-bold text-[#5A6E98]">
                      <span>Ур. {e.level}</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-[#FFB800] text-[#D98E00]" />
                        {e.stars}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-base font-black tabular-nums text-[#0F5BD8]">{e.xp}</p>
                    <p className="text-[10px] font-extrabold uppercase text-[#7A8DB5]">XP</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {/* My place when outside of top-20 */}
        {entries && !inList && (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#0F5BD8] bg-[#F3F8FF] px-3 py-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xl">{avatar}</span>
            <div className="min-w-0 flex-1">
              <p className="font-display truncate text-sm font-extrabold text-[#0E1B3D]">{myNickname}</p>
              <p className="text-[11px] font-bold text-[#5A6E98]">
                {!profile.visible
                  ? "Ты скрыт(а) из таблицы — включи показ в профиле"
                  : myXp <= 0
                    ? period === "week"
                      ? "На этой неделе ещё нет опыта — самое время поиграть!"
                      : "Заработай первые XP, чтобы попасть в таблицу"
                    : myRank
                      ? `Твоё место: ${myRank}-е · Ур. ${level.level}`
                      : "Сыграй ещё раз — и поднимешься выше"}
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-base font-black tabular-nums text-[#0F5BD8]">{myXp}</p>
              <p className="text-[10px] font-extrabold uppercase text-[#7A8DB5]">XP</p>
            </div>
          </div>
        )}

        <p className="mt-3 flex items-start gap-2 text-[11px] font-bold leading-snug text-[#6178A6]">
          <Crown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
          Рейтинг считается прямо в этом браузере: данные не хранятся на сервере и не обрабатываются.
          В таблице видны только случайные ники и аватары — настоящих имён и данных мы не собираем.
        </p>
      </div>
    </div>
  );
}
