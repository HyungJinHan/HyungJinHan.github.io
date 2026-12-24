"use client";

import Link from "next/link";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useRootData } from "@/hooks/use-root-data";
import { runInTerminal } from "@/hooks/use-terminal";
import { prompt, promptHeading, type Line, type Span, type Tone } from "@/lib/terminal/commands";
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
  here: "font-bold text-link",
  rule: "mx-2.5 flex-1 border-t border-text-dim/60",
};

export function ShellView({ session }: { session: ShellSession }) {
  const { t } = useTranslation();
  const os = useRootData("os", "mac");
  const { lines, input, cwd, folders, setInput, submit, fill, recall, clear } = session;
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
          <Row key={index} line={line} onFill={setInput} />
        ))}
        {promptHeading(os, { folders, cwd }).map((line, index) => (
          <Row key={`heading ${index}`} line={line} />
        ))}
      </div>
      <div className="flex">
        <span className="shrink-0 whitespace-pre">
          <Spans line={prompt(os, cwd)} />
        </span>
        <input
          ref={field}
          autoFocus
          aria-label={t("터미널 명령")}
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

const isHeading = (line: Line) => line.some(({ tone }) => tone === "rule");

/** 지금 폴더를 적는 줄은 오른쪽 끝까지 선을 긋는다 */
const Row = ({ line, onFill }: { line: Line } & OnFill) => (
  <div className={isHeading(line) ? "flex items-center pt-1 whitespace-pre first:pt-0" : "wrap-anywhere whitespace-pre-wrap"}>
    <Spans line={line} onFill={onFill} />
  </div>
);

type OnFill = { onFill?: (command: string) => void };

const Spans = ({ line, onFill }: { line: Line } & OnFill) => line.map((span, index) => <Text key={index} {...span} onFill={onFill} />);

function Text({ text, tone, href, isWide, command, onFill }: Span & OnFill) {
  const className = cn(TONE[tone], isWide && "inline-block min-w-[110px] pr-3");
  if (command) {
    return (
      <button type="button" onClick={() => (command.endsWith(" ") ? onFill?.(command) : runInTerminal(command))} className={cn(className, "text-left hover:underline")}>
        {text}
      </button>
    );
  }
  if (!href) return <span className={className}>{text}</span>;
  if (href.startsWith("https://")) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cn(className, "hover:underline")}>
        {text}
        <Icon name="external" size={13} className="ml-1.5 inline align-[-1px]" />
      </a>
    );
  }
  return (
    <Link href={href} prefetch={false} className={cn(className, "hover:underline")}>
      {text}
    </Link>
  );
}
