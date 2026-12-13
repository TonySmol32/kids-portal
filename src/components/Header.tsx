"use client";

import { useState } from "react";
import { Film, Gamepad2, Menu, ShieldCheck, Sparkles, Star, Trophy, Volume2, VolumeX, X } from "lucide-react";
import { LugacomLogo } from "./LugacomLogo";
import { playPop } from "../utils/sounds";

interface HeaderProps {
  starCount: number;
  totalStars: number;
  level: number;
  muted: boolean;
  onToggleMute: () => void;
  onOpenPassport: () => void;
  onOpenParents: () => void;
}

const NAV_ITEMS = [
  { href: "#cartoons", label: "Мультсериал", icon: Film, activeClass: "hover:bg-blue-50 hover:text-[#0F5BD8]" },
  { href: "#games", label: "Игры", icon: Gamepad2, activeClass: "hover:bg-emerald-50 hover:text-[#009944]" },
  { href: "#club", label: "Клуб", icon: Sparkles, activeClass: "hover:bg-amber-50 hover:text-amber-700" },
  { href: "#progress", label: "Рейтинг", icon: Trophy, activeClass: "hover:bg-rose-50 hover:text-rose-600" },
];

export function Header({
  starCount,
  totalStars,
  level,
  muted,
  onToggleMute,
  onOpenPassport,
  onOpenParents,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#DCEAFF]/90 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          onClick={() => playPop()}
          className="group flex shrink-0 items-center gap-2.5 focus:outline-none"
        >
          <LugacomLogo className="h-10 w-10 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3 sm:h-11 sm:w-11" />
          <div className="leading-none">
            <span className="font-display block text-[17px] font-black tracking-tight text-[#0E1B3D] sm:text-[19px]">
              ЛУГАКОМ
            </span>
            <span className="font-display mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#E8F8EE] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#009242]">
              ДЕТЯМ
            </span>
          </div>
        </a>

        {/* Primary desktop navigation */}
        <nav aria-label="Основное меню" className="hidden items-center gap-1.5 md:flex">
          {NAV_ITEMS.map(({ href, label, icon: Icon, activeClass }) => (
            <a
              key={href}
              href={href}
              onClick={() => playPop()}
              className={`font-display inline-flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-bold text-[#1B2B52] transition-colors ${activeClass}`}
            >
              <Icon className="h-4 w-4" strokeWidth={2.5} />
              {label}
            </a>
          ))}
        </nav>

        {/* Right utility actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playPop();
              onOpenPassport();
            }}
            title="Открыть паспорт звёздочек"
            className="toy-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-amber-300 bg-[#FFF7D6] px-3 py-1.5 text-sm font-black text-[#8F5B00] shadow-[0_3px_0_#F2C94C] sm:px-3.5"
          >
            <Star className="h-4 w-4 fill-[#FFB800] text-[#D98E00]" />
            <span className="font-display tabular-nums">
              {starCount}/{totalStars}
            </span>
            <span className="font-display rounded-full bg-[#FFB800] px-1.5 py-px text-[11px] font-black text-[#2C1A00]">
              Ур.{level}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Включить звуки портала" : "Выключить звуки портала"}
            title={muted ? "Включить звуки" : "Выключить звуки"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#DCEAFF] bg-white text-[#233768] transition-colors hover:border-[#0F5BD8] hover:text-[#0F5BD8]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              playPop();
              onOpenParents();
            }}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-extrabold text-[#50638F] transition-colors hover:bg-slate-100 hover:text-[#0E1B3D] lg:inline-flex"
          >
            <ShieldCheck className="h-4 w-4 text-[#00A64B]" />
            Родителям
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Открыть меню"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#DCEAFF] bg-white text-[#0E1B3D] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileOpen && (
        <div className="border-t-2 border-[#DCEAFF] bg-white px-4 pb-4 pt-3 md:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <a
                key={href}
                href={href}
                onClick={() => {
                  playPop();
                  setMobileOpen(false);
                }}
                className="font-display flex items-center gap-3 rounded-2xl bg-[#F5F9FF] px-4 py-3 text-base font-bold text-[#0E1B3D] active:bg-blue-100"
              >
                <Icon className="h-5 w-5 text-[#0F5BD8]" />
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                playPop();
                setMobileOpen(false);
                onOpenParents();
              }}
              className="flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-extrabold text-[#4B5F8B]"
            >
              <ShieldCheck className="h-5 w-5 text-[#00A64B]" />
              Уголок для родителей
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
