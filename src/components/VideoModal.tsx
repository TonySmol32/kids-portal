"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Loader2, RefreshCw, WifiOff, X } from "lucide-react";
import { VIDEO_EMBED_URL, VK_API_SCRIPT, MASCOT_AVATAR } from "../data/portalData";
import { IMG } from "../data/images";
import { playPop, playSuccess } from "../utils/sounds";

interface VideoModalProps {
  open: boolean;
  liked: boolean;
  likeCount: number;
  onClose: () => void;
  onToggleLike: () => void;
}

/** Через сколько секунд ожидания показываем кнопку «Попробовать снова». */
const SLOW_LOAD_MS = 8000;
/** Когда после загрузки страницы начинаем прогревать плеер в фоне. */
const WARMUP_DELAY_MS = 600;

interface VkPlayer {
  play: () => void;
  pause: () => void;
  destroy?: () => void;
}

type VkWindow = Window & {
  VK?: { VideoPlayer?: (iframe: HTMLIFrameElement) => VkPlayer };
};

let vkApiPromise: Promise<void> | null = null;

/** Скрипт VK-плеера нужен, чтобы нажать «play» программно в момент открытия окна. */
function loadVkApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as VkWindow).VK?.VideoPlayer) return Promise.resolve();
  if (vkApiPromise) return vkApiPromise;
  vkApiPromise = new Promise<void>((resolve) => {
    const script = document.createElement("script");
    script.src = VK_API_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      vkApiPromise = null;
      resolve();
    };
    document.head.appendChild(script);
  });
  return vkApiPromise;
}

export function VideoModal({ open, liked, likeCount, onClose, onToggleLike }: VideoModalProps) {
  // Плеер создаётся заранее (скрыто) — при нажатии «Смотреть» он уже готов.
  const [warm, setWarm] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  const [online, setOnline] = useState(true);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerRef = useRef<VkPlayer | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const mounted = warm || open;

  // Фоновый прогрев: после загрузки страницы, когда браузер свободен.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const start = () => {
      if (cancelled) return;
      const run = () => !cancelled && setWarm(true);
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
        .requestIdleCallback;
      if (ric) ric(run, { timeout: 2500 });
      else timer = window.setTimeout(run, 300);
    };
    const onLoad = () => {
      timer = window.setTimeout(start, WARMUP_DELAY_MS);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    setOnline(navigator.onLine);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  const tryPlay = useCallback(() => {
    try {
      playerRef.current?.play();
    } catch {
      // автозапуск может быть запрещён браузером — тогда ребёнок нажмёт play сам
    }
  }, []);

  // Подключаем управление плеером, когда iframe загрузился.
  const handleIframeLoad = useCallback(() => {
    setLoaded(true);
    setSlow(false);
    const frame = iframeRef.current;
    if (!frame) return;
    void loadVkApi().then(() => {
      if (iframeRef.current !== frame) return;
      try {
        const create = (window as VkWindow).VK?.VideoPlayer;
        if (!create) return;
        playerRef.current = create(frame);
        if (openRef.current) tryPlay();
      } catch {
        playerRef.current = null;
      }
    });
  }, [tryPlay]);

  // Открыли окно — сразу запускаем видео.
  useEffect(() => {
    if (open) tryPlay();
  }, [open, tryPlay]);

  // Если плеер долго не загружается — предлагаем повторить.
  useEffect(() => {
    if (!open || loaded) {
      setSlow(false);
      return;
    }
    const t = window.setTimeout(() => setSlow(true), SLOW_LOAD_MS);
    return () => window.clearTimeout(t);
  }, [open, loaded, attempt]);

  // Закрытие: перезагружаем iframe — звук останавливается, а новый плеер снова прогревается.
  const handleClose = useCallback(() => {
    try {
      playerRef.current?.pause();
    } catch {
      // ignore
    }
    playerRef.current = null;
    setLoaded(false);
    setAttempt((a) => a + 1);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, handleClose]);

  const showOverlay = !loaded || !online;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
      aria-labelledby="video-modal-title"
      onClick={handleClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#09122B]/78 p-3 backdrop-blur-sm sm:p-5 ${
        open ? "" : "pointer-events-none invisible opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-[1.75rem] border-4 border-[#2A417A] bg-[#0E1B3D] shadow-2xl ${
          open ? "animate-bubble-pop" : ""
        }`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="font-display inline-flex shrink-0 items-center rounded-full bg-[#00C853] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-[#072613]">
              Серия 1
            </span>
            <h3
              id="video-modal-title"
              className="font-display truncate text-sm font-extrabold text-white sm:text-lg"
            >
              Пароль-невидимка
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              playPop();
              handleClose();
            }}
            aria-label="Закрыть видео"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-rose-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Player */}
        <div className="relative aspect-video w-full bg-black">
          {mounted && (
            <iframe
              key={attempt}
              ref={iframeRef}
              src={VIDEO_EMBED_URL}
              title="Мультсериал Приключения Лугакома — Серия 1. Пароль-невидимка"
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;"
              allowFullScreen
              onLoad={handleIframeLoad}
              className="absolute inset-0 h-full w-full border-0"
            />
          )}

          {showOverlay && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
              <img
                src={IMG.ep1}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover opacity-40"
              />
              <div className="absolute inset-0 bg-[#0B1533]/70" />

              <div className="relative flex flex-col items-center gap-3">
                {!online ? (
                  <>
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-sky-300">
                      <WifiOff className="h-7 w-7" />
                    </span>
                    <p className="font-display text-base font-black text-white sm:text-lg">
                      Нет интернета — видео недоступно
                    </p>
                    <p className="max-w-md text-sm font-bold text-sky-200/90">
                      Проверь подключение — как только появится связь, серия запустится.
                    </p>
                  </>
                ) : (
                  <>
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-sky-300">
                      <Loader2 className="h-7 w-7 animate-spin" />
                    </span>
                    <p className="font-display text-base font-black text-white sm:text-lg">
                      Запускаем серию…
                    </p>
                  </>
                )}

                {(slow || !online) && (
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      setLoaded(false);
                      setSlow(false);
                      setAttempt((a) => a + 1);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-white/25 px-5 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-white/10"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Попробовать снова
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom info bar */}
        <div className="flex flex-col justify-between gap-3 border-t border-white/10 bg-[#121F45] px-4 py-3 sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-start gap-3">
            <img
              src={MASCOT_AVATAR}
              alt="Енот Лугаком"
              className="h-10 w-10 shrink-0 rounded-xl border-2 border-[#00C853] bg-[#EAF3FF] object-cover"
            />
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5EF09E]">
                Чему учит серия
              </p>
              <p className="mt-0.5 text-sm font-bold leading-snug text-white/95">
                Не используй «123456» и имя питомца — придумай весёлый секретный пароль и никому его не сообщай.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!liked) playSuccess();
              else playPop();
              onToggleLike();
            }}
            className={`toy-btn inline-flex shrink-0 cursor-pointer items-center gap-2 self-start rounded-full border-2 px-4 py-2 font-display text-sm font-extrabold transition-colors sm:self-auto ${
              liked
                ? "border-rose-300 bg-rose-500 text-white shadow-[0_4px_0_#A61B38]"
                : "border-white/20 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Heart className={`h-4 w-4 ${liked ? "fill-white" : ""}`} />
            <span>{liked ? "Супер!" : "Нравится"}</span>
            <span className="tabular-nums opacity-90">{likeCount}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
