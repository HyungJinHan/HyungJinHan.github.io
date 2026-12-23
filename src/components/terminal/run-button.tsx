"use client";

import { runInTerminal } from "@/hooks/use-terminal";

/** 코드 위의 «실행». 터미널이 있는 줄 모르는 사람을 터미널로 이어 준다 */
export const RunButton = () => (
  <button type="button" onClick={() => runInTerminal("whoami")} className="flex items-center gap-[5px] transition-colors hover:text-link">
    <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" className="fill-none stroke-syntax-string stroke-[1.4]" strokeLinejoin="round">
      <path d="M2 1.2l6.5 3.8L2 8.8z" />
    </svg>
    터미널에서 실행
  </button>
);
