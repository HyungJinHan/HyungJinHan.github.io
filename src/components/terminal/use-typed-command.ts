"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { finishRequest, useTerminalRequest } from "@/hooks/use-terminal";
import type { ShellSession } from "./use-shell-session";

const KEY_TIME = 90;

/** 부탁받은 명령을 사람이 치는 것처럼 한 글자씩 친다. 그 사이에 다른 것을 치면 멈춘다 */
export function useTypedCommand({ input, setInput, submit }: ShellSession) {
  const request = useTerminalRequest();
  const [started, setStarted] = useState<typeof request>(null);
  if (request && request !== started) {
    setStarted(request);
    setInput("");
  }

  const type = useEffectEvent((command: string) => {
    if (!command.startsWith(input)) return finishRequest();
    if (input !== command) return setInput(command.slice(0, input.length + 1));
    submit();
    finishRequest();
  });

  useEffect(() => {
    if (!request) return;
    const timer = setTimeout(() => type(request.command), KEY_TIME);
    return () => clearTimeout(timer);
  }, [request, input]);

  return request;
}
