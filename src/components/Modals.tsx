"use client";

import { useEffect } from "react";
import { Check, RotateCcw, ShieldCheck, Star, Trophy, X } from "lucide-react";
import { STARS, STAR_BONUS_XP } from "@/lib/catalog";
import { useProgress } from "@/hooks/ProgressProvider";
import { MASCOT_AVATAR } from "../data/portalData";
import { playPop } from "../utils/sounds";

interface PassportModalProps {
  open: boolean;
  onClose: () => void;
  onOpenProgress: () => void;
}

export function PassportModal({ open, onClose, onOpenProgress }: PassportModalProps) {
  const { summary, level, nickname, avatar, rank } = useProgress();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const unlocked = summary.stars;
  const pct = Math.round((unlocked.length / STARS.length) * 100);
  const allDone = unlocked.length === STARS.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="passport-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09122B]/70 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-bubble-pop relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border-4 border-white bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть паспорт"
          className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-[#0E1B3D] hover:bg-slate-200"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3.5 pr-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MASCOT_AVATAR}
            alt="Енот Лугаком"
            className="h-14 w-14 rounded-2xl border-2 border-[#FFB800] bg-[#EEF5FF] object-cover"
          />
          <div className="min-w-0">
            <h3 id="passport-title" className="font-display text-xl font-black text-[#0E1B3D]">
              Паспорт друга Лугакома
            </h3>
            <p className="truncate text-sm font-bold text-[#4B5F8B]">
              {avatar} {nickname}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-[#FFF7D6] p-2.5 ring-1 ring-amber-200">
            <p className="font-display text-xl font-black text-[#8F5B00]">{level.level}</p>
            <p className="text-[11px] font-extrabold text-[#7C4E00]">уровень</p>
          </div>
          <div className="rounded-2xl bg-[#EEF5FF] p-2.5 ring-1 ring-[#D4E5FF]">
            <p className="font-display text-xl font-black text-[#0F5BD8]">{summary.xp}</p>
            <p className="text-[11px] font-extrabold text-[#3F5682]">опыта XP</p>
          </div>
          <div className="rounded-2xl bg-[#EEFCF4] p-2.5 ring-1 ring-[#CDEFD9]">
            <p className="font-display text-xl font-black text-[#009443]">{rank?.all ? `#${rank.all}` : "—"}</p>
            <p className="text-[11px] font-extrabold text-[#3F6B54]">в рейтинге</p>
          </div>
        </div>

        <p className="mt-3 text-sm font-extrabold text-[#1B2B52]">
          {level.emoji} {level.title}
        </p>
        <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#EAF2FF]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0F5BD8] via-[#00C853] to-[#FFB800] transition-all duration-500"
            style={{ width: `${Math.max(4, level.pct)}%` }}
          />
        </div>
        <p className="mt-1 text-xs font-bold text-[#5A6E98]">
          {level.isMax ? "Максимальный уровень!" : `До уровня ${level.level + 1} ещё ${level.xpNeeded - level.xpIntoLevel} XP`}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-sm font-bold text-[#4B5F8B]">
            Собрано звёздочек: {unlocked.length} из {STARS.length}
          </p>
          <span className="text-xs font-black text-[#B87C00]">+{STAR_BONUS_XP} XP за каждую</span>
        </div>
        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EAF2FF]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FFB800] to-[#FF8A1F] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        {allDone && (
          <div className="mt-4 rounded-2xl border-2 border-amber-300 bg-[#FFF7D6] p-3.5 text-center text-sm font-black text-[#7C4E00]">
            🎉 Ура! Ты собрал все звёздочки и стал Почётным Другом Лугакома!
          </div>
        )}

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {STARS.map((item) => {
            const done = unlocked.includes(item.id);
            return (
              <a
                key={item.id}
                href={`#${item.sectionId}`}
                onClick={() => {
                  playPop();
                  onClose();
                }}
                className={`flex items-start gap-2.5 rounded-2xl border-2 p-2.5 transition-transform hover:-translate-y-0.5 ${
                  done ? item.color : "border-dashed border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                <span className={`text-xl leading-none ${done ? "" : "opacity-50 grayscale"}`}>{item.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display truncate text-[13px] font-extrabold">{item.title}</span>
                    {done ? <Check className="h-4 w-4 shrink-0" /> : <Star className="h-3.5 w-3.5 shrink-0 opacity-50" />}
                  </div>
                  <p className="mt-0.5 text-[11px] font-bold leading-snug opacity-85">{item.desc}</p>
                </div>
              </a>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            playPop();
            onClose();
            onOpenProgress();
          }}
          className="toy-btn toy-blue font-display mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white"
        >
          <Trophy className="h-4 w-4" />
          Мой уровень и таблица лидеров
        </button>
      </div>
    </div>
  );
}

interface ParentsModalProps {
  open: boolean;
  onClose: () => void;
  onResetProgress: () => void;
}

export function ParentsModal({ open, onClose, onResetProgress }: ParentsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="parents-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09122B]/70 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-bubble-pop relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border-4 border-white bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно"
          className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-[#0E1B3D] hover:bg-slate-200"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E7FBEF] text-[#009443]">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <h3 id="parents-title" className="font-display text-xl font-black text-[#0E1B3D]">
              Уголок для родителей
            </h3>
            <p className="text-xs font-bold text-[#536794]">О безопасности портала ЛУГАКОМ ДЕТЯМ</p>
          </div>
        </div>

        <ul className="mt-5 space-y-2.5 text-sm font-semibold leading-relaxed text-[#2F416B]">
          <li className="rounded-2xl bg-[#F5F9FF] p-3.5">
            <strong className="font-extrabold text-[#0E1B3D]">Без рекламы и регистрации:</strong> ребёнок может смотреть
            серию и играть без создания аккаунта, всплывающих окон и чатов с незнакомцами.
          </li>
          <li className="rounded-2xl bg-[#F5F9FF] p-3.5">
            <strong className="font-extrabold text-[#0E1B3D]">Обучение через игру:</strong> мультфильм, тест
            «Кибер-герой» и 11 мини-игр клуба тренируют цифровую безопасность, память, логику, математику и английский.
          </li>
          <li className="rounded-2xl bg-[#F5F9FF] p-3.5">
            <strong className="font-extrabold text-[#0E1B3D]">Прогресс и таблица лидеров:</strong> результаты, звёздочки
            и место в рейтинге сохраняются в localStorage браузера. Таблица лидеров собирается локально: в ней есть
            демо-персонажи мультика и достижения этого устройства. Ник собирается только из готовых слов (например
            «ПрыгучийЕнот42»), его нельзя ввести вручную.
          </li>
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => {
              playPop();
              onResetProgress();
              onClose();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Сбросить прогресс и профиль
          </button>
        </div>
      </div>
    </div>
  );
}
