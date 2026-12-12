"use client";

import { ShieldCheck } from "lucide-react";
import { MASCOT_HERO } from "../data/portalData";
import { LugacomLogo } from "./LugacomLogo";

interface FooterProps {
  onOpenParents: () => void;
}

export function Footer({ onOpenParents }: FooterProps) {
  return (
    <footer className="bg-white px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#0E1B3D] px-6 py-9 text-white sm:px-10">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-4 text-center md:text-left">
            <img
              src={MASCOT_HERO}
              alt="Енот Лугаком"
              className="hidden h-28 w-auto shrink-0 object-contain drop-shadow-lg sm:block"
            />
            <div>
              <div className="flex items-center justify-center gap-2.5 md:justify-start">
                <LugacomLogo className="h-9 w-9" />
                <span className="font-display text-xl font-black tracking-tight">
                  ЛУГАКОМ ДЕТЯМ
                </span>
              </div>
              <p className="mt-1.5 max-w-md text-sm font-semibold text-sky-200/85">
                Добрый развлекательный портал с мультсериалом, браузерными играми и клубом юных знатоков Интернета.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-sm font-extrabold text-white/90">
            <a href="#cartoons" className="hover:text-[#5EF09E]">
              Мультсериал
            </a>
            <a href="#games" className="hover:text-[#5EF09E]">
              Игры
            </a>
            <a href="#club" className="hover:text-[#5EF09E]">
              Клуб
            </a>
            <a href="#progress" className="hover:text-[#5EF09E]">
              Звёзды и рейтинг
            </a>
            <button
              type="button"
              onClick={onOpenParents}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sky-200 hover:text-white"
            >
              <ShieldCheck className="h-4 w-4 text-[#00C853]" />
              Родителям
            </button>
          </div>
        </div>

        <div className="mt-7 flex flex-col items-center justify-between gap-2 border-t border-white/12 pt-5 text-xs font-semibold text-sky-200/65 sm:flex-row">
          <span>© {new Date().getFullYear()} ЛУГАКОМ ДЕТЯМ. Создано с заботой для юных зрителей.</span>
          <span className="text-center text-sky-200/80">
            Данные не хранятся на сервере — весь прогресс остаётся в браузере
          </span>
          <span>6+ • Безопасный семейный досуг</span>
        </div>
      </div>
    </footer>
  );
}
