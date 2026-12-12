"use client";

import { RefreshCw } from "lucide-react";
import { ACTIVITY_MAP } from "@/lib/catalog";
import { MASCOT_AVATAR } from "../../data/portalData";
import { playPop } from "../../utils/sounds";

export interface MiniGameProps {
  /** Called once when the round is over. */
  onFinish: (score: number, max: number) => void;
  onRestart: () => void;
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickRandom<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

export function MascotNote({ text, tone = "info" }: { text: string; tone?: "info" | "good" | "bad" }) {
  const styles =
    tone === "good"
      ? "border-[#BDEBD0] bg-[#EEFCF4]"
      : tone === "bad"
        ? "border-rose-200 bg-rose-50"
        : "border-[#DCEAFF] bg-[#F4F9FF]";
  return (
    <div className={`animate-bubble-pop flex items-start gap-3 rounded-2xl border-2 p-3.5 ${styles}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={MASCOT_AVATAR}
        alt="Енот Лугаком"
        className="h-11 w-11 shrink-0 rounded-2xl border-2 border-[#0F5BD8] bg-white object-cover"
      />
      <p className="text-sm font-bold leading-snug text-[#152852]">{text}</p>
    </div>
  );
}

export function GameHeader({ title, hint, current, total }: { title: string; hint?: string; current?: number; total?: number }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl font-black text-[#0E1B3D] sm:text-2xl">{title}</h3>
        {typeof current === "number" && typeof total === "number" && (
          <div className="flex items-center gap-1.5" aria-label={`Шаг ${Math.min(current + 1, total)} из ${total}`}>
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                className={`h-2.5 rounded-full transition-all ${
                  i < current ? "w-5 bg-[#00C853]" : i === current ? "w-7 bg-[#0F5BD8]" : "w-2.5 bg-[#DCEAFF]"
                }`}
              />
            ))}
          </div>
        )}
      </div>
      {hint && <p className="mt-1 text-sm font-bold text-[#4B5F8B]">{hint}</p>}
    </div>
  );
}

export function ResultCard({
  activityId,
  score,
  max,
  onRestart,
  extra,
}: {
  activityId: string;
  score: number;
  max: number;
  onRestart: () => void;
  extra?: string;
}) {
  const def = ACTIVITY_MAP[activityId];
  const need = Math.ceil((def?.passRatio ?? 0) * max);
  const passed = score >= need;
  const ratio = max ? score / max : 0;
  const rank =
    ratio >= 0.99
      ? { badge: "🏆", title: "Идеально! Ни одной ошибки!", note: "Лугаком гордится тобой — максимум баллов!" }
      : ratio >= 0.75
        ? { badge: "🌟", title: "Отличный результат!", note: "Ещё чуть-чуть — и получится идеально." }
        : passed
          ? { badge: "👍", title: "Хорошая работа!", note: "Попробуй ещё раз — можно набрать больше." }
          : { badge: "🌱", title: "Хорошее начало!", note: `Чтобы получить опыт и звёздочку, нужно набрать хотя бы ${need}. Попробуй ещё раз!` };

  return (
    <div className="animate-bubble-pop py-4 text-center">
      <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-amber-100 text-5xl ring-4 ring-amber-200">
        {rank.badge}
      </div>
      <p className="font-display mt-4 text-sm font-black uppercase tracking-wider text-[#0F5BD8]">
        Результат: {score} из {max}
      </p>
      <h3 className="font-display mt-1 text-2xl font-black text-[#0E1B3D] sm:text-3xl">{rank.title}</h3>
      <p className="mx-auto mt-2 max-w-md text-base font-bold text-[#485C87]">{rank.note}</p>
      {extra && <p className="mt-1 text-sm font-bold text-[#6178A6]">{extra}</p>}
      <p
        className={`mx-auto mt-3 inline-flex rounded-full px-3.5 py-1.5 text-xs font-extrabold ${
          passed ? "bg-[#E6FAEE] text-[#008C3E]" : "bg-slate-100 text-slate-600"
        }`}
      >
        {passed ? "✅ Засчитано: опыт и звёздочки начислены" : "Пока не засчитано"}
      </p>
      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => {
            playPop();
            onRestart();
          }}
          className="toy-btn toy-blue font-display inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold text-white sm:text-base"
        >
          <RefreshCw className="h-4 w-4" />
          Сыграть ещё раз
        </button>
      </div>
    </div>
  );
}

export function NextButton({ onClick, last }: { onClick: () => void; last?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="toy-btn toy-green font-display shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-extrabold text-white"
    >
      {last ? "Узнать результат!" : "Дальше →"}
    </button>
  );
}
