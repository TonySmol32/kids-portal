"use client";

import { useState, type CSSProperties } from "react";
import { Clapperboard, Gamepad2, Sparkles, Star } from "lucide-react";
import { MASCOT_HERO, MASCOT_HERO_PHRASES } from "../data/portalData";
import { PLAYABLE_GAMES } from "../data/playableGames";
import { playBoop, playPop } from "../utils/sounds";

/** Сколько игр запускается прямо в браузере: главная + новые. */
const PLAYABLE_TOTAL = PLAYABLE_GAMES.length + 1;
const COUNT_WORDS = [
  "",
  "одну",
  "две",
  "три",
  "четыре",
  "пять",
  "шесть",
  "семь",
  "восемь",
  "девять",
  "десять",
  "одиннадцать",
  "двенадцать",
];
const GAME_WORD = COUNT_WORDS[PLAYABLE_TOTAL] ?? String(PLAYABLE_TOTAL);
const GAME_NOUN =
  PLAYABLE_TOTAL % 10 >= 2 &&
  PLAYABLE_TOTAL % 10 <= 4 &&
  (PLAYABLE_TOTAL % 100 < 12 || PLAYABLE_TOTAL % 100 > 14)
    ? "браузерные игры"
    : "браузерных игр";

interface HeroProps {
  onWatchNow: () => void;
  onPlayNow: () => void;
  onGreetMascot: () => void;
}

const SPARKS = [
  { id: 1, char: "⭐", tx: "-70px", ty: "-68px" },
  { id: 2, char: "⚡", tx: "74px", ty: "-60px" },
  { id: 3, char: "💚", tx: "-82px", ty: "6px" },
  { id: 4, char: "✨", tx: "86px", ty: "18px" },
  { id: 5, char: "🎮", tx: "4px", ty: "-92px" },
];

