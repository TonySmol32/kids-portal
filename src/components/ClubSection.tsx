"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Dices,
  Download,
  Eraser,

  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
  XCircle,
} from "lucide-react";
import {
  MASCOT_AVATAR,
  PASSWORD_ADJECTIVES,
  PASSWORD_NOUNS,
  PASSWORD_SYMBOLS,
  QUIZ_QUESTIONS,
} from "../data/portalData";
import { playOops, playPop, playSpin, playStar, playSuccess } from "../utils/sounds";
import { ACTIVITY_MAP, CLUB_GAMES, isDone, type ClubGameId, type Tone } from "@/lib/catalog";
import { useProgress } from "@/hooks/ProgressProvider";
import { CableGame, EnglishGame, MathGame, MemoryGame, WordsGame } from "./club/BrainGames";
import { FakeGame, OddGame, SortGame } from "./club/SafetyGames";

export type ClubTab = ClubGameId;

interface ClubSectionProps {
  activeGame: ClubGameId;
  onGameChange: (game: ClubGameId) => void;
  onRecord: (activityId: string, score?: number) => void;
}

const TONE_STYLES: Record<Tone, { chip: string; icon: string }> = {
  blue: { chip: "bg-[#EAF2FF] text-[#0F5BD8]", icon: "bg-[#E4EEFF]" },
  green: { chip: "bg-[#E6FAEE] text-[#008C3E]", icon: "bg-[#DDF7E8]" },
  amber: { chip: "bg-amber-100 text-amber-800", icon: "bg-amber-100" },
  purple: { chip: "bg-purple-100 text-purple-700", icon: "bg-purple-100" },
  coral: { chip: "bg-rose-100 text-rose-700", icon: "bg-rose-100" },
};

const BRUSH_COLORS = [
  { name: "Синий Лугаком", hex: "#0F5BD8" },
  { name: "Зелёный сигнал", hex: "#00B853" },
  { name: "Солнечный", hex: "#FFB800" },
  { name: "Коралловый", hex: "#FF5252" },
  { name: "Фиолетовый", hex: "#7C3AED" },
  { name: "Бирюзовый", hex: "#06B6D4" },
  { name: "Мех енота", hex: "#7B4B2A" },
  { name: "Ночной", hex: "#0E1B3D" },
];

const BRUSH_SIZES = [
  { label: "Тонкая", value: 5 },
  { label: "Средняя", value: 11 },
  { label: "Толстая", value: 20 },
];

const STAMPS = ["⚡", "⭐", "🛡️", "🐾", "💚", "📶", "🚀", "🌈"];

type TemplateId = "blank" | "lightning" | "shield" | "star";

const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: "blank", label: "Чистый лист" },
  { id: "lightning", label: "Стрелка Лугакома" },
  { id: "shield", label: "Щит пароля" },
  { id: "star", label: "Суперзвезда" },
];

function drawTemplateOnCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, tpl: TemplateId) {
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, w, h);

  if (tpl === "blank") {
    ctx.restore();
    return;
  }

  ctx.strokeStyle = "#C7D8F5";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash([12, 10]);

  if (tpl === "lightning") {
    ctx.beginPath();
    ctx.moveTo(270, 140);
    ctx.quadraticCurveTo(500, 175, 650, 225);
    ctx.quadraticCurveTo(685, 240, 650, 260);
    ctx.quadraticCurveTo(510, 310, 355, 325);
    ctx.lineTo(500, 242);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(605, 250);
    ctx.quadraticCurveTo(430, 272, 315, 312);
    ctx.quadraticCurveTo(280, 328, 318, 348);
    ctx.quadraticCurveTo(455, 392, 625, 420);
    ctx.lineTo(445, 325);
    ctx.closePath();
    ctx.stroke();
  } else if (tpl === "shield") {
    ctx.beginPath();
    ctx.moveTo(480, 75);
    ctx.lineTo(665, 145);
    ctx.quadraticCurveTo(660, 345, 480, 465);
    ctx.quadraticCurveTo(300, 345, 295, 145);
    ctx.closePath();
    ctx.stroke();

    // Cute lock outline inside shield
    ctx.strokeRect(425, 245, 110, 95);
    ctx.beginPath();
    ctx.arc(480, 245, 38, Math.PI, 0);
    ctx.stroke();
  } else if (tpl === "star") {
    const cx = w / 2;
    const cy = h / 2 + 8;
    const spikes = 5;
    const outerR = 190;
    const innerR = 86;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}

