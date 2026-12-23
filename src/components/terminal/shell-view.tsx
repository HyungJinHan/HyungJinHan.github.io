"use client";

import Link from "next/link";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { useRootData } from "@/hooks/use-root-data";
import { runInTerminal } from "@/hooks/use-terminal";
import { prompt, type Line, type Span, type Tone } from "@/lib/terminal/commands";
import { cn } from "@/lib/utils";
import type { ShellSession } from "./use-shell-session";
import { useTypedCommand } from "./use-typed-command";

const TONE: Record<Tone, string> = {
  text: "text-text",
  dim: "text-text-dim",
  string: "text-syntax-string",
  folder: "text-folder",
  link: "text-link",
  error: "text-hash",
  mark: "bg-selected text-text-strong",
};

export function ShellView({ session }: { session: ShellSession }) {
  const os = useRootData("os", "mac");
  const { lines, input, cwd, setInput, submit, fill, recall, clear } = session;
  const field = useRef<HTMLInputElement>(null);
  const request = useTypedCommand(session);

  useEffect(() => {
    if (request) field.current?.focus({ preventScroll: true });
  }, [request]);

  const onKeyDown = (event: KeyboardEvent) => {
    // 한글을 조합하는 중의 Enter 는 글자를 끝내는 것이지 명령을 보내는 것이 아니다
    if (event.nativeEvent.isComposing) return;
    const action = {
      Enter: submit,
      Tab: event.shiftKey ? undefined : fill,
      ArrowUp: () => recall(-1),
      ArrowDown: () => recall(1),
      l: event.ctrlKey ? clear : undefined,
    }[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  return (
    <>
      <div role="log">
        {lines.map((line, index) => (
          <div key={index} className="wrap-anywhere whitespace-pre-wrap">
            <Spans line={line} onFill={setInput} />
          </div>
        ))}
      </div>
      <div className="flex">
        <span className="shrink-0 whitespace-pre">
          <Spans line={prompt(os, cwd)} />
        </span>
        <input
          ref={field}
          autoFocus
          aria-label="터미널 명령"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent outline-none"
        />
      </div>
    </>
  );
}

type OnFill = { onFill?: (command: string) => void };

const Spans = ({ line, onFill }: { line: Line } & OnFill) => line.map((span, index) => <Text key={index} {...span} onFill={onFill} />);

function Text({ text, tone, href, isWide, command, onFill }: Span & OnFill) {
  const className = cn(TONE[tone], isWide && "inline-block min-w-[110px]");
  if (command) {
    return (
      <button type="button" onClick={() => (command.endsWith(" ") ? onFill?.(command) : runInTerminal(command))} className={cn(className, "text-left hover:underline")}>
        {text}
      </button>
    );
  }
  if (!href) return <span className={className}>{text}</span>;
  return (
    <Link href={href} prefetch={false} className={cn(className, "hover:underline")}>
      {text}
    </Link>
  );
}
