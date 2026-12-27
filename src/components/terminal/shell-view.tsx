"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { useRootData } from "@/hooks/use-root-data";
import { prompt, promptHeading } from "@/lib/terminal/commands";
import { Row, Spans } from "./line";
import type { ShellSession } from "./use-shell-session";
import { useTypedCommand } from "./use-typed-command";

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