export function ClubSection({ activeGame, onGameChange, onRecord }: ClubSectionProps) {
  const { progress } = useProgress();
  const [runs, setRuns] = useState<Record<string, number>>({});
  const panelRef = useRef<HTMLDivElement | null>(null);

  const meta = CLUB_GAMES.find((g) => g.id === activeGame) ?? CLUB_GAMES[0];
  const activityId = `club-${meta.id}`;
  const def = ACTIVITY_MAP[activityId];
  const best = progress[activityId]?.best;
  const doneGames = CLUB_GAMES.filter((g) => isDone(progress, `club-${g.id}`)).length;
  const key = `${meta.id}-${runs[meta.id] ?? 0}`;
  const restart = (id: string) => setRuns((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 }));
  const finish = (id: string) => (score: number) => onRecord(id, score);

  return (
    <section id="club" className="bg-play-dots relative scroll-mt-16 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="font-display inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            ✨ Развивайся и твори
          </span>
          <h2 className="font-display mt-3 text-3xl font-black tracking-tight text-[#0E1B3D] sm:text-4xl">
            Клуб енота Лугакома
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-base font-bold text-[#485C87] sm:text-lg">
            11 мини-игр: тест, пароли, рисование и новые обучающие игры на память, логику, математику, английский и
            безопасность в сети. За каждую — опыт и звёздочки!
          </p>
          <p className="font-display mx-auto mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-black text-[#0F5BD8] shadow-sm ring-1 ring-[#CFE1FF]">
            🎯 Пройдено мини-игр: {doneGames} из {CLUB_GAMES.length}
          </p>
        </div>

        {/* Game picker */}
        <div
          role="tablist"
          aria-label="Мини-игры клуба Лугакома"
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
        >
          {CLUB_GAMES.map((g) => {
            const active = g.id === meta.id;
            const done = isDone(progress, `club-${g.id}`);
            const tone = TONE_STYLES[g.tone];
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playPop();
                  onGameChange(g.id);
                  window.requestAnimationFrame(() =>
                    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                  );
                }}
                className={`relative flex cursor-pointer flex-col items-start gap-1.5 rounded-3xl border-2 p-3.5 text-left transition-all ${
                  active
                    ? "border-[#0F5BD8] bg-white shadow-[0_6px_0_#CFE1FF,0_18px_30px_-16px_rgba(15,91,216,0.45)]"
                    : "border-[#D4E5FF] bg-white/90 hover:-translate-y-0.5 hover:border-[#7FB0FF]"
                }`}
              >
                <span className="flex w-full items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-2xl ${tone.icon}`}>
                    {g.emoji}
                  </span>
                  {done ? (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00B853] text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  ) : g.isNew ? (
                    <span className="font-display rounded-full bg-[#FF5C5C] px-2 py-0.5 text-[10px] font-black uppercase text-white">
                      Новое
                    </span>
                  ) : null}
                </span>
                <span className="font-display text-[15px] font-extrabold leading-tight text-[#0E1B3D]">{g.title}</span>
                <span className="text-xs font-bold leading-snug text-[#5A6E98]">{g.short}</span>
                <span className={`mt-auto rounded-full px-2 py-0.5 text-[10px] font-black ${tone.chip}`}>{g.skill}</span>
              </button>
            );
          })}
        </div>

        {/* Active interactive panel */}
        <div
          ref={panelRef}
          className="mx-auto mt-7 max-w-4xl scroll-mt-24 rounded-[2rem] border-2 border-[#CFE1FF] bg-white p-5 shadow-[0_22px_50px_-24px_rgba(15,91,216,0.28)] sm:p-8"
        >
          <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-[#E6F0FF] pb-4">
            <span className="text-2xl">{meta.emoji}</span>
            <span className="font-display text-sm font-black uppercase tracking-wider text-[#0F5BD8]">{meta.title}</span>
            <span className="ml-auto flex flex-wrap items-center gap-2">
              {def && (
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-black text-amber-800">
                  Награда: {def.xp}
                  {def.perfectBonus ? `+${def.perfectBonus}` : ""} XP
                </span>
              )}
              {best !== undefined && def && (def.maxScore ?? 1) > 1 && (
                <span className="rounded-full bg-[#E6FAEE] px-2.5 py-1 text-[11px] font-black text-[#008C3E]">
                  Рекорд: {best}/{def.maxScore}
                </span>
              )}
            </span>
          </div>

          {meta.id === "quiz" && <QuizActivity onComplete={(score) => onRecord("club-quiz", score)} />}
          {meta.id === "password" && <PasswordActivity onGenerate={() => onRecord("club-password")} />}
          {meta.id === "draw" && <DrawingActivity onDrawActivity={() => onRecord("club-draw")} />}
          {meta.id === "fake" && <FakeGame key={key} onFinish={finish("club-fake")} onRestart={() => restart("fake")} />}
          {meta.id === "sort" && <SortGame key={key} onFinish={finish("club-sort")} onRestart={() => restart("sort")} />}
          {meta.id === "memory" && <MemoryGame key={key} onFinish={finish("club-memory")} onRestart={() => restart("memory")} />}
          {meta.id === "words" && <WordsGame key={key} onFinish={finish("club-words")} onRestart={() => restart("words")} />}
          {meta.id === "math" && <MathGame key={key} onFinish={finish("club-math")} onRestart={() => restart("math")} />}
          {meta.id === "english" && <EnglishGame key={key} onFinish={finish("club-english")} onRestart={() => restart("english")} />}
          {meta.id === "cable" && <CableGame key={key} onFinish={finish("club-cable")} onRestart={() => restart("cable")} />}
          {meta.id === "odd" && <OddGame key={key} onFinish={finish("club-odd")} onRestart={() => restart("odd")} />}
        </div>
      </div>
    </section>
  );
}