export function Hero({ onWatchNow, onPlayNow, onGreetMascot }: HeroProps) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [booping, setBooping] = useState(false);
  const [sparkKey, setSparkKey] = useState(0);

  const handleBoop = () => {
    playBoop();
    onGreetMascot();
    setPhraseIdx((prev) => (prev + 1) % MASCOT_HERO_PHRASES.length);
    setBooping(false);
    setSparkKey((prev) => prev + 1);
    requestAnimationFrame(() => setBooping(true));
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#F3F8FF] pb-10 pt-8 sm:pb-14 sm:pt-10 lg:pb-16 lg:pt-12"
    >
      {/* Playful background blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-16 h-72 w-72 rounded-full bg-[#D7E8FF] opacity-80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-60px] top-10 h-80 w-80 rounded-full bg-[#CFF5DD] opacity-80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-1/3 h-40 w-40 rounded-full bg-[#FFF0B8] opacity-70 blur-2xl"
      />

      {/* Decorative floating shapes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute left-[8%] top-[18%] text-2xl opacity-30 sm:text-3xl">✦</span>
        <span className="absolute left-[46%] top-[10%] text-xl text-[#00C853] opacity-25">●</span>
        <span className="absolute right-[10%] top-[16%] text-2xl text-[#FFB800] opacity-35">★</span>
        <span className="absolute bottom-[18%] left-[12%] text-xl text-[#0F5BD8] opacity-20">◆</span>
        <span className="absolute bottom-[22%] right-[42%] text-2xl text-[#00C853] opacity-20">✦</span>
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:px-8">
        {/* Left: welcome copy */}
        <div className="text-center lg:col-span-6 lg:text-left">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border-2 border-[#CBE0FF] bg-white/90 px-4 py-1.5 text-xs font-extrabold tracking-wide text-[#0F5BD8] shadow-sm sm:text-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-[#00C853]" />
            Добро пожаловать в детский портал Лугакома
          </div>

          <h1 className="font-display text-[2.1rem] font-black leading-[1.07] tracking-tight text-[#0E1B3D] sm:text-5xl lg:text-[56px]">
            Смотри, играй и{" "}
            <span className="relative inline-block text-[#0F5BD8]">
              узнавай новое
              <svg
                aria-hidden="true"
                viewBox="0 0 320 14"
                className="absolute -bottom-1 left-0 w-full text-[#00C853]"
                fill="none"
              >
                <path
                  d="M4 10C78 2.5 232 2.5 316 9.5"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base font-bold leading-relaxed text-[#3F5682] sm:text-lg lg:mx-0">
            <span className="text-[#0F5BD8]">ЛУГАКОМ ДЕТЯМ</span> — место, где енот Лугаком
            уже приготовил мультсериал, музыкальный клип и {GAME_WORD} {GAME_NOUN}. Выбирай приключение!
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <button
              type="button"
              onClick={() => {
                playPop();
                onWatchNow();
              }}
              className="toy-btn toy-blue font-display inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 py-4 text-base font-extrabold text-white sm:w-auto"
            >
              <Clapperboard className="h-5 w-5" />
              Смотреть мультфильм
            </button>

            <button
              type="button"
              onClick={() => {
                playPop();
                onPlayNow();
              }}
              className="toy-btn toy-green font-display inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 py-4 text-base font-extrabold text-white sm:w-auto"
            >
              <Gamepad2 className="h-5 w-5" />
              Играть в игру
            </button>
          </div>

          {/* Portal highlights */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-extrabold text-[#1F3768] shadow-sm ring-1 ring-[#D8E8FF]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF2FF] text-[#0F5BD8]">
                <Clapperboard className="h-3.5 w-3.5" />
              </span>
              Серия и клип уже вышли
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-extrabold text-[#1F3768] shadow-sm ring-1 ring-[#D4F0DF]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8FAEF] text-[#00A64B]">
                <Gamepad2 className="h-3.5 w-3.5" />
              </span>
              4 игры прямо в браузере
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-extrabold text-[#1F3768] shadow-sm ring-1 ring-amber-200">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-400" />
              </span>
              Тесты и рисовалка
            </span>
          </div>
        </div>

        {/* Right: mascot stage */}
        <div className="relative mx-auto flex w-full max-w-[430px] flex-col items-center lg:col-span-6 lg:max-w-[520px]">
          {/* Speech bubble */}
          <div
            key={phraseIdx}
            className="animate-bubble-pop relative z-20 mb-1 max-w-[320px] rounded-3xl border-2 border-[#CFE1FF] bg-white px-5 py-3.5 text-center shadow-[0_10px_28px_-12px_rgba(15,91,216,0.28)] sm:max-w-[350px]"
          >
            <p className="text-[14px] font-extrabold leading-snug text-[#0E1B3D] sm:text-[15px]">
              {MASCOT_HERO_PHRASES[phraseIdx]}
            </p>
            <span
              aria-hidden="true"
              className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[#CFE1FF] bg-white"
            />
          </div>

          <button
            type="button"
            onClick={handleBoop}
            aria-label="Поздороваться с енотом Лугакомом"
            className="group relative flex w-full cursor-pointer items-center justify-center pt-3 focus:outline-none"
          >
            {/* Stage backdrop */}
            <div
              aria-hidden="true"
              className="absolute top-10 h-[280px] w-[320px] rounded-[3rem] bg-gradient-to-br from-[#1A73F0] via-[#1570E8] to-[#00B85C] opacity-[0.13] blur-[2px] sm:h-[340px] sm:w-[400px]"
            />
            <div
              aria-hidden="true"
              className="absolute top-14 h-[250px] w-[280px] rounded-full bg-gradient-to-br from-[#2A84FF] to-[#00C060] shadow-[0_24px_55px_-16px_rgba(15,91,216,0.35)] sm:h-[310px] sm:w-[340px]"
            />
            {/* White inner ring */}
            <div
              aria-hidden="true"
              className="absolute top-[4.75rem] h-[215px] w-[245px] rounded-full border-[3px] border-white/25 sm:top-[5.1rem] sm:h-[270px] sm:w-[300px]"
            />
            {/* Soft floor shadow */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 h-7 w-52 rounded-full bg-[#0A1A42]/20 blur-md transition-transform duration-300 group-hover:scale-95 sm:w-64"
            />

            {/* Floating mini badges around mascot */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[6%] top-[18%] hidden rotate-[-10deg] rounded-2xl border-2 border-white bg-[#FFF3C4] px-3 py-1.5 font-display text-xs font-black text-[#8A5A00] shadow-md sm:block"
            >
              6+ 🧒
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[5%] top-[24%] hidden rotate-[8deg] rounded-2xl border-2 border-white bg-[#DFF8E8] px-3 py-1.5 font-display text-xs font-black text-[#007A38] shadow-md sm:block"
            >
              HD 🎬
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[16%] left-[4%] hidden rotate-[6deg] rounded-2xl border-2 border-white bg-[#E4EEFF] px-3 py-1.5 font-display text-xs font-black text-[#0F5BD8] shadow-md sm:block"
            >
              ИГРАЙ 🎮
            </div>

            {/* Sparkles */}
            {sparkKey > 0 && (
              <div
                key={sparkKey}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/3 z-30"
              >
                {SPARKS.map((s) => (
                  <span
                    key={s.id}
                    className="animate-spark absolute text-2xl select-none"
                    style={{ "--tx": s.tx, "--ty": s.ty } as CSSProperties}
                  >
                    {s.char}
                  </span>
                ))}
              </div>
            )}

            <img
              src={MASCOT_HERO}
              alt="Енот Лугаком — маскот портала ЛУГАКОМ ДЕТЯМ"
              onAnimationEnd={() => setBooping(false)}
              className={`relative z-10 h-[320px] w-auto select-none object-contain drop-shadow-[0_16px_18px_rgba(10,25,65,0.25)] sm:h-[400px] lg:h-[430px] ${
                booping ? "animate-mascot-boop" : "animate-mascot-float"
              }`}
            />
          </button>

          <div className="mt-1 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-extrabold text-[#3F5888] shadow-sm ring-1 ring-[#D7E6FF]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFB800]" />
              Нажми на енота — он умеет приветствовать!
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-full bg-[#0E1B3D] px-4 py-1.5 text-xs font-extrabold text-white shadow-md">
            <span className="inline-block h-2 w-2 rounded-full bg-[#00E86A]" />
            Енот Лугаком на связи
          </div>
        </div>
      </div>

      {/* Divider wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 54"
        fill="none"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-8 w-full sm:h-12"
      >
        <path d="M0 24C240 58 480 0 720 26C960 52 1200 8 1440 30V54H0V24Z" fill="#FFFFFF" />
      </svg>
    </section>
  );
}
