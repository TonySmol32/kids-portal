"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Delete, SkipForward, Volume2, XCircle } from "lucide-react";
import { isPortalMuted, playNote, playOops, playPop, playStar, playSuccess } from "../../utils/sounds";
import { GameHeader, MascotNote, NextButton, ResultCard, pickRandom, shuffle, type MiniGameProps } from "./shared";

/* =========================================================
   4. МЕМОРИ: ТЕХНО-ПАРЫ
   ========================================================= */

const PAIRS = [
  { id: "wifi", word: "Wi-Fi", emoji: "📶" },
  { id: "cable", word: "Кабель", emoji: "🔌" },
  { id: "pass", word: "Пароль", emoji: "🔐" },
  { id: "mouse", word: "Мышка", emoji: "🖱️" },
  { id: "phones", word: "Наушники", emoji: "🎧" },
  { id: "laptop", word: "Ноутбук", emoji: "💻" },
  { id: "sat", word: "Спутник", emoji: "🛰️" },
  { id: "cam", word: "Камера", emoji: "📷" },
];

interface MemCard {
  key: string;
  pairId: string;
  kind: "word" | "emoji";
  face: string;
}

export function MemoryGame({ onFinish, onRestart }: MiniGameProps) {
  const cards = useMemo<MemCard[]>(() => {
    const chosen = pickRandom(PAIRS, 6);
    return shuffle(
      chosen.flatMap((p) => [
        { key: `${p.id}-w`, pairId: p.id, kind: "word" as const, face: p.word },
        { key: `${p.id}-e`, pairId: p.id, kind: "emoji" as const, face: p.emoji },
      ])
    );
  }, []);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const score = moves <= 10 ? 3 : moves <= 14 ? 2 : 1;

  const flip = (i: number) => {
    if (locked || flipped.includes(i) || matched.includes(cards[i].pairId)) return;
    playPop();
    const nextFlipped = [...flipped, i];
    setFlipped(nextFlipped);
    if (nextFlipped.length < 2) return;

    const [a, b] = nextFlipped;
    const newMoves = moves + 1;
    setMoves(newMoves);
    setLocked(true);
    if (cards[a].pairId === cards[b].pairId) {
      timers.current.push(
        window.setTimeout(() => {
          playSuccess();
          const nextMatched = [...matched, cards[a].pairId];
          setMatched(nextMatched);
          setFlipped([]);
          setLocked(false);
          if (nextMatched.length === cards.length / 2) {
            const finalScore = newMoves <= 10 ? 3 : newMoves <= 14 ? 2 : 1;
            timers.current.push(
              window.setTimeout(() => {
                setFinished(true);
                playStar();
                onFinish(finalScore, 3);
              }, 600)
            );
          }
        }, 350)
      );
    } else {
      timers.current.push(
        window.setTimeout(() => {
          playOops();
          setFlipped([]);
          setLocked(false);
        }, 900)
      );
    }
  };

  if (finished)
    return (
      <ResultCard
        activityId="club-memory"
        score={score}
        max={3}
        onRestart={onRestart}
        extra={`Ходов: ${moves}. До 10 ходов — три звезды, до 14 — две.`}
      />
    );

  return (
    <div>
      <GameHeader
        title="Мемори: техно-пары"
        hint={`Найди пары: слово и его картинка. Ходов: ${moves} · найдено пар: ${matched.length} из ${cards.length / 2}`}
      />
      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {cards.map((c, i) => {
          const open = flipped.includes(i) || matched.includes(c.pairId);
          const isMatched = matched.includes(c.pairId);
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => flip(i)}
              aria-label={open ? c.face : "Закрытая карточка"}
              className={`flex aspect-[4/3] cursor-pointer items-center justify-center rounded-2xl border-2 p-1 text-center transition-all duration-200 ${
                isMatched
                  ? "border-[#00B853] bg-[#E7FBEF]"
                  : open
                    ? "border-[#0F5BD8] bg-white shadow-md"
                    : "border-[#1463E6] bg-gradient-to-br from-[#2A84FF] to-[#0F5BD8] hover:scale-[1.03]"
              }`}
            >
              {open ? (
                c.kind === "emoji" ? (
                  <span className="text-4xl sm:text-5xl">{c.face}</span>
                ) : (
                  <span className="font-display text-sm font-black text-[#0E1B3D] sm:text-lg">{c.face}</span>
                )
              ) : (
                <span className="text-3xl text-white/90">❓</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================
   5. АНАГРАММЫ
   ========================================================= */

const WORDS = [
  { word: "РОУТЕР", emoji: "📶", clue: "Раздаёт Wi-Fi по всему дому" },
  { word: "ПАРОЛЬ", emoji: "🔐", clue: "Секрет, который знаешь только ты" },
  { word: "КЛАВИАТУРА", emoji: "⌨️", clue: "На ней много кнопок с буквами" },
  { word: "МОНИТОР", emoji: "🖥️", clue: "Показывает картинку компьютера" },
  { word: "КАБЕЛЬ", emoji: "🔌", clue: "Провод, по которому идёт сигнал" },
  { word: "ЕНОТ", emoji: "🦝", clue: "Наш друг и маскот портала" },
  { word: "ИНТЕРНЕТ", emoji: "🌐", clue: "Всемирная сеть, где мы смотрим мультики" },
  { word: "МЫШКА", emoji: "🖱️", clue: "Маленькая помощница возле клавиатуры" },
  { word: "НАУШНИКИ", emoji: "🎧", clue: "Чтобы слушать музыку тихо" },
  { word: "ПРИНТЕР", emoji: "🖨️", clue: "Печатает картинки на бумаге" },
  { word: "ПЛАНШЕТ", emoji: "📱", clue: "Плоский гаджет с сенсорным экраном" },
  { word: "ЗАРЯДКА", emoji: "🔋", clue: "Кормит гаджет электричеством" },
  { word: "ВИРУС", emoji: "🦠", clue: "Хулиган, от которого защищает антивирус" },
  { word: "ЭКРАН", emoji: "📺", clue: "Сюда мы смотрим мультфильмы" },
];

function scramble(word: string): string[] {
  const letters = word.split("");
  if (letters.length < 2) return letters;
  let out = shuffle(letters);
  for (let i = 0; i < 10 && out.join("") === word; i++) out = shuffle(letters);
  return out;
}

export function WordsGame({ onFinish, onRestart }: MiniGameProps) {
  const rounds = useMemo(() => pickRandom(WORDS, 6).map((w) => ({ ...w, letters: scramble(w.word) })), []);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<number[]>([]);
  const [status, setStatus] = useState<"play" | "ok" | "bad">("play");
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const round = rounds[step];

  const advance = (newScore: number) => {
    if (step + 1 < rounds.length) {
      setStep((s) => s + 1);
      setAnswer([]);
      setStatus("play");
    } else {
      setFinished(true);
      playStar();
      onFinish(newScore, rounds.length);
    }
  };

  const tapLetter = (i: number) => {
    if (status !== "play" || answer.includes(i)) return;
    playPop();
    const next = [...answer, i];
    setAnswer(next);
    if (next.length === round.word.length) {
      const built = next.map((idx) => round.letters[idx]).join("");
      if (built === round.word) {
        const newScore = score + 1;
        setScore(newScore);
        setStatus("ok");
        playSuccess();
        timers.current.push(window.setTimeout(() => advance(newScore), 1000));
      } else {
        setStatus("bad");
        playOops();
        timers.current.push(
          window.setTimeout(() => {
            setAnswer([]);
            setStatus("play");
          }, 800)
        );
      }
    }
  };

  const skip = () => {
    if (status !== "play") return;
    playPop();
    advance(score);
  };

  if (finished) return <ResultCard activityId="club-words" score={score} max={rounds.length} onRestart={onRestart} />;

  return (
    <div>
      <GameHeader
        title="Анаграммы"
        hint="Буквы перепутались! Нажимай на них по порядку и собери слово."
        current={step}
        total={rounds.length}
      />

      <div className="mt-5 rounded-3xl border-2 border-[#D5E6FF] bg-[#F7FAFF] p-5 text-center">
        <div className="text-5xl">{round.emoji}</div>
        <p className="mt-2 text-sm font-bold text-[#4B5F8B]">Подсказка: {round.clue}</p>

        {/* Answer slots */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          {round.word.split("").map((_, slot) => {
            const letter = answer[slot] !== undefined ? round.letters[answer[slot]] : "";
            return (
              <span
                key={slot}
                className={`font-display flex h-11 w-9 items-center justify-center rounded-xl border-2 text-xl font-black sm:h-12 sm:w-11 ${
                  status === "ok"
                    ? "border-[#00B853] bg-[#E7FBEF] text-[#00793A]"
                    : status === "bad"
                      ? "border-rose-400 bg-rose-50 text-rose-700"
                      : letter
                        ? "border-[#0F5BD8] bg-white text-[#0F5BD8]"
                        : "border-dashed border-[#B9D1F5] bg-white/60"
                }`}
              >
                {letter}
              </span>
            );
          })}
        </div>
        <p className="mt-2 h-5 text-sm font-extrabold">
          {status === "ok" && <span className="text-[#009443]">Верно! 🎉</span>}
          {status === "bad" && <span className="text-rose-600">Не получилось, попробуй ещё!</span>}
        </p>
      </div>

      {/* Letter tiles */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {round.letters.map((ch, i) => {
          const used = answer.includes(i);
          return (
            <button
              key={`${step}-${i}`}
              type="button"
              disabled={used || status !== "play"}
              onClick={() => tapLetter(i)}
              className={`font-display h-12 w-11 cursor-pointer rounded-xl text-xl font-black transition-all disabled:cursor-default sm:h-14 sm:w-12 ${
                used
                  ? "bg-slate-100 text-slate-300"
                  : "toy-btn toy-amber text-[#2C1B00]"
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            if (status !== "play" || answer.length === 0) return;
            playPop();
            setAnswer((a) => a.slice(0, -1));
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#DCEAFF] px-4 py-2 text-xs font-extrabold text-[#233768] hover:border-[#0F5BD8]"
        >
          <Delete className="h-4 w-4" />
          Стереть букву
        </button>
        <button
          type="button"
          onClick={skip}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#DCEAFF] px-4 py-2 text-xs font-extrabold text-[#233768] hover:border-[#0F5BD8]"
        >
          <SkipForward className="h-4 w-4" />
          Пропустить слово
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   6. МАТЕМАТИЧЕСКИЙ РОУТЕР (на скорость)
   ========================================================= */

const MATH_TOTAL = 10;
const MATH_SECONDS = 60;

interface MathProblem {
  q: string;
  answer: number;
  options: number[];
}

const rint = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

function makeProblem(i: number): MathProblem {
  let q: string;
  let answer: number;
  if (i < 3) {
    const a = rint(3, 15);
    const b = rint(2, 9);
    if (Math.random() < 0.5) {
      q = `${a} + ${b}`;
      answer = a + b;
    } else {
      q = `${a + b} − ${b}`;
      answer = a;
    }
  } else if (i < 6) {
    const a = rint(10, 40);
    const b = rint(5, 30);
    if (Math.random() < 0.5) {
      q = `${a} + ${b}`;
      answer = a + b;
    } else {
      q = `${a + b} − ${b}`;
      answer = a;
    }
  } else if (i < 8) {
    const a = rint(2, 9);
    const b = rint(2, 9);
    q = `${a} × ${b}`;
    answer = a * b;
  } else {
    const a = rint(2, 9);
    const b = rint(2, 9);
    q = `${a * b} ÷ ${b}`;
    answer = a;
  }
  const opts = new Set<number>([answer]);
  while (opts.size < 4) {
    const cand = answer + rint(-10, 10);
    if (cand >= 0) opts.add(cand);
  }
  return { q, answer, options: shuffle([...opts]) };
}

export function MathGame({ onFinish, onRestart }: MiniGameProps) {
  const problems = useMemo(() => Array.from({ length: MATH_TOTAL }, (_, i) => makeProblem(i)), []);
  const [phase, setPhase] = useState<"ready" | "play" | "done">("ready");
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MATH_SECONDS);
  const [picked, setPicked] = useState<number | null>(null);
  const scoreRef = useRef(0);
  const doneRef = useRef(false);
  const timers = useRef<number[]>([]);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setPhase("done");
    playStar();
    onFinish(scoreRef.current, MATH_TOTAL);
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (phase !== "play") return;
    const t = window.setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          window.clearInterval(t);
          window.setTimeout(() => finishRef.current(), 0);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const choose = (value: number) => {
    if (picked !== null || phase !== "play") return;
    setPicked(value);
    const right = value === problems[idx].answer;
    if (right) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      playSuccess();
    } else {
      playOops();
    }
    timers.current.push(
      window.setTimeout(() => {
        if (idx + 1 < MATH_TOTAL) {
          setIdx((i) => i + 1);
          setPicked(null);
        } else {
          finishRef.current();
        }
      }, 450)
    );
  };

  if (phase === "done")
    return (
      <ResultCard
        activityId="club-math"
        score={score}
        max={MATH_TOTAL}
        onRestart={onRestart}
        extra={timeLeft === 0 ? "Время вышло — роутер перегрелся!" : `Осталось секунд: ${timeLeft}`}
      />
    );

  if (phase === "ready")
    return (
      <div className="py-4 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-amber-100 text-5xl ring-4 ring-amber-200">➗</div>
        <h3 className="font-display mt-4 text-2xl font-black text-[#0E1B3D]">Математический роутер</h3>
        <p className="mx-auto mt-2 max-w-md text-base font-bold text-[#485C87]">
          Реши {MATH_TOTAL} примеров за {MATH_SECONDS} секунд. Чем быстрее считаешь — тем мощнее сигнал!
        </p>
        <button
          type="button"
          onClick={() => {
            playPop();
            setPhase("play");
          }}
          className="toy-btn toy-amber font-display mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3.5 text-base font-black text-[#2C1B00]"
        >
          Старт!
        </button>
      </div>
    );

  const p = problems[idx];
  return (
    <div>
      <GameHeader title="Математический роутер" current={idx} total={MATH_TOTAL} />
      <div className="mt-3 flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#EAF2FF]">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-linear ${
              timeLeft <= 15 ? "bg-rose-500" : "bg-gradient-to-r from-[#00C853] to-[#FFB800]"
            }`}
            style={{ width: `${(timeLeft / MATH_SECONDS) * 100}%` }}
          />
        </div>
        <span className="font-display w-14 text-right text-sm font-black tabular-nums text-[#0F5BD8]">⏱ {timeLeft}с</span>
      </div>

      <div className="mt-5 rounded-3xl border-2 border-[#D5E6FF] bg-[#F7FAFF] py-8 text-center">
        <p className="font-display text-5xl font-black tracking-wide text-[#0E1B3D] sm:text-6xl">{p.q} = ?</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {p.options.map((o) => {
          let style = "border-[#D5E6FF] bg-white text-[#0E1B3D] hover:border-[#0F5BD8] hover:bg-[#EDF4FF]";
          if (picked !== null) {
            if (o === p.answer) style = "border-[#00B853] bg-[#E7FBEF] text-[#083B1F]";
            else if (o === picked) style = "border-rose-400 bg-rose-50 text-rose-900";
            else style = "border-slate-200 bg-slate-50 text-slate-400";
          }
          return (
            <button
              key={o}
              type="button"
              disabled={picked !== null}
              onClick={() => choose(o)}
              className={`font-display cursor-pointer rounded-2xl border-2 py-4 text-2xl font-black tabular-nums transition-all disabled:cursor-default ${style}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-center text-xs font-extrabold text-[#6178A6]">Верных ответов: {score}</p>
    </div>
  );
}

/* =========================================================
   7. ENGLISH С ЕНОТОМ
   ========================================================= */

const EN_WORDS = [
  { en: "Mouse", ru: "Мышка", emoji: "🖱️" },
  { en: "Keyboard", ru: "Клавиатура", emoji: "⌨️" },
  { en: "Screen", ru: "Экран", emoji: "🖥️" },
  { en: "Cable", ru: "Кабель", emoji: "🔌" },
  { en: "Password", ru: "Пароль", emoji: "🔐" },
  { en: "Friend", ru: "Друг", emoji: "🤝" },
  { en: "Game", ru: "Игра", emoji: "🎮" },
  { en: "Cat", ru: "Кот", emoji: "🐱" },
  { en: "Dog", ru: "Собака", emoji: "🐶" },
  { en: "Apple", ru: "Яблоко", emoji: "🍎" },
  { en: "Sun", ru: "Солнце", emoji: "☀️" },
  { en: "Book", ru: "Книга", emoji: "📚" },
  { en: "Raccoon", ru: "Енот", emoji: "🦝" },
  { en: "Red", ru: "Красный", emoji: "🔴" },
  { en: "Computer", ru: "Компьютер", emoji: "💻" },
  { en: "Water", ru: "Вода", emoji: "💧" },
];

export function EnglishGame({ onFinish, onRestart }: MiniGameProps) {
  const rounds = useMemo(
    () =>
      pickRandom(EN_WORDS, 8).map((w) => {
        const wrong = pickRandom(
          EN_WORDS.filter((x) => x.en !== w.en),
          3
        );
        return { ...w, options: shuffle([w.ru, ...wrong.map((x) => x.ru)]) };
      }),
    []
  );
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const round = rounds[step];
  const answered = picked !== null;
  const correct = answered && picked === round.ru;

  const speak = () => {
    if (isPortalMuted() || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(round.en);
      u.lang = "en-US";
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch {
      // speech is optional
    }
  };

  const choose = (opt: string) => {
    if (answered) return;
    setPicked(opt);
    if (opt === round.ru) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playOops();
    }
  };

  const next = () => {
    playPop();
    if (step + 1 < rounds.length) {
      setStep((s) => s + 1);
      setPicked(null);
    } else {
      setFinished(true);
      playStar();
      onFinish(score, rounds.length);
    }
  };

  if (finished) return <ResultCard activityId="club-english" score={score} max={rounds.length} onRestart={onRestart} />;

  return (
    <div>
      <GameHeader title="English с енотом" hint="Выбери, как это слово переводится на русский." current={step} total={rounds.length} />

      <div className="mt-5 flex flex-col items-center rounded-3xl border-2 border-[#D5E6FF] bg-[#F7FAFF] py-6 text-center">
        <span className="text-6xl leading-none">{round.emoji}</span>
        <p className="font-display mt-3 text-4xl font-black text-[#0F5BD8]">{round.en}</p>
        <button
          type="button"
          onClick={speak}
          className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#DCEAFF] bg-white px-4 py-1.5 text-xs font-extrabold text-[#233768] hover:border-[#0F5BD8]"
        >
          <Volume2 className="h-4 w-4" />
          Послушать
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {round.options.map((opt) => {
          const isRight = opt === round.ru;
          let style = "border-[#D5E6FF] bg-[#F7FAFF] text-[#0E1B3D] hover:border-[#0F5BD8] hover:bg-[#EDF4FF]";
          if (answered) {
            if (isRight) style = "border-[#00B853] bg-[#E7FBEF] text-[#083B1F]";
            else if (picked === opt) style = "border-rose-400 bg-rose-50 text-rose-900";
            else style = "border-slate-200 bg-slate-50 text-slate-400";
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => choose(opt)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left text-base font-extrabold transition-all disabled:cursor-default ${style}`}
            >
              <span>{opt}</span>
              {answered && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#00A84B]" />}
              {answered && picked === opt && !isRight && <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <MascotNote
              tone={correct ? "good" : "bad"}
              text={correct ? `Верно! ${round.en} — это «${round.ru}».` : `Запоминай: ${round.en} — это «${round.ru}».`}
            />
          </div>
          <NextButton onClick={next} last={step + 1 === rounds.length} />
        </div>
      )}
    </div>
  );
}

/* =========================================================
   8. МАСТЕР КАБЕЛЯ (запомни порядок проводов)
   ========================================================= */

const WIRES = [
  { name: "Оранжевый", color: "#FF8A1F", freq: 392 },
  { name: "Зелёный", color: "#00B853", freq: 440 },
  { name: "Синий", color: "#1E7BFF", freq: 494 },
  { name: "Коричневый", color: "#8B5A2B", freq: 523 },
  { name: "Красный", color: "#FF4D4D", freq: 587 },
  { name: "Фиолетовый", color: "#8B5CF6", freq: 659 },
];

const CABLE_ROUNDS = 5;

export function CableGame({ onFinish, onRestart }: MiniGameProps) {
  const [round, setRound] = useState(0);
  const [seq, setSeq] = useState<number[]>([]);
  const [phase, setPhase] = useState<"ready" | "show" | "input" | "result" | "done">("ready");
  const [lit, setLit] = useState<number | null>(null);
  const [pos, setPos] = useState(0);
  const [score, setScore] = useState(0);
  const [ok, setOk] = useState<boolean | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const startRound = (r: number) => {
    const s = Array.from({ length: r + 3 }, () => Math.floor(Math.random() * WIRES.length));
    setSeq(s);
    setPhase("show");
    setPos(0);
    setOk(null);
    s.forEach((w, i) => {
      schedule(() => {
        setLit(w);
        playNote(WIRES[w].freq);
      }, 800 + i * 750);
      schedule(() => setLit(null), 800 + i * 750 + 500);
    });
    schedule(() => setPhase("input"), 800 + s.length * 750);
  };

  const tap = (w: number) => {
    if (phase !== "input") return;
    setLit(w);
    playNote(WIRES[w].freq);
    schedule(() => setLit(null), 220);
    if (w !== seq[pos]) {
      playOops();
      setOk(false);
      setPhase("result");
      return;
    }
    const np = pos + 1;
    setPos(np);
    if (np === seq.length) {
      playSuccess();
      setScore((s) => s + 1);
      setOk(true);
      setPhase("result");
    }
  };

  const nextRound = () => {
    playPop();
    if (round + 1 < CABLE_ROUNDS) {
      setRound(round + 1);
      startRound(round + 1);
    } else {
      setPhase("done");
      playStar();
      onFinish(score, CABLE_ROUNDS);
    }
  };

  if (phase === "done") return <ResultCard activityId="club-cable" score={score} max={CABLE_ROUNDS} onRestart={onRestart} />;

  if (phase === "ready")
    return (
      <div className="py-4 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#E4EEFF] text-5xl ring-4 ring-[#BBD6FF]">🔌</div>
        <h3 className="font-display mt-4 text-2xl font-black text-[#0E1B3D]">Мастер кабеля</h3>
        <p className="mx-auto mt-2 max-w-md text-base font-bold text-[#485C87]">
          Провода загорятся один за другим. Запомни порядок и повтори его! С каждым раундом схема длиннее.
        </p>
        <button
          type="button"
          onClick={() => {
            playPop();
            startRound(0);
          }}
          className="toy-btn toy-blue font-display mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3.5 text-base font-extrabold text-white"
        >
          Начать работу
        </button>
      </div>
    );

  return (
    <div>
      <GameHeader title="Мастер кабеля" current={round} total={CABLE_ROUNDS} />
      <p className="mt-2 text-center text-sm font-extrabold text-[#3F5682]">
        {phase === "show" && "👀 Запоминай порядок…"}
        {phase === "input" && `👆 Твоя очередь: ${pos} из ${seq.length}`}
        {phase === "result" && (ok ? "✅ Схема собрана верно!" : "❌ Ой, провода перепутались")}
      </p>

      <div className="mt-4 rounded-3xl border-2 border-[#D5E6FF] bg-[#EEF4FF] p-4">
        <div className="grid grid-cols-6 gap-2 sm:gap-3">
          {WIRES.map((w, i) => {
            const on = lit === i;
            return (
              <button
                key={w.name}
                type="button"
                aria-label={w.name}
                disabled={phase !== "input"}
                onClick={() => tap(i)}
                style={{ backgroundColor: w.color }}
                className={`h-28 cursor-pointer rounded-2xl border-4 border-white shadow-md transition-all duration-150 disabled:cursor-default sm:h-36 ${
                  on ? "-translate-y-2 scale-110 shadow-xl ring-4 ring-white brightness-125" : phase === "show" ? "opacity-60" : ""
                }`}
              />
            );
          })}
        </div>
      </div>

      {phase === "result" && (
        <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <MascotNote
              tone={ok ? "good" : "bad"}
              text={
                ok
                  ? "Отличная память! Настоящий мастер умеет раскладывать провода в нужном порядке."
                  : "Ничего страшного! Инженеры тоже иногда ошибаются — главное, пробовать снова."
              }
            />
          </div>
          <NextButton onClick={nextRound} last={round + 1 === CABLE_ROUNDS} />
        </div>
      )}
    </div>
  );
}