/* ===========================
   TAB 1: CYBER-HERO QUIZ
   =========================== */
function QuizActivity({ onComplete }: { onComplete: (score: number) => void }) {
  const [step, setStep] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = QUIZ_QUESTIONS[step];
  const answered = selectedIdx !== null;
  const isCorrect = answered && selectedIdx === current.correctIndex;

  const choose = (idx: number) => {
    if (answered) return;
    setSelectedIdx(idx);
    if (idx === current.correctIndex) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playOops();
    }
  };

  const next = () => {
    playPop();
    if (step + 1 < QUIZ_QUESTIONS.length) {
      setStep((s) => s + 1);
      setSelectedIdx(null);
    } else {
      setFinished(true);
      playStar();
      onComplete(score);
    }
  };

  const restart = () => {
    playPop();
    setStep(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const rank =
      score === QUIZ_QUESTIONS.length
        ? { title: "Супер-агент Лугакома!", badge: "🏆", note: "Ни один вирус не проскочит мимо тебя — идеальный результат!" }
        : score >= 4
          ? { title: "Хранитель Wi-Fi!", badge: "🛡️", note: "Отличные знания! Енот Лугаком с радостью возьмёт тебя в команду." }
          : { title: "Юный стажёр Сети!", badge: "🌱", note: "Классное начало! Попробуй ещё раз — теперь ты знаешь все секреты." };

    return (
      <div className="animate-bubble-pop py-4 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-amber-100 text-5xl ring-4 ring-amber-200">
          {rank.badge}
        </div>
        <p className="font-display mt-4 text-sm font-black uppercase tracking-wider text-[#0F5BD8]">
          Результат: {score} из {QUIZ_QUESTIONS.length}
        </p>
        <h3 className="font-display mt-1 text-2xl font-black text-[#0E1B3D] sm:text-3xl">
          {rank.title}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-base font-bold text-[#485C87]">{rank.note}</p>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={restart}
            className="toy-btn toy-blue font-display inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold text-white sm:text-base"
          >
            <RefreshCw className="h-4 w-4" />
            Сыграть ещё раз
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Step dots */}
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-sm font-black text-[#0F5BD8]">
          Вопрос {step + 1} из {QUIZ_QUESTIONS.length}
        </span>
        <div className="flex items-center gap-1.5">
          {QUIZ_QUESTIONS.map((q, i) => (
            <span
              key={q.id}
              className={`h-2.5 rounded-full transition-all ${
                i < step
                  ? "w-6 bg-[#00C853]"
                  : i === step
                    ? "w-8 bg-[#0F5BD8]"
                    : "w-2.5 bg-[#DCEAFF]"
              }`}
            />
          ))}
        </div>
      </div>

      <h3 className="font-display mt-4 text-xl font-black leading-snug text-[#0E1B3D] sm:text-2xl">
        {current.question}
      </h3>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {current.options.map((opt, idx) => {
          const isThis = selectedIdx === idx;
          const isRightOpt = idx === current.correctIndex;
          let style =
            "border-[#D5E6FF] bg-[#F7FAFF] text-[#0E1B3D] hover:border-[#0F5BD8] hover:bg-[#EDF4FF]";
          if (answered) {
            if (isRightOpt) {
              style = "border-[#00B853] bg-[#E7FBEF] text-[#083B1F]";
            } else if (isThis) {
              style = "border-rose-400 bg-rose-50 text-rose-900";
            } else {
              style = "border-slate-200 bg-slate-50 text-slate-400";
            }
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => choose(idx)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left text-[15px] font-extrabold transition-all disabled:cursor-default ${style}`}
            >
              <span>{opt}</span>
              {answered && isRightOpt && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#00A84B]" />
              )}
              {answered && isThis && !isRightOpt && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="animate-bubble-pop mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-[#DCEAFF] bg-[#F4F9FF] p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <img
              src={MASCOT_AVATAR}
              alt="Енот Лугаком"
              className="h-12 w-12 shrink-0 rounded-2xl border-2 border-[#0F5BD8] bg-white object-cover"
            />
            <p className="text-sm font-bold leading-snug text-[#152852]">
              {isCorrect ? current.mascotRight : current.mascotWrong}
            </p>
          </div>
          <button
            type="button"
            onClick={next}
            className="toy-btn toy-green font-display shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-extrabold text-white"
          >
            {step + 1 === QUIZ_QUESTIONS.length ? "Узнать звание!" : "Дальше →"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ===========================
   TAB 2: FUNNY PASSWORD LAB
   =========================== */
function pickRandom<T>(arr: T[], exclude?: T): T {
  if (arr.length <= 1) return arr[0];
  let choice = arr[Math.floor(Math.random() * arr.length)];
  while (choice === exclude) {
    choice = arr[Math.floor(Math.random() * arr.length)];
  }
  return choice;
}

function PasswordActivity({ onGenerate }: { onGenerate: () => void }) {
  const [adj, setAdj] = useState(PASSWORD_ADJECTIVES[0]);
  const [noun, setNoun] = useState(PASSWORD_NOUNS[0]);
  const [num, setNum] = useState(42);
  const [symbol, setSymbol] = useState("!");
  const [withSymbol, setWithSymbol] = useState(true);
  const [spinId, setSpinId] = useState(0);
  const [copied, setCopied] = useState(false);

  const password = `${adj.word}${noun.word}${num}${withSymbol ? symbol : ""}`;

  const spinAll = () => {
    playSpin();
    setAdj((prev) => pickRandom(PASSWORD_ADJECTIVES, prev));
    setNoun((prev) => pickRandom(PASSWORD_NOUNS, prev));
    setNum(Math.floor(10 + Math.random() * 89));
    setSymbol((prev) => pickRandom(PASSWORD_SYMBOLS, prev));
    setSpinId((id) => id + 1);
    setCopied(false);
    onGenerate();
  };

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      playSuccess();
      onGenerate();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      playPop();
    }
  };

  return (
    <div className="text-center">
      <p className="text-sm font-bold text-[#4B5F8B]">
        По мотивам 1-й серии «Пароль-невидимка» — крути барабаны и собери пароль, который легко представить в голове, но невозможно взломать!
      </p>

      {/* 3 interactive spinning word reels */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => {
            playSpin();
            setAdj((p) => pickRandom(PASSWORD_ADJECTIVES, p));
            setSpinId((id) => id + 1);
            onGenerate();
          }}
          className="cursor-pointer rounded-3xl border-2 border-[#CBE0FF] bg-[#F1F7FF] p-5 transition-colors hover:border-[#0F5BD8]"
        >
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F5BD8]">
            Какой?
          </span>
          <div key={`a-${adj.word}-${spinId}`} className="animate-reel mt-2">
            <span className="text-3xl">{adj.emoji}</span>
            <p className="font-display mt-1 text-xl font-black text-[#0E1B3D]">{adj.word}</p>
          </div>
          <span className="mt-2 inline-block text-[11px] font-bold text-[#6178A6]">
            Нажми, чтобы сменить
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSpin();
            setNoun((p) => pickRandom(PASSWORD_NOUNS, p));
            setSpinId((id) => id + 1);
            onGenerate();
          }}
          className="cursor-pointer rounded-3xl border-2 border-[#C2EED5] bg-[#EEFCF4] p-5 transition-colors hover:border-[#00B853]"
        >
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#008C3E]">
            Кто или что?
          </span>
          <div key={`n-${noun.word}-${spinId}`} className="animate-reel mt-2">
            <span className="text-3xl">{noun.emoji}</span>
            <p className="font-display mt-1 text-xl font-black text-[#0E1B3D]">{noun.word}</p>
          </div>
          <span className="mt-2 inline-block text-[11px] font-bold text-[#4B7B60]">
            Нажми, чтобы сменить
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSpin();
            setNum(Math.floor(10 + Math.random() * 89));
            setSymbol((p) => pickRandom(PASSWORD_SYMBOLS, p));
            setSpinId((id) => id + 1);
            onGenerate();
          }}
          className="cursor-pointer rounded-3xl border-2 border-amber-200 bg-[#FFF9E2] p-5 transition-colors hover:border-amber-400"
        >
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
            Секретный код
          </span>
          <div key={`c-${num}-${symbol}-${spinId}`} className="animate-reel mt-2">
            <span className="text-3xl">🔐</span>
            <p className="font-display mt-1 text-xl font-black text-[#0E1B3D] tabular-nums">
              {num}
              {withSymbol ? symbol : ""}
            </p>
          </div>
          <span className="mt-2 inline-block text-[11px] font-bold text-amber-800/75">
            Нажми, чтобы сменить
          </span>
        </button>
      </div>

      {/* Assembled password pill */}
      <div className="mt-6 rounded-3xl bg-[#0E1B3D] px-5 py-5 text-white">
        <p className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
          Твой пароль-смешилка ({password.length} символов)
        </p>
        <p className="font-display mt-1.5 break-all text-2xl font-black tracking-wide text-[#5EF09E] sm:text-3xl">
          {password}
        </p>
        <div className="mx-auto mt-3 flex max-w-md items-center gap-3">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00C853] to-[#FFB800] transition-all duration-300"
              style={{ width: withSymbol ? "100%" : "82%" }}
            />
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            {withSymbol ? "Супер-щит!" : "Очень крепкий"}
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={spinAll}
          className="toy-btn toy-amber font-display inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3.5 text-sm font-black text-[#2C1B00] sm:text-base"
        >
          <Dices className="h-5 w-5" />
          Крутить всё!
        </button>

        <button
          type="button"
          onClick={copyPassword}
          className="toy-btn toy-blue font-display inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white sm:text-base"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Скопировано!" : "Скопировать"}
        </button>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#DCEAFF] bg-[#F7FAFF] px-4 py-2.5 text-xs font-extrabold text-[#1E3566]">
          <input
            type="checkbox"
            checked={withSymbol}
            onChange={(e) => {
              playPop();
              setWithSymbol(e.target.checked);
            }}
            className="h-4 w-4 accent-[#0F5BD8]"
          />
          Спецсимвол ({symbol})
        </label>
      </div>
    </div>
  );
}

/* ===========================
   TAB 3: KIDS DRAWING BOARD
   =========================== */
const CANVAS_W = 960;
const CANVAS_H = 540;

function DrawingActivity({ onDrawActivity }: { onDrawActivity: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<string[]>([]);
  const unlockedRef = useRef(false);

  const [color, setColor] = useState(BRUSH_COLORS[0].hex);
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].value);
  const [tool, setTool] = useState<"brush" | "eraser" | "stamp">("brush");
  const [activeStamp, setActiveStamp] = useState(STAMPS[0]);
  const [template, setTemplate] = useState<TemplateId>("lightning");
  const [canUndo, setCanUndo] = useState(false);

  const pushSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    historyRef.current = [...historyRef.current.slice(-14), canvas.toDataURL()];
    setCanUndo(historyRef.current.length > 1);
  }, []);

  const resetWithTemplate = useCallback(
    (tpl: TemplateId) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      drawTemplateOnCanvas(ctx, CANVAS_W, CANVAS_H, tpl);
      historyRef.current = [canvas.toDataURL()];
      setCanUndo(false);
    },
    []
  );

  useEffect(() => {
    resetWithTemplate("lightning");
  }, [resetWithTemplate]);

  const markDrawn = () => {
    if (!unlockedRef.current) {
      unlockedRef.current = true;
      onDrawActivity();
    }
  };

  const getCoords = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCoords(e);

    if (tool === "stamp") {
      playPop();
      ctx.save();
      ctx.font = "56px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(activeStamp, pt.x, pt.y);
      ctx.restore();
      pushSnapshot();
      markDrawn();
      return;
    }

    drawingRef.current = true;
    lastPointRef.current = pt;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, (tool === "eraser" ? brushSize * 1.4 : brushSize) / 2, 0, Math.PI * 2);
    ctx.fillStyle = tool === "eraser" ? "#FFFFFF" : color;
    ctx.fill();
    markDrawn();
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || tool === "stamp") return;
    const ctx = canvasRef.current?.getContext("2d");
    const prev = lastPointRef.current;
    if (!ctx || !prev) return;
    const pt = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = tool === "eraser" ? "#FFFFFF" : color;
    ctx.lineWidth = tool === "eraser" ? brushSize * 1.4 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    pushSnapshot();
  };

  const handleUndo = () => {
    if (historyRef.current.length <= 1) return;
    playPop();
    const nextHistory = historyRef.current.slice(0, -1);
    historyRef.current = nextHistory;
    setCanUndo(nextHistory.length > 1);
    const img = new Image();
    img.onload = () => {
      const ctx = canvasRef.current?.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.drawImage(img, 0, 0);
      }
    };
    img.src = nextHistory[nextHistory.length - 1];
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playSuccess();
    markDrawn();
    const link = document.createElement("a");
    link.download = "lugacom-kids-art.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div>
      {/* Template selector + actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                playPop();
                setTemplate(tpl.id);
                resetWithTemplate(tpl.id);
              }}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors ${
                template === tpl.id
                  ? "bg-[#0F5BD8] text-white"
                  : "bg-[#F2F7FF] text-[#2B4374] hover:bg-[#E2EEFF]"
              }`}
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#DCEAFF] px-3 py-1.5 text-xs font-extrabold text-[#233768] hover:border-[#0F5BD8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Назад
          </button>
          <button
            type="button"
            onClick={() => {
              playPop();
              resetWithTemplate(template);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#DCEAFF] px-3 py-1.5 text-xs font-extrabold text-rose-600 hover:border-rose-300 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Очистить
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="toy-btn toy-green font-display inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold text-white"
          >
            <Download className="h-3.5 w-3.5" />
            Сохранить PNG
          </button>
        </div>
      </div>

      {/* Canvas frame */}
      <div className="mt-4 overflow-hidden rounded-3xl border-4 border-[#CFE1FF] bg-white shadow-inner">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block aspect-video w-full cursor-crosshair touch-none"
        />
      </div>

      {/* Palette + size + stamps toolbar */}
      <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[#F5F9FF] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {BRUSH_COLORS.map((swatch) => {
            const active = tool === "brush" && color === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                aria-label={swatch.name}
                title={swatch.name}
                onClick={() => {
                  playPop();
                  setColor(swatch.hex);
                  setTool("brush");
                }}
                style={{ backgroundColor: swatch.hex }}
                className={`h-8 w-8 cursor-pointer rounded-full border-2 transition-transform ${
                  active ? "scale-115 border-[#0E1B3D] ring-2 ring-white" : "border-white shadow-sm hover:scale-105"
                }`}
              />
            );
          })}

          <button
            type="button"
            onClick={() => {
              playPop();
              setTool("eraser");
            }}
            title="Ластик"
            className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-extrabold transition-colors ${
              tool === "eraser"
                ? "bg-[#0E1B3D] text-white"
                : "bg-white text-[#233768] ring-1 ring-[#CFE1FF]"
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            Ластик
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-[#D6E6FF]">
            {BRUSH_SIZES.map((s) => (
              <button
                key={s.value}
                type="button"
                title={s.label}
                onClick={() => {
                  playPop();
                  setBrushSize(s.value);
                  if (tool === "stamp") setTool("brush");
                }}
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full ${
                  tool !== "stamp" && brushSize === s.value ? "bg-[#EAF2FF]" : "hover:bg-slate-50"
                }`}
              >
                <span
                  className="rounded-full bg-[#0E1B3D]"
                  style={{ width: Math.min(16, s.value), height: Math.min(16, s.value) }}
                />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-full bg-white px-2 py-1 ring-1 ring-[#D6E6FF]">
            <Sparkles className="mr-0.5 h-3.5 w-3.5 text-amber-500" />
            {STAMPS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  playPop();
                  setActiveStamp(st);
                  setTool("stamp");
                }}
                title={`Штамп ${st}`}
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-base transition-transform ${
                  tool === "stamp" && activeStamp === st
                    ? "scale-115 bg-amber-100 ring-2 ring-amber-400"
                    : "hover:scale-110"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
