"use client";

import { HeartHandshake, KeyRound, MousePointerClick, UserRoundX } from "lucide-react";
import { SAFETY_RULES } from "../data/portalData";

const TONE_MAP = {
  blue: {
    card: "border-[#CFE1FF] bg-[#F3F8FF]",
    iconWrap: "bg-[#0F5BD8] text-white",
    num: "text-[#0F5BD8]",
    Icon: KeyRound,
  },
  green: {
    card: "border-[#C2EED5] bg-[#EEFCF4]",
    iconWrap: "bg-[#00B853] text-white",
    num: "text-[#008C3E]",
    Icon: UserRoundX,
  },
  amber: {
    card: "border-amber-200 bg-[#FFF9E3]",
    iconWrap: "bg-[#FFB800] text-[#2C1A00]",
    num: "text-amber-700",
    Icon: MousePointerClick,
  },
  coral: {
    card: "border-rose-200 bg-[#FFF3F3]",
    iconWrap: "bg-[#FF5C5C] text-white",
    num: "text-rose-600",
    Icon: HeartHandshake,
  },
};

export function SafetyRules() {
  return (
    <section aria-label="Правила дружбы с Интернетом" className="bg-white py-14 sm:py-18">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="font-display text-xs font-black uppercase tracking-wider text-[#009443]">
              Памятка от енота Лугакома
            </span>
            <h2 className="font-display mt-1 text-2xl font-black text-[#0E1B3D] sm:text-3xl">
              4 правила дружбы с Интернетом
            </h2>
          </div>
          <p className="text-sm font-bold text-[#526692]">
            Запомни сам и расскажи младшим друзьям!
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SAFETY_RULES.map((rule) => {
            const style = TONE_MAP[rule.tone];
            const Icon = style.Icon;
            return (
              <div
                key={rule.num}
                className={`rounded-3xl border-2 p-5 transition-transform duration-200 hover:-translate-y-0.5 ${style.card}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm ${style.iconWrap}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                  <span className={`font-display text-sm font-black ${style.num}`}>
                    #{rule.num}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-lg font-extrabold leading-snug text-[#0E1B3D]">
                  {rule.title}
                </h3>
                <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#425580]">
                  {rule.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
