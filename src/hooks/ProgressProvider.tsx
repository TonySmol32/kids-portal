"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  STAR_MAP,
  computeSummary,
  levelInfo,
  recordActivity,
  sanitizeState,
  type LevelInfo,
  type ProgressState,
  type Summary,
} from "@/lib/catalog";
import {
  AVATARS,
  buildNickname,
  randomProfile,
  type ProfileInput,
} from "@/lib/nickname";
import {
  addWeekXp,
  clearWeekBucket,
  computeLocalRank,
  isNicknameTaken,
  type RankInfo,
} from "@/lib/localLeaderboard";
import { playPop, playStar, playSuccess } from "@/utils/sounds";

/**
 * Весь прогресс живёт в LocalStorage этого браузера.
 * Запросы к серверу отсутствуют: ни профиль, ни достижения, ни рейтинг
 * никуда не отправляются и на сервере не обрабатываются.
 */
const LS_PROGRESS = "lugacom_progress_v2";
const LS_PROFILE = "lugacom_profile_v2";

export interface Rank extends RankInfo {}

export interface ToastItem {
  id: number;
  kind: "xp" | "star" | "level";
  emoji: string;
  title: string;
  text: string;
}

/** Оставлено для совместимости со старым интерфейсом: синхронизации больше нет. */
export type SyncStatus = "idle" | "syncing" | "error";

interface ProgressContextValue {
  ready: boolean;
  progress: ProgressState;
  summary: Summary;
  level: LevelInfo;
  profile: ProfileInput;
  nickname: string;
  avatar: string;
  rank: Rank | null;
  syncStatus: SyncStatus;
  leaderboardVersion: number;
  toasts: ToastItem[];
  record: (activityId: string, score?: number) => void;
  updateProfile: (patch: Partial<ProfileInput>) => Promise<string | null>;
  resetProgress: () => Promise<void>;
  dismissToast: (id: number) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside <ProgressProvider>");
  return ctx;
}

const DEFAULT_PROFILE: ProfileInput = { adj: 0, noun: 0, num: 1, avatar: 0, visible: true };

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore (private mode / quota)
  }
}

