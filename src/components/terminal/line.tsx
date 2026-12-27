"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { runInTerminal } from "@/hooks/use-terminal";
import type { Line, Span, Tone } from "@/lib/terminal/commands";
import { cn } from "@/lib/utils";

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

const isHeading = (line: Line) => line.some(({ tone }) => tone === "rule");

/** 지금 폴더를 적는 줄은 오른쪽 끝까지 선을 긋는다. 길면 폴더 이름을 줄인다 */
export const Row = ({ line, onFill }: { line: Line } & OnFill) => (
  <div className={isHeading(line) ? "flex items-center pt-1 whitespace-pre *:shrink-0 *:nth-[-n+2]:min-w-[2ch] *:nth-[-n+2]:shrink *:nth-[-n+2]:truncate first:pt-0" : "wrap-anywhere whitespace-pre-wrap"}>
    <Spans line={line} onFill={onFill} />
  </div>
);

type OnFill = { onFill?: (command: string) => void };

export const Spans = ({ line, onFill }: { line: Line } & OnFill) => line.map((span, index) => <Text key={index} {...span} onFill={onFill} />);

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
