"use client";

import { createContext, use } from "react";
import { useRootData } from "@/hooks/use-root-data";
import { homeHeading, prompt } from "@/lib/terminal/commands";
import { Row, Spans } from "./line";

/** 폴더 줄에 적을 글의 수. 아직 모르면 적지 않는다 */
export const PostCount = createContext<number | undefined>(undefined);

/** 창의 내용이 터미널에서 이 명령을 쳐서 나온 것처럼 보이게 하는 줄 */
export function CommandLine({ command }: { command: string }) {
  const os = useRootData("os", "mac");
  return (
    <div aria-hidden="true" className="font-mono text-sm leading-6">
      {homeHeading(os, use(PostCount)).map((line, index) => (
        <Row key={index} line={line} />
      ))}
      <div className="wrap-anywhere">
        <Spans line={prompt(os, [])} />
        {command}
      </div>
    </div>
  );
}
