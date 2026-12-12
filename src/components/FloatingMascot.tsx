"use client";

import { useState } from "react";
import { RefreshCw, X } from "lucide-react";
import { MASCOT_AVATAR, MASCOT_QUICK_TIPS } from "../data/portalData";
import { playBoop, playPop } from "../utils/sounds";

interface FloatingMascotProps {
  hidden: boolean;
}

export function FloatingMascot({ hidden }: FloatingMascotProps) {
  const [open, setOpen] = useState(false);
  const [tipIdx, setTipIdx] = useState(0);

  if (hidden) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      {open && (
        <div className="animate-bubble-pop w-[290px] rounded-3xl border-2 border-[#BBD6FF] bg-white p-4 shadow-[0_18px_40px_-14px_rgba(14,27,61,0.34)] sm:w-[310px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-xs font-black uppercase tracking-wider text-[#0F5BD8]">
              Совет от Лугакома
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Свернуть подсказку"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#546894] hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2 text-sm font-bold leading-snug text-[#162752]">
            {MASCOT_QUICK_TIPS[tipIdx]}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6F0FF] pt-3">
            <div className="flex gap-1.5">
              <a
                href="#cartoons"
                onClick={() => {
                  playPop();
                  setOpen(false);
                }}
                className="rounded-full bg-[#EAF2FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0F5BD8] hover:bg-[#D8E8FF]"
              >
                Мульт
              </a>
              <a
                href="#games"
                onClick={() => {
                  playPop();
                  setOpen(false);
                }}
                className="rounded-full bg-[#E6FAEE] px-2.5 py-1 text-[11px] font-extrabold text-[#008C3E] hover:bg-[#CEF4DD]"
              >
                Игра
              </a>
              <a
                href="#club"
                onClick={() => {
                  playPop();
                  setOpen(false);
                }}
                className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-800 hover:bg-amber-200"
              >
                Клуб
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                playBoop();
                setTipIdx((prev) => (prev + 1) % MASCOT_QUICK_TIPS.length);
              }}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-black text-[#0F5BD8] hover:underline"
            >
              <RefreshCw className="h-3 w-3" />
              Ещё
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          playBoop();
          setOpen((prev) => !prev);
        }}
        aria-label="Спросить совет у енота Лугакома"
        title="Совет от енота Лугакома"
        className="group relative flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#1B70F5] to-[#00B853] shadow-[0_10px_28px_-6px_rgba(15,91,216,0.55)] transition-transform duration-200 hover:scale-108 active:scale-95"
      >
        <img
          src={MASCOT_AVATAR}
          alt="Лугаком"
          className="h-full w-full rounded-full object-cover"
        />
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#FFB800] text-[10px] font-black text-[#2C1A00]">
            ?
          </span>
        )}
      </button>
    </div>
  );
}
