"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  currentSession,
  finishLogin,
  forgetSession,
  isKept,
  logout,
  NotOwnerError,
  restoreSession,
  startDemo,
  startLogin,
  takeLoginCode,
  type Session,
} from "@/lib/admin/auth";
import { loadContent, type Content } from "@/lib/admin/content";
import { TokenRejectedError } from "@/lib/admin/github";
import type { DeployedPost } from "@/lib/admin/posts";

/** 확인하는 순서. 화면에도 이 순서로 보인다 */
export type CheckStep = "owner" | "posts";

export type AdminState =
  | { name: "starting" }
  | { name: "login" }
  | { name: "checking"; step: CheckStep; failed: boolean }
  | { name: "denied" }
  /** 로그인해 둔 채로 다시 열었다 */
  | { name: "loading"; session: Session }
  /** expired 는 쓰는 도중에 로그인이 끝난 것이다. 쓰던 화면은 그대로 둔다 */
  | { name: "ready"; session: Session; content: Content; expired?: { keep: boolean } };

type LoginCode = ReturnType<typeof takeLoginCode>;

/** 돌아온 주소에서 확인 코드를 꺼내고 주소창에서 지운다 */
function receiveCode() {
  const code = takeLoginCode(location.search);
  if (location.search) history.replaceState(history.state, "", location.pathname + (code?.hash ?? location.hash));
  return code;
}

/** 확인 코드는 실패해도 다시 쓸 수 없다. 저장된 로그인은 연결되면 이어서 쓸 수 있다 */
const openSession = (code: LoginCode) => (code ? finishLogin(code) : restoreSession());

export function useAdmin(deployed: DeployedPost[]) {
  const [state, setState] = useState<AdminState>({ name: "starting" });

  /** 확인하는 도중에 로그아웃하면 뒤늦게 온 답을 버린다 */
  const run = useRef(0);

  const check = useCallback(
    async (code: LoginCode) => {
      const id = ++run.current;
      const show = (next: AdminState) => id === run.current && setState(next);
      const saved = code ? null : currentSession();
      let step: CheckStep = "owner";
      const showStep = () => show(saved ? { name: "loading", session: saved } : { name: "checking", step, failed: false });
      showStep();
      try {
        const session = await openSession(code);
        if (!session) return show({ name: "login" });
        step = "posts";
        showStep();
        show({ name: "ready", session, content: (await loadContent(session.token, deployed)).content });
      } catch (error) {
        const denied = error instanceof NotOwnerError;
        if (denied || error instanceof TokenRejectedError) {
          forgetSession();
          show({ name: denied ? "denied" : "login" });
        } else {
          show({ name: "checking", step, failed: true });
        }
      }
    },
    [deployed],
  );

  const started = useRef(false);
  useEffect(() => {
    // 확인 코드는 한 번만 쓸 수 있다. 개발 모드는 이 부분을 두 번 실행한다
    if (started.current) return;
    started.current = true;
    const code = receiveCode();
    // 저장소와 주소는 브라우저에만 있어 화면이 뜬 다음에 본다
    queueMicrotask(() => (code || currentSession() ? check(code) : setState({ name: "login" })));
  }, [check]);

  const token = state.name === "ready" ? state.session.token : undefined;
  const update = useCallback((change: (state: Extract<AdminState, { name: "ready" }>) => AdminState) => {
    setState((last) => (last.name === "ready" ? change(last) : last));
  }, []);

  /** 쓸 수 있는 토큰. 오래 쓰다 보면 끝나 있어 새로 받고, 받지 못하면 다시 로그인하게 하고 null */
  const renew = useCallback(
    async (rejected = false) => {
      const keep = isKept();
      const next = await restoreSession();
      if (next && !(rejected && next.token === token)) {
        update((last) => (last.session.token === next.token ? last : { ...last, session: next }));
        return next.token;
      }
      forgetSession();
      update((last) => ({ ...last, expired: { keep } }));
      return null;
    },
    [token, update],
  );

  return {
    state,
    renew,
    login: async (options: Parameters<typeof startLogin>[0]) => location.assign(await startLogin(options)),
    demo: () => {
      startDemo();
      check(null);
    },
    /** 저장된 로그인이 있으면 이어서 확인하고, 없으면 처음부터 */
    retry: () => (currentSession() ? check(null) : setState({ name: "login" })),
    /** 쓰는 도중에 GitHub 이 토큰을 받아 주지 않았다. 새 토큰을 받으면 하던 일이 이어진다 */
    expire: useCallback(() => void renew(true).catch(() => {}), [renew]),
    dismissExpired: () => update((last) => ({ ...last, expired: undefined })),
    changeContent: useCallback(
      (change: (content: Content) => Partial<Content>) => update((last) => ({ ...last, content: { ...last.content, ...change(last.content) } })),
      [update],
    ),
    /** 저장소를 다시 읽는다 */
    refresh: useCallback(
      async (token: string) => {
        const { files, content } = await loadContent(token, deployed);
        update((last) => ({ ...last, content }));
        return files;
      },
      [deployed, update],
    ),
    logout: () => {
      run.current++;
      const session = currentSession();
      if (session) logout(session);
      setState({ name: "login" });
    },
  };
}
