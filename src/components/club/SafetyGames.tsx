"use client";

import { useMemo, useRef, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { playOops, playPop, playStar, playSuccess } from "../../utils/sounds";
import { GameHeader, MascotNote, NextButton, ResultCard, pickRandom, shuffle, type MiniGameProps } from "./shared";

/* =========================================================
   1. ФЕЙК ИЛИ ПРАВДА?
   ========================================================= */

interface Message {
  from: string;
  text: string;
  fake: boolean;
  why: string;
}

const MESSAGES: Message[] = [
  { from: "Приз-Сервис", text: "🎉 Ты выиграл самокат! Срочно введи адрес и пароль от аккаунта, чтобы получить приз!", fake: true, why: "Настоящие призы никогда не просят пароль. Это ловушка!" },
  { from: "Школьный чат", text: "Завтра на информатике берём тетради. Не забудьте принести, ребята!", fake: false, why: "Обычное сообщение от школы — без ссылок и просьб о секретах." },
  { from: "Новый «друг» из игры", text: "Привет! Скинь фото своего дома и напиши, когда родителей не бывает дома.", fake: true, why: "Незнакомцам нельзя рассказывать о доме и родителях. Нужно сказать взрослым." },
  { from: "Безопасность аккаунта", text: "⚠️ Твой аккаунт заблокирован! Перейди по ссылке и введи пароль за 5 минут!", fake: true, why: "Спешка — главный признак обмана. Настоящая поддержка так не пугает." },
  { from: "Учительница", text: "Домашнее задание лежит в школьном дневнике. Выполните до пятницы.", fake: false, why: "Знакомый взрослый, понятная просьба, никаких «срочных» ссылок." },
  { from: "Бесплатные алмазы", text: "Нажми и скачай «программу-взломщик» — получишь 10 000 алмазов бесплатно!", fake: true, why: "Такие программы — это вирусы. Бесплатные алмазы за скачивание не дают." },
  { from: "Друг Саша", text: "Погнали сегодня в нашу игру в 18:00? Я уже зашёл на сервер!", fake: false, why: "Знакомый друг предлагает вместе поиграть — всё в порядке." },
  { from: "Поддержка игры", text: "Мы никогда не просим пароль. Если кто-то просит — расскажи родителям.", fake: false, why: "Это правильное напоминание о безопасности, без ссылок и подвохов." },
  { from: "Счастливый посетитель", text: "Ты наш миллионный посетитель! Жми СРОЧНО, пока приз не исчез!", fake: true, why: "«Срочно» и «миллионный посетитель» — классические уловки обманщиков." },
  { from: "Бабушка", text: "Видела твой рисунок — он очень красивый! Горжусь тобой 💙", fake: false, why: "Тёплое сообщение от близкого человека." },
];

export function FakeGame({ onFinish, onRestart }: MiniGameProps) {
  const rounds = useMemo(() => pickRandom(MESSAGES, 8), []);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = rounds[step];
  const answered = answer !== null;
  const correct = answered && answer === current.fake;

  const choose = (saidFake: boolean) => {
    if (answered) return;
    setAnswer(saidFake);
    if (saidFake === current.fake) {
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
      setAnswer(null);
    } else {
      setFinished(true);
      playStar();
      onFinish(score, rounds.length);
    }
  };

  if (finished) return <ResultCard activityId="club-fake" score={score} max={rounds.length} onRestart={onRestart} />;

  return (
    <div>
      <GameHeader
        title="Фейк или правда?"
        hint="Прочитай сообщение и реши: это обман или всё в порядке?"
        current={step}
        total={rounds.length}
      />

      <div className="mt-5 rounded-3xl border-2 border-[#D5E6FF] bg-[#F7FAFF] p-5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5BD8]">✉️ Сообщение от: {current.from}</p>
        <p className="font-display mt-2 text-lg font-extrabold leading-snug text-[#0E1B3D] sm:text-xl">{current.text}</p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          { fake: true, label: "🚩 Это фейк!", base: "border-rose-200 bg-rose-50 text-rose-900 hover:border-rose-400" },
          { fake: false, label: "✅ Всё в порядке", base: "border-[#C2EED5] bg-[#EEFCF4] text-[#083B1F] hover:border-[#00B853]" },
        ].map((b) => {
          const picked = answered && answer === b.fake;
          const isRight = answered && current.fake === b.fake;
          let style = b.base;
          if (answered) {
            style = isRight
              ? "border-[#00B853] bg-[#E7FBEF] text-[#083B1F]"
              : picked
                ? "border-rose-400 bg-rose-50 text-rose-900"
                : "border-slate-200 bg-slate-50 text-slate-400";
          }
          return (
            <button
              key={String(b.fake)}
              type="button"
              disabled={answered}
              onClick={() => choose(b.fake)}
              className={`font-display flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left text-base font-extrabold transition-all disabled:cursor-default ${style}`}
            >
              <span>{b.label}</span>
              {answered && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#00A84B]" />}
              {answered && picked && !isRight && <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <MascotNote tone={correct ? "good" : "bad"} text={`${correct ? "Верно! " : "Не совсем. "}${current.why}`} />
          </div>
          <NextButton onClick={next} last={step + 1 === rounds.length} />
        </div>
      )}
    </div>
  );
}

/* =========================================================
   2. СЕКРЕТ ИЛИ НЕТ?  (сортировка карточек по корзинам)
   ========================================================= */

interface SortItem {
  id: string;
  emoji: string;
  label: string;
  secret: boolean;
}

const SORT_ITEMS: SortItem[] = [
  { id: "pass", emoji: "🔑", label: "Пароль от игры", secret: true },
  { id: "addr", emoji: "🏠", label: "Домашний адрес", secret: true },
  { id: "phone", emoji: "📱", label: "Номер телефона", secret: true },
  { id: "sms", emoji: "💬", label: "Код из СМС", secret: true },
  { id: "card", emoji: "💳", label: "Данные банковской карты", secret: true },
  { id: "passport", emoji: "🪪", label: "Фото документов", secret: true },
  { id: "alone", emoji: "🕒", label: "Когда дома нет взрослых", secret: true },
  { id: "color", emoji: "🎨", label: "Любимый цвет", secret: false },
  { id: "cartoon", emoji: "🎬", label: "Любимый мультфильм", secret: false },
  { id: "nick", emoji: "🦝", label: "Придуманный ник «ТурбоЕнот»", secret: false },
  { id: "food", emoji: "🍕", label: "Любимая еда", secret: false },
  { id: "hobby", emoji: "⚽", label: "Хобби: футбол", secret: false },
  { id: "animal", emoji: "🐶", label: "Любимое животное", secret: false },
  { id: "book", emoji: "📚", label: "Любимая книжка", secret: false },
];

export function SortGame({ onFinish, onRestart }: MiniGameProps) {
  const items = useMemo(() => {
    const secrets = pickRandom(SORT_ITEMS.filter((i) => i.secret), 5);
    const safe = pickRandom(SORT_ITEMS.filter((i) => !i.secret), 5);
    return shuffle([...secrets, ...safe]);
  }, []);
  const [placed, setPlaced] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ text: string; tone: "info" | "good" | "bad" }>({
    text: "Выбери карточку, а потом нажми на корзину: это секрет или можно рассказать?",
    tone: "info",
  });
  const [finished, setFinished] = useState(false);
  const doneRef = useRef(false);

  const total = items.length;
  const score = Math.max(0, total - mistakes);

  const drop = (secret: boolean) => {
    if (!selected) {
      playPop();
      setMsg({ text: "Сначала выбери карточку из списка ниже ⬇️", tone: "info" });
      return;
    }
    const item = items.find((i) => i.id === selected);
    if (!item) return;
    if (item.secret === secret) {
      playSuccess();
      const nextPlaced = [...placed, item.id];
      setPlaced(nextPlaced);
      setSelected(null);
      setMsg({
        text: secret
          ? `«${item.label}» — это секрет! Знать его могут только ты и родители.`
          : `«${item.label}» — можно рассказывать, это не опасно.`,
        tone: "good",
      });
      if (nextPlaced.length === total && !doneRef.current) {
        doneRef.current = true;
        window.setTimeout(() => {
          setFinished(true);
          playStar();
          onFinish(Math.max(0, total - mistakes), total);
        }, 900);
      }
    } else {
      playOops();
      setMistakes((m) => m + 1);
      setSelected(null);
      setMsg({
        text: item.secret
          ? `Ой! «${item.label}» нельзя рассказывать в сети — это личный секрет.`
          : `«${item.label}» — безобидная информация, её можно рассказать.`,
        tone: "bad",
      });
    }
  };

  if (finished) return <ResultCard activityId="club-sort" score={score} max={total} onRestart={onRestart} />;

  const pool = items.filter((i) => !placed.includes(i.id));
  const inBasket = (secret: boolean) => items.filter((i) => placed.includes(i.id) && i.secret === secret);

  return (
    <div>
      <GameHeader
        title="Секрет или нет?"
        hint={`Рассортируй ${total} карточек. Осталось: ${pool.length} · ошибок: ${mistakes}`}
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          { secret: true, title: "🔒 Секрет — только родителям", base: "border-rose-200 bg-rose-50", chip: "bg-rose-100 text-rose-800" },
          { secret: false, title: "💬 Можно рассказать", base: "border-[#C2EED5] bg-[#EEFCF4]", chip: "bg-[#D7F5E3] text-[#0A6B35]" },
        ].map((b) => (
          <button
            key={String(b.secret)}
            type="button"
            onClick={() => drop(b.secret)}
            className={`min-h-[120px] cursor-pointer rounded-3xl border-2 border-dashed p-3.5 text-left transition-all hover:-translate-y-0.5 ${b.base} ${
              selected ? "ring-4 ring-[#0F5BD8]/20" : ""
            }`}
          >
            <span className="font-display block text-sm font-black text-[#0E1B3D]">{b.title}</span>
            <span className="mt-2 flex flex-wrap gap-1.5">
              {inBasket(b.secret).map((i) => (
                <span key={i.id} className={`animate-bubble-pop rounded-full px-2.5 py-1 text-xs font-extrabold ${b.chip}`}>
                  {i.emoji} {i.label}
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {pool.map((i) => (
          <button
            key={i.id}
            type="button"
            onClick={() => {
              playPop();
              setSelected(i.id);
            }}
            className={`cursor-pointer rounded-2xl border-2 px-3.5 py-2.5 text-sm font-extrabold transition-all ${
              selected === i.id
                ? "scale-105 border-[#0F5BD8] bg-[#EAF2FF] text-[#0F5BD8] shadow-md"
                : "border-[#D5E6FF] bg-white text-[#0E1B3D] hover:border-[#0F5BD8]"
            }`}
          >
            <span className="mr-1.5 text-lg">{i.emoji}</span>
            {i.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <MascotNote key={msg.text} text={msg.text} tone={msg.tone} />
      </div>
    </div>
  );
}

/* =========================================================
   3. ЧТО ЛИШНЕЕ?
   ========================================================= */

interface OddRow {
  options: { emoji: string; label: string }[];
  odd: number;
  why: string;
}

const ODD_ROWS: OddRow[] = [
  { options: [{ emoji: "🍎", label: "Яблоко" }, { emoji: "🍌", label: "Банан" }, { emoji: "🍇", label: "Виноград" }, { emoji: "🔌", label: "Розетка" }], odd: 3, why: "Яблоко, банан и виноград — фрукты, а розетка — нет." },
  { options: [{ emoji: "🖱️", label: "Мышка" }, { emoji: "⌨️", label: "Клавиатура" }, { emoji: "🖥️", label: "Монитор" }, { emoji: "🥾", label: "Ботинок" }], odd: 3, why: "Ботинок не относится к компьютеру." },
  { options: [{ emoji: "🐧", label: "Пингвин" }, { emoji: "🦅", label: "Орёл" }, { emoji: "🐟", label: "Рыба" }, { emoji: "🦜", label: "Попугай" }], odd: 2, why: "Пингвин, орёл и попугай — птицы, а рыба — нет." },
  { options: [{ emoji: "🔐", label: "Крепкий пароль" }, { emoji: "🛡️", label: "Антивирус" }, { emoji: "🎁", label: "«Приз» за клик" }, { emoji: "🔒", label: "Замок на аккаунте" }], odd: 2, why: "Пароль, антивирус и замок защищают, а «приз за клик» — ловушка." },
  { options: [{ emoji: "📶", label: "Wi-Fi" }, { emoji: "🔌", label: "Кабель" }, { emoji: "📡", label: "Антенна" }, { emoji: "🍕", label: "Пицца" }], odd: 3, why: "Wi-Fi, кабель и антенна передают сигнал, а пицца — нет." },
  { options: [{ emoji: "2️⃣", label: "2" }, { emoji: "4️⃣", label: "4" }, { emoji: "7️⃣", label: "7" }, { emoji: "6️⃣", label: "6" }], odd: 2, why: "2, 4 и 6 — чётные числа, а 7 — нечётное." },
  { options: [{ emoji: "🚗", label: "Машина" }, { emoji: "🚲", label: "Велосипед" }, { emoji: "🚀", label: "Ракета" }, { emoji: "🏠", label: "Дом" }], odd: 3, why: "Машина, велосипед и ракета — транспорт, а дом стоит на месте." },
  { options: [{ emoji: "🔴", label: "Красный" }, { emoji: "🔵", label: "Синий" }, { emoji: "🟩", label: "Квадрат" }, { emoji: "🟢", label: "Зелёный" }], odd: 2, why: "Красный, синий и зелёный — цвета, а квадрат — фигура." },
  { options: [{ emoji: "🌧️", label: "Дождь" }, { emoji: "❄️", label: "Снег" }, { emoji: "☀️", label: "Солнце" }, { emoji: "💻", label: "Ноутбук" }], odd: 3, why: "Дождь, снег и солнце — погода, а ноутбук — техника." },
  { options: [{ emoji: "🦝", label: "Енот" }, { emoji: "🐱", label: "Кот" }, { emoji: "🐶", label: "Собака" }, { emoji: "🌳", label: "Дерево" }], odd: 3, why: "Енот, кот и собака — животные, а дерево — растение." },
];

export function OddGame({ onFinish, onRestart }: MiniGameProps) {
  const rounds = useMemo(
    () =>
      pickRandom(ODD_ROWS, 8).map((row) => {
        const entries = row.options.map((o, i) => ({ ...o, isOdd: i === row.odd }));
        return { options: shuffle(entries), why: row.why };
      }),
    []
  );
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const row = rounds[step];
  const answered = picked !== null;
  const correct = answered && row.options[picked].isOdd;

  const choose = (idx: number) => {
    if (answered) return;
    setPicked(idx);
    if (row.options[idx].isOdd) {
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

  if (finished) return <ResultCard activityId="club-odd" score={score} max={rounds.length} onRestart={onRestart} />;

  return (
    <div>
      <GameHeader title="Что лишнее?" hint="Найди предмет, который не подходит к остальным." current={step} total={rounds.length} />

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {row.options.map((o, idx) => {
          let style = "border-[#D5E6FF] bg-[#F7FAFF] hover:border-[#0F5BD8] hover:bg-[#EDF4FF]";
          if (answered) {
            if (o.isOdd) style = "border-[#00B853] bg-[#E7FBEF]";
            else if (picked === idx) style = "border-rose-400 bg-rose-50";
            else style = "border-slate-200 bg-slate-50 opacity-60";
          }
          return (
            <button
              key={o.label}
              type="button"
              disabled={answered}
              onClick={() => choose(idx)}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-3xl border-2 p-4 text-center transition-all disabled:cursor-default ${style}`}
            >
              <span className="text-5xl leading-none">{o.emoji}</span>
              <span className="font-display text-sm font-extrabold text-[#0E1B3D]">{o.label}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <MascotNote tone={correct ? "good" : "bad"} text={`${correct ? "Точно! " : "Почти! "}${row.why}`} />
          </div>
          <NextButton onClick={next} last={step + 1 === rounds.length} />
        </div>
      )}
    </div>
  );
}
