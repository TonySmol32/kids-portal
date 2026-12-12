"use client";

import { useCallback, useEffect, useState } from "react";
import { ProgressProvider, useProgress } from "@/hooks/ProgressProvider";
import { STARS, type ClubGameId } from "@/lib/catalog";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { CartoonSection } from "./CartoonSection";
import { GamesSection } from "./GamesSection";
import { ClubSection } from "./ClubSection";
import { ProgressSection } from "./ProgressSection";
import { SafetyRules } from "./SafetyRules";
import { FloatingMascot } from "./FloatingMascot";
import { ParentsModal, PassportModal } from "./Modals";
import { VideoModal } from "./VideoModal";
import { GameModal } from "./GameModal";
import { Footer } from "./Footer";
import { playPop, setPortalMuted } from "../utils/sounds";

const STORAGE_MUTED = "lugacom_kids_muted";
const STORAGE_LIKE = "lugacom_kids_ep1_liked";

export function PortalApp() {
  return (
    <ProgressProvider>
      <Portal />
    </ProgressProvider>
  );
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Portal() {
  const { summary, level, record, resetProgress, toasts, dismissToast } = useProgress();

  const [muted, setMuted] = useState(false);
  const [liked, setLiked] = useState(false);
  const [clubGame, setClubGame] = useState<ClubGameId>("quiz");
  const [videoOpen, setVideoOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [parentsOpen, setParentsOpen] = useState(false);

  // Restore client-only preferences after hydration.
  useEffect(() => {
    try {
      setMuted(localStorage.getItem(STORAGE_MUTED) === "1");
      setLiked(localStorage.getItem(STORAGE_LIKE) === "1");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setPortalMuted(muted);
  }, [muted]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setPortalMuted(next);
    if (!next) playPop();
    try {
      localStorage.setItem(STORAGE_MUTED, next ? "1" : "0");
    } catch {
      // ignore
    }
  };

  const toggleLike = () => {
    const next = !liked;
    setLiked(next);
    try {
      localStorage.setItem(STORAGE_LIKE, next ? "1" : "0");
    } catch {
      // ignore
    }
  };

  const openVideo = () => {
    setVideoOpen(true);
    record("watch-ep1");
  };

  const openGame = () => {
    setGameOpen(true);
    record("game-launch");
  };

  const handleLevelComplete = useCallback(
    (lvl: number) => {
      if (lvl >= 6) {
        record("game-level-5");
        record("game-finish");
      } else if (lvl >= 1) {
        record(`game-level-${lvl}`);
      }
    },
    [record]
  );

  const jumpToClub = (game: ClubGameId) => {
    setClubGame(game);
    scrollToId("club");
  };

  const handleReset = async () => {
    await resetProgress();
    window.location.reload();
  };

  const likeCount = 148 + (liked ? 1 : 0);
  const modalOpen = videoOpen || gameOpen;

  return (
    <div className="min-h-screen bg-[#F5F9FF] text-[#0E1B3D]">
      <Header
        starCount={summary.stars.length}
        totalStars={STARS.length}
        level={level.level}
        muted={muted}
        onToggleMute={toggleMute}
        onOpenPassport={() => setPassportOpen(true)}
        onOpenParents={() => setParentsOpen(true)}
      />

      <main>
        <Hero onWatchNow={openVideo} onPlayNow={openGame} onGreetMascot={() => record("greet-mascot")} />

        <CartoonSection
          onOpenVideo={openVideo}
          onActivity={record}
          liked={liked}
          likeCount={likeCount}
          onToggleLike={toggleLike}
        />

        <GamesSection onOpenGame={openGame} onJumpToClubTab={jumpToClub} onActivity={record} />

        <ClubSection activeGame={clubGame} onGameChange={setClubGame} onRecord={record} />

        <ProgressSection onJumpClub={jumpToClub} />

        <SafetyRules />
      </main>

      <Footer onOpenParents={() => setParentsOpen(true)} />

      <FloatingMascot hidden={modalOpen} />

      <VideoModal open={videoOpen} liked={liked} likeCount={likeCount} onClose={() => setVideoOpen(false)} onToggleLike={toggleLike} />

      <GameModal open={gameOpen} onClose={() => setGameOpen(false)} onLevelComplete={handleLevelComplete} />

      <PassportModal
        open={passportOpen}
        onClose={() => setPassportOpen(false)}
        onOpenProgress={() => window.setTimeout(() => scrollToId("progress"), 50)}
      />

      <ParentsModal open={parentsOpen} onClose={() => setParentsOpen(false)} onResetProgress={handleReset} />

      {/* Reward toasts: XP, new stars, level-ups */}
      {!modalOpen && toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2"
        >
          {toasts.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                dismissToast(t.id);
                if (t.kind !== "xp") scrollToId("progress");
              }}
              className={`animate-bubble-pop flex cursor-pointer items-center gap-3 rounded-2xl border-2 bg-[#0E1B3D] px-4 py-3 text-left text-white shadow-[0_16px_36px_-10px_rgba(9,18,43,0.7)] ${
                t.kind === "star"
                  ? "border-amber-300"
                  : t.kind === "level"
                    ? "border-[#5EF09E]"
                    : "border-[#5EA8FF]"
              }`}
            >
              <span className="text-3xl leading-none">{t.emoji}</span>
              <span className="min-w-0">
                <span className="font-display block text-sm font-black leading-tight">{t.title}</span>
                <span className="block text-xs font-bold leading-snug text-sky-200">{t.text}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
