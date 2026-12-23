"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useShell } from "@/components/editor/shell-context";
import { useSetting } from "@/hooks/use-root-data";
import { complete, prompt, run, WELCOME, type Line, type Owner } from "@/lib/terminal/commands";

export type Game = "race" | "swim";
export type ShellSession = ReturnType<typeof useShellSession>;

/** 터미널에 나온 글, 친 명령, 지금 폴더 */
export function useShellSession(owner: Owner, onGame: (game: Game) => void) {
  const router = useRouter();
  const { folders } = useShell();
  const [, setTheme] = useSetting("themeChoice", "auto");
  const [lines, setLines] = useState<Line[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  /** 위 화살표로 거슬러 올라간 자리. history.length 면 새로 치는 중 */
  const [at, setAt] = useState(0);

  const echo = (): Line => [...prompt(currentSystem(), cwd), { text: input, tone: "text" }];
  const print = (added: Line[]) => setLines((shown) => [...shown, echo(), ...added]);

  const submit = () => {
    const { lines: result, cwd: next, effect } = run(input, { folders, cwd, owner, os: currentSystem() });
    const commands = input.trim() ? [...history, input] : history;
    setHistory(commands);
    setAt(commands.length);
    setInput("");
    if (next) setCwd(next);
    if (effect?.type === "clear") return setLines([]);
    if (effect?.type === "theme") {
      const isDark = document.documentElement.dataset.theme === "dark";
      setTheme(isDark ? "light" : "dark");
      return print([[{ text: `${isDark ? "밝은" : "어두운"} 테마로 바꿨습니다.`, tone: "text" }]]);
    }
    print(result);
    if (effect?.type === "open") router.push(effect.url);
    if (effect?.type === "race" || effect?.type === "swim") onGame(effect.type);
  };

  const fill = () => {
    const { input: filled, choices } = complete(input, { folders, cwd });
    setInput(filled);
    if (choices.length) print(choices);
  };

  const recall = (step: -1 | 1) => {
    const next = Math.min(history.length, Math.max(0, at + step));
    setAt(next);
    setInput(history[next] ?? "");
  };

  return { lines, input, cwd, setInput, submit, fill, recall, clear: () => setLines([]) };
}

const currentSystem = () => document.documentElement.dataset.os as "mac" | "windows" | "linux";