/** Прогресс старой версии портала превращается в те же достижения. */
function migrateLegacy(): ProgressState {
  const state: ProgressState = {};
  const stars = readJson<string[]>("lugacom_kids_stars");
  const map: Record<string, [string, number]> = {
    greeted: ["greet-mascot", 1],
    watched: ["watch-ep1", 1],
    played: ["game-launch", 1],
    quiz: ["club-quiz", 6],
    password: ["club-password", 1],
    drew: ["club-draw", 1],
  };
  if (Array.isArray(stars)) {
    for (const s of stars) {
      const m = map[s];
      if (m) state[m[0]] = { best: m[1], times: 1 };
    }
  }
  const waits = readJson<string[]>("lugacom_kids_ep_waits");
  if (Array.isArray(waits)) for (const w of waits) state[`wait-${w}`] = { best: 1, times: 1 };
  try {
    if (localStorage.getItem("lugacom_kids_ep6_vote")) state["poll-ep6"] = { best: 1, times: 1 };
  } catch {
    // ignore
  }
  const votes = readJson<string[]>("lugacom_kids_game_votes");
  if (Array.isArray(votes) && votes.length > 0) state["vote-game"] = { best: 1, times: 1 };
  return sanitizeState(state);
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<ProgressState>({});
  const [profile, setProfile] = useState<ProfileInput>(DEFAULT_PROFILE);
  const [leaderboardVersion, setLeaderboardVersion] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const progressRef = useRef<ProgressState>({});
  const profileRef = useRef<ProfileInput>(DEFAULT_PROFILE);
  const toastId = useRef(0);

  const pushToast = useCallback((t: Omit<ToastItem, "id">) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3800);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const applyProgress = useCallback((next: ProgressState) => {
    progressRef.current = next;
    setProgress(next);
    writeJson(LS_PROGRESS, next);
  }, []);

  const applyProfile = useCallback((next: ProfileInput) => {
    profileRef.current = next;
    setProfile(next);
    writeJson(LS_PROFILE, next);
  }, []);

  /** Локальное сохранение: статус «синхронизации» больше не нужен. */
  const notifyBoard = useCallback(() => setLeaderboardVersion((v) => v + 1), []);

  // Первичная загрузка — только из LocalStorage.
  useEffect(() => {
    let state = readJson<ProgressState>(LS_PROGRESS);
    state = state ? sanitizeState(state) : migrateLegacy();
    let prof = readJson<ProfileInput>(LS_PROFILE);
    if (!prof || typeof prof.adj !== "number") {
      prof = randomProfile();
      writeJson(LS_PROFILE, prof);
    }
    progressRef.current = state;
    profileRef.current = prof;
    writeJson(LS_PROGRESS, state);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(state);
    setProfile(prof);
    setReady(true);
  }, []);

  const record = useCallback(
    (activityId: string, score?: number) => {
      const before = progressRef.current;
      const { state, counted } = recordActivity(before, activityId, score);
      if (!counted) return;
      const sb = computeSummary(before);
      const sa = computeSummary(state);
      applyProgress(state);

      const newStars = sa.stars.filter((s) => !sb.stars.includes(s));
      const lvBefore = levelInfo(sb.xp);
      const lvAfter = levelInfo(sa.xp);
      const gain = sa.xp - sb.xp;
      if (gain > 0) addWeekXp(gain);

      if (lvAfter.level > lvBefore.level) {
        playStar();
        pushToast({
          kind: "level",
          emoji: lvAfter.emoji,
          title: `Новый уровень ${lvAfter.level}!`,
          text: `Теперь ты — «${lvAfter.title}» (+${gain} XP)`,
        });
      } else if (gain > 0) {
        playSuccess();
        pushToast({ kind: "xp", emoji: "✨", title: `+${gain} XP`, text: "Опыт добавлен к уровню" });
      }
      for (const id of newStars) {
        const star = STAR_MAP[id];
        if (!star) continue;
        playStar();
        pushToast({ kind: "star", emoji: star.emoji, title: `Новая звёздочка: ${star.title}`, text: star.desc });
      }
      notifyBoard();
    },
    [applyProgress, pushToast, notifyBoard]
  );

  /** Смена ника: тот же результат, что и раньше, но без сервера — имена у демо-персонажей заняты. */
  const updateProfile = useCallback(
    async (patch: Partial<ProfileInput>): Promise<string | null> => {
      const next = { ...profileRef.current, ...patch };
      const wanted = buildNickname(next.adj, next.noun, next.num);
      let message: string | null = null;

      if (isNicknameTaken(wanted)) {
        let num = 1 + Math.floor(Math.random() * 99);
        let guard = 0;
        while (isNicknameTaken(buildNickname(next.adj, next.noun, num)) && guard < 200) {
          num = 1 + Math.floor(Math.random() * 99);
          guard += 1;
        }
        next.num = num;
        message = `Ник «${wanted}» уже занят — мы выбрали «${buildNickname(next.adj, next.noun, num)}»`;
      }

      applyProfile(next);
      playPop();
      notifyBoard();
      return message;
    },
    [applyProfile, notifyBoard]
  );

  /** Полная очистка профиля и достижений на этом устройстве. */
  const resetProgress = useCallback(async () => {
    try {
      [
        LS_PROGRESS,
        LS_PROFILE,
        "lugacom_token_v2",
        "lugacom_kids_stars",
        "lugacom_kids_ep_waits",
        "lugacom_kids_ep6_vote",
        "lugacom_kids_game_votes",
        "lugacom_kids_ep1_liked",
      ].forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
    clearWeekBucket();
    const fresh = randomProfile();
    progressRef.current = {};
    profileRef.current = fresh;
    setProgress({});
    setProfile(fresh);
    notifyBoard();
  }, [notifyBoard]);

  const summary = useMemo(() => computeSummary(progress), [progress]);
  const level = useMemo(() => levelInfo(summary.xp), [summary.xp]);
  const nickname = buildNickname(profile.adj, profile.noun, profile.num);

  /** Место в рейтинге считается локально — данных на сервере нет. */
  const rank = useMemo(
    () => computeLocalRank(progress, profile),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [progress, profile, leaderboardVersion]
  );

  const value: ProgressContextValue = {
    ready,
    progress,
    summary,
    level,
    profile,
    nickname,
    avatar: AVATARS[profile.avatar] ?? AVATARS[0],
    rank,
    syncStatus: "idle",
    leaderboardVersion,
    toasts,
    record,
    updateProfile,
    resetProgress,
    dismissToast,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}
