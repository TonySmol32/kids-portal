"use client";

import { useEffect, useRef, useState } from "react";
// Браузерная игра лежит внутри сборки — открывается без сервера и без public/.
import GAME_HTML from "@/assets/lugacom-game.html?raw";
import {
  Gamepad2,
  Keyboard,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
} from "lucide-react";
import { MAIN_GAME } from "../data/portalData";
import type { EmbeddedGame } from "../data/playableGames";
import { playPop } from "../utils/sounds";

interface GameModalProps {
  open: boolean;
  onClose: () => void;
  /** Called when the player completes a level inside the game (1..6). */
  onLevelComplete: (level: number) => void;
  /**
   * Одна из новых игр портала. Если не передана — открывается
   * главная игра «Лугаком — спаси Интернет от вирусов».
   */
  game?: EmbeddedGame;
}

export function GameModal({ open, onClose, onLevelComplete, game }: GameModalProps) {
  // Новая игра подставляет свои данные, главная игра — свои.
  const view = game
    ? {
        title: game.title,
        subtitle: game.subtitle,
        html: game.html,
        controls: game.controls,
        hint: game.hint,
        frameTitle: game.title,
      }
    : {
        title: MAIN_GAME.title,
        subtitle: `${MAIN_GAME.genre} • ${MAIN_GAME.age} • 4 уровня`,
        html: GAME_HTML,
        controls: MAIN_GAME.controls,
        hint: "Совет: для звука в игре нажми M. Чтобы выйти — «Закрыть».",
        frameTitle: MAIN_GAME.title,
      };

  const [runKey, setRunKey] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // Пока игра внутри iframe не загрузилась — показываем лёгкий экран ожидания.
  const [frameLoaded, setFrameLoaded] = useState(false);
  const gameKey = game?.id ?? "main";

  useEffect(() => {
    if (!open) return;
    setFrameLoaded(false);
    // Страховка: если событие load по какой-то причине не пришло — не держим заставку.
    const t = window.setTimeout(() => setFrameLoaded(true), 4000);
    return () => window.clearTimeout(t);
  }, [open, runKey, gameKey]);
  const frameWrapRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
          return;
        }
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onMessage = (e: MessageEvent) => {
      const d = e.data as { source?: string; type?: string; level?: number } | null;
      if (!d || d.source !== "lugacom-game" || d.type !== "level-complete") return;
      const lvl = Number(d.level);
      if (Number.isFinite(lvl) && lvl >= 1) onLevelComplete(Math.floor(lvl));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [open, onLevelComplete]);

  const focusGame = () => {
    requestAnimationFrame(() => {
      iframeRef.current?.focus();
      try {
        iframeRef.current?.contentWindow?.focus();
      } catch {
        // ignore
      }
    });
  };

  const handleRestart = () => {
    playPop();
    setRunKey((k) => k + 1);
    setTimeout(focusGame, 120);
  };

  const handleToggleFullscreen = async () => {
    playPop();
    try {
      if (!document.fullscreenElement && frameWrapRef.current?.requestFullscreen) {
        await frameWrapRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
    setTimeout(focusGame, 120);
  };

  const handleClose = () => {
    playPop();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060816]/84 p-2 backdrop-blur-sm sm:p-4"
    >
      <div className="animate-bubble-pop flex max-h-[96dvh] w-full max-w-6xl flex-col overflow-hidden rounded-[1.75rem] border-4 border-[#28346A] bg-[#0B0D26] shadow-2xl">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00C853] text-[#052412]">
              <Gamepad2 className="h-5 w-5" strokeWidth={2.7} />
            </span>
            <div className="min-w-0">
              <h3
                id="game-modal-title"
                className="font-display truncate text-sm font-black text-white sm:text-lg"
              >
                {view.title}
              </h3>
              <p className="hidden text-[11px] font-bold text-emerald-300 sm:block">
                {view.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                playPop();
                setShowControls((v) => !v);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors ${
                showControls
                  ? "bg-amber-400 text-[#2A1900]"
                  : "bg-white/12 text-white hover:bg-white/22"
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Клавиши</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-white/22"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Заново</span>
            </button>
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F5BD8] px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-[#1E72FF]"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? "Свернуть" : "Во весь экран"}
              </span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-500/90 px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-rose-500"
            >
              <X className="h-3.5 w-3.5" />
              Закрыть
            </button>
          </div>
        </div>

        {/* Game frame: только игра, без плашек поверх неё */}
        <div
          ref={frameWrapRef}
          className="relative min-h-0 w-full shrink bg-[#0A0920]"
          style={{
            aspectRatio: isFullscreen ? undefined : "16 / 9",
            height: isFullscreen ? "100%" : undefined,
          }}
        >
          <iframe
            key={`${gameKey}-${runKey}`}
            ref={iframeRef}
            // Игра встроена прямо в сборку: сервер и папка public не нужны.
            srcDoc={view.html}
            title={view.frameTitle}
            allow="fullscreen; autoplay; gamepad"
            onLoad={() => {
              setFrameLoaded(true);
              focusGame();
            }}
            className="absolute inset-0 h-full w-full border-0"
          />

          {/* Мгновенная заставка, пока iframe разбирает игру */}
          <div
            aria-hidden={frameLoaded}
            className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0A0920] transition-opacity duration-300 ${
              frameLoaded ? "opacity-0" : "opacity-100"
            }`}
          >
            <Loader2 className="h-9 w-9 animate-spin text-emerald-300" strokeWidth={2.6} />
            <p className="font-display text-sm font-black text-white">Загружаем игру…</p>
          </div>
        </div>

        {/* Управление — отдельная плашка ПОД игрой */}
        {showControls && (
          <div className="max-h-[28vh] shrink-0 overflow-y-auto border-t border-white/10 bg-[#101739] px-4 py-3 text-white sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-[11px] font-black uppercase tracking-wider text-amber-300">
                Управление
              </p>
              <p className="text-[11px] font-semibold text-sky-200/75">
                Кликни по игре, если клавиши не отвечают.
              </p>
            </div>
            <ul className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs font-bold sm:grid-cols-2 lg:grid-cols-3">
              {view.controls.map((c) => (
                <li key={c.keys} className="flex items-center gap-2.5">
                  <kbd className="shrink-0 rounded-md bg-white/15 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                    {c.keys}
                  </kbd>
                  <span className="min-w-0 text-white/85">{c.action}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer note */}
        <div className="shrink-0 border-t border-white/10 bg-[#12183A] px-4 py-2 text-[11px] font-semibold text-sky-200/75 sm:px-5">
          {view.hint}
        </div>
      </div>
    </div>
  );
}
