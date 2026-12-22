"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  finishLogin,
  forgetSession,
  hasSession,
  logout,
  NotOwnerError,
  restoreSession,
  startLogin,
  takeLoginCode,
  type Session,
} from "@/lib/admin/auth";
import { listPostFiles, TokenRejectedError } from "@/lib/admin/github";

/** 확인하는 순서. 화면에도 이 순서로 보인다 */
export type CheckStep = "owner" | "posts";

export type AdminState =
  | { name: "starting" }
  | { name: "login" }
  | { name: "checking"; step: CheckStep; failed: boolean }
  | { name: "denied" }
  | { name: "ready"; session: Session; files: Set<string> };

type LoginCode = ReturnType<typeof takeLoginCode>;

/** 돌아온 주소에서 확인 코드를 꺼내고 주소창에서 지운다 */
function receiveCode() {
  const code = takeLoginCode(location.search);
  if (location.search) history.replaceState(history.state, "", location.pathname);
  return code;
}

/** 확인 코드는 실패해도 다시 쓸 수 없다. 저장된 로그인은 연결되면 이어서 쓸 수 있다 */
const openSession = (code: LoginCode) => (code ? finishLogin(code) : restoreSession());

export function useAdmin() {
  const [state, setState] = useState<AdminState>({ name: "starting" });

  const check = useCallback(async (code: LoginCode) => {
    let step: CheckStep = "owner";
    const show = (failed = false) => setState({ name: "checking", step, failed });
    show();
    try {
      const session = await openSession(code);
      if (!session) return setState({ name: "login" });
      step = "posts";
      show();
      setState({ name: "ready", session, files: await listPostFiles(session.token) });
    } catch (error) {
      if (error instanceof NotOwnerError) {
        forgetSession();
        setState({ name: "denied" });
      } else if (error instanceof TokenRejectedError) {
        forgetSession();
        setState({ name: "login" });
      } else {
        show(true);
      }
    }
  }, []);

  const started = useRef(false);
  useEffect(() => {
    // 확인 코드는 한 번만 쓸 수 있다. 개발 모드는 이 부분을 두 번 실행한다
    if (started.current) return;
    started.current = true;
    const code = receiveCode();
    // 저장소와 주소는 브라우저에만 있어 화면이 뜬 다음에 본다
    queueMicrotask(() => (code || hasSession() ? check(code) : setState({ name: "login" })));
  }, [check]);

  return {
    state,
    login: async (options: Parameters<typeof startLogin>[0]) => location.assign(await startLogin(options)),
    /** 저장된 로그인이 있으면 이어서 확인하고, 없으면 처음부터 */
    retry: () => (hasSession() ? check(null) : setState({ name: "login" })),
    logout: () => {
      if (state.name === "ready") logout(state.session);
      setState({ name: "login" });
    },
  };
}
