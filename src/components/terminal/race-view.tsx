"use client";

import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { accuracy, CODE, isNapping, press, rabbitAt, READY, seconds, tick, turtleAt, type Race } from "@/lib/terminal/race";
import { cn } from "@/lib/utils";

const BEST = "race-best";
const HANGUL = /[ㄱ-힣]/;

export function RaceView({ onQuit }: { onQuit: () => void }) {
  const [race, setRace] = useState(READY);
  const [isHangul, setIsHangul] = useState(false);
  const isRunning = race.startedAt !== null && !race.winner;
  const napping = isNapping(race) && isRunning;

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setRace((current) => tick(current, Date.now())), 100);
    return () => clearInterval(timer);
  }, [isRunning]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" || (event.ctrlKey && event.key === "c")) {
      event.preventDefault();
      return onQuit();
    }
    if (race.winner) {
      if (event.key !== "Enter") return;
      event.preventDefault();
      return setRace(READY);
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.nativeEvent.isComposing || event.key === "Process" || HANGUL.test(event.key)) return setIsHangul(true);
    if (event.key.length !== 1) return;
    event.preventDefault();
    setIsHangul(false);
    const next = press(race, event.key, Date.now());
    if (next.winner === "turtle") saveBest(next.elapsed);
    setRace(next);
  };

  const { text, isAlert, isWin } = isHangul ? HANGUL_MESSAGE : describe(race, napping);
  return (
    <div className="relative">
      <div className="flex items-baseline gap-4">
        <span className="font-bold text-text-strong">토끼와 거북이</span>
        <span className="text-text-dim tabular-nums">{seconds(race.elapsed)}</span>
        <span className="ml-auto text-xs text-text-dim">{race.winner ? "Enter 다시 하기 · Esc 나가기" : "Esc 그만하기"}</span>
      </div>
      <div className="mt-1 mb-3">
        <Lane at={rabbitAt(race)} label="토끼" color="border-hash" isMoving={isRunning && !napping} animal="🐇">
          {napping && <span className="text-[13px]"> 💤</span>}
        </Lane>
        <Lane at={turtleAt(race)} label="거북이" color="border-syntax-string" isMoving={false} animal="🐢" />
      </div>
      <div role="status" className={cn("mb-2.5", isAlert && "text-hash", isWin && "text-syntax-string")}>
        {text}
      </div>
      {CODE.map((line, index) => (
        <CodeLine key={line} number={index + 1} line={line} typed={race.typed - CODE.slice(0, index).join("").length} race={race} />
      ))}
      <input
        autoFocus
        aria-label="코드 치기"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        value=""
        onChange={() => {}}
        onKeyDown={onKeyDown}
        className="absolute bottom-0 left-0 size-px opacity-0"
      />
    </div>
  );
}

type LaneProps = { at: number; label: string; color: string; animal: string; isMoving: boolean; children?: ReactNode };

function Lane({ at, label, color, animal, isMoving, children }: LaneProps) {
  // 오른쪽 끝에는 깃발이 있다
  const position = `${at * 0.94}%`;
  return (
    <div className="relative h-[30px] border-b border-dashed border-guide">
      <span aria-hidden="true" className={cn("absolute -bottom-px left-0 border-b-2 transition-[width] duration-100 ease-linear", color)} style={{ width: position }} />
      <span role="img" aria-label={label} className="absolute bottom-px text-xl leading-6 whitespace-nowrap transition-[left] duration-100 ease-linear" style={{ left: position }}>
        <span className={cn("inline-block -scale-x-100", isMoving && "animate-hop")}>{animal}</span>
        {children}
      </span>
      <span aria-hidden="true" className="absolute right-0 bottom-px text-lg leading-6">
        🏁
      </span>
    </div>
  );
}

function CodeLine({ number, line, typed, race }: { number: number; line: string; typed: number; race: Race }) {
  const isCurrent = typed >= 0 && typed < line.length && !race.winner;
  const done = Math.max(0, typed);
  return (
    <div className="flex text-base leading-[27px]">
      <span aria-hidden="true" className="w-[34px] shrink-0 text-line-number">
        {number}
      </span>
      <span className="whitespace-pre">
        <span className="text-syntax-string">{line.slice(0, done)}</span>
        {isCurrent && <span className={cn("text-editor", race.isWrong ? "bg-hash" : "bg-text")}>{line[done]}</span>}
        <span className="text-text-dim">{line.slice(isCurrent ? done + 1 : done)}</span>
      </span>
    </div>
  );
}

type Message = { text: string; isAlert?: boolean; isWin?: boolean };
const HANGUL_MESSAGE: Message = { text: "한/영 키를 눌러 영문으로 바꿔 주세요.", isAlert: true };

function describe(race: Race, napping: boolean): Message {
  if (race.winner === "turtle") {
    const best = `최고 기록 ${seconds(readBest() ?? race.elapsed)}`;
    return { text: `🐢 거북이가 이겼습니다! ${seconds(race.elapsed)} · 정확도 ${accuracy(race)}% · ${best}`, isWin: true };
  }
  if (race.winner) return { text: "🐇 토끼가 먼저 도착했습니다. 틀리지 않으면 토끼가 더 오래 잡니다.", isAlert: true };
  if (race.startedAt === null) return { text: "아래 코드를 그대로 치면 거북이가 나아갑니다. 첫 글자를 치면 출발합니다." };
  if (napping) return { text: "토끼가 낮잠을 잡니다. 틀리면 일찍 깹니다." };
  if (rabbitAt(race) < 60) return { text: "토끼가 앞서갑니다. 서두르지 마세요." };
  return { text: "토끼가 깼습니다!", isAlert: true };
}

function readBest() {
  try {
    return Number(localStorage.getItem(BEST)) || null;
  } catch {
    return null;
  }
}

function saveBest(time: number) {
  try {
    localStorage.setItem(BEST, String(Math.min(time, readBest() ?? time)));
  } catch {
    // 저장할 수 없는 브라우저에서는 이번 기록만 보인다
  }
}
