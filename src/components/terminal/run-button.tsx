"use client";

import { runInTerminal } from "@/hooks/use-terminal";
import { LensButton } from "./lens-button";

/** 터미널이 있는 줄 모르는 사람을 터미널로 이어 준다 */
export const RunButton = () => <LensButton onClick={() => runInTerminal("whoami")}>터미널에서 실행</LensButton>;
