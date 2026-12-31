"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { isDesktop } from "@/hooks/use-media";
import { closeTerminal, openTerminal } from "@/hooks/use-terminal";
import { ConnectionError } from "@/lib/admin/auth";
import { isDemo } from "@/lib/admin/demo";
import { DeployError, type DeployStep } from "@/lib/admin/deploy";
import { RequestError, TokenRejectedError } from "@/lib/admin/github";
import { ConflictError } from "@/lib/admin/plan";
import { changesPath, readRoute } from "@/lib/admin/route";
import { t } from "@/lib/i18n";
import { holdRenewal } from "@/lib/renew";
import { compareVersions, particleOf } from "@/lib/template/versions";
import type { Pick } from "@/lib/update/merge";
import type { MadeCommit } from "@/lib/update/made";
import { clashKeys, isWorkflow, makePlan, mapFew, resolve, type Picks, type ReadBlob, type UpdateFile } from "@/lib/update/plan";
import { createRemote, markUpdate, type Applied, type Permission, type Remote } from "@/lib/update/remote";
import { canRevert } from "@/lib/update/revert";

export type Plan = {
  /** revert 는 업데이트하기 전으로 되돌린다 */
  kind: "update" | "revert";
  from: string;
  to: string;
  files: UpdateFile[];
  read: ReadBlob;
  permission: Permission;
};
export type Progress = { kind: Plan["kind"]; from: string; to: string; startedAt: number; /** 저장해서 생긴 커밋 */ sha?: string } & { step: "save" | DeployStep | "done"; failure?: { message: string; url?: string } };

/** 방금 끝난 일. 열려 있는 화면은 아직 그 앞 버전이다 */
export type Finished = { kind: Plan["kind"]; to: string } & { /** 아직 축하하지 않았다 */ isNew: boolean };
/** 저장소에 있는 템플릿. applied 는 되돌릴 수 있는 업데이트 */
export type TemplateStatus = { current: string; latest: string; applied: Applied | null };

type Options = { isOpen: boolean; /** 쓰고 있는 버전과 되돌리기를 보이는 화면이 열렸다 */ isStatusOpen: boolean; /** 체험할 때 볼 경우 */ sample?: string; installed: string; token: string; renew: () => Promise<string | null>; onExpire: () => void };

const ALLOWED: Permission = { isAllowed: true };

function explain(error: unknown) {
  if (error instanceof ConflictError) return t("그 사이 GitHub의 파일이 바뀌었습니다. 바뀔 내용을 다시 확인해 주세요.");
  if (error instanceof TokenRejectedError) return t("로그인이 만료됐습니다.");
  if (error instanceof RequestError && [403, 404].includes(error.status)) return t("GitHub가 저장을 거절했습니다. 글 관리 앱의 저장소 권한을 확인해 주세요.");
  if (error instanceof ConnectionError) return t("GitHub에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
  return error instanceof Error ? error.message : t("업데이트하지 못했습니다.");
}

async function planUpdate(remote: Remote, from: string, to: string): Promise<Plan> {
  const [base, theirs, mine] = await Promise.all([remote.files("template", `v${from}`), remote.files("template", `v${to}`), remote.files("mine")]);
  const read: ReadBlob = (side, sha) => remote.read(side === "mine" ? "mine" : "template", sha);
  return finishPlan(remote, { kind: "update", from, to, files: await makePlan({ base, theirs, mine }, read), read });
}

/** 업데이트한 커밋에서 그 앞으로 가는 것을 새 버전처럼 다룬다. 그 뒤에 쓴 글과 고친 줄은 남는다 */
async function planRevert(remote: Remote): Promise<Plan> {
  const applied = await remote.applied();
  if (!applied) throw new Error(t("되돌릴 업데이트를 찾지 못했습니다."));
  const [base, theirs, mine] = await Promise.all([remote.files("mine", applied.commit), remote.files("mine", applied.parent), remote.files("mine")]);
  const read: ReadBlob = (_, sha) => remote.read("mine", sha);
  return finishPlan(remote, { kind: "revert", from: applied.to, to: applied.from, files: await makePlan({ base, theirs, mine }, read), read });
}

/** 업데이트할 것이 없으면 쓰고 있는 버전과 되돌리기가 있는 화면으로 보낸다. 그 사이 다른 화면으로 옮겼으면 그대로 둔다 */
function leave() {
  if (readRoute(location.hash).screen === "update") location.replace(changesPath());
}

const finishPlan = async (remote: Remote, plan: Omit<Plan, "permission">): Promise<Plan> => ({
  ...plan,
  permission: plan.files.some(isWorkflow) ? await remote.permission() : ALLOWED,
});

async function readVersion(remote: Remote) {
  const file = (await remote.files("mine")).find(({ path }) => path === "package.json");
  const { version } = file ? JSON.parse(await (await remote.read("mine", file.sha)).text()) : { version: "" };
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(t("쓰고 있는 버전을 알 수 없습니다. package.json의 version을 확인해 주세요."));
  return version as string;
}

/** 템플릿의 새 버전을 내 저장소에 넣는다. 다른 화면으로 옮겨도 이어지도록 글 관리 화면 전체에 하나만 둔다 */
export function useTemplateUpdate({ isOpen, isStatusOpen, sample, installed, token, renew, onExpire }: Options) {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  /** 화면에서 지운 진행 상황 */
  const [cleared, setCleared] = useState<Progress>();
  /** 이 화면에서 업데이트하거나 되돌린 커밋, 최신순 */
  const [made, setMade] = useState<MadeCommit[]>([]);
  const [picks, setPicks] = useState<Picks>({});
  const [failure, setFailure] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [finished, setFinished] = useState<Finished | null>(null);
  const [status, setStatus] = useState<TemplateStatus | null>(null);
  const running = useRef<AbortController>(null);
  const latestToken = useRef(token);
  const remote = useRef<Remote>(null);
  const openedSample = useRef<string>(undefined);
  const isReverting = useRef(false);
  useEffect(() => {
    latestToken.current = token;
  }, [token]);
  useEffect(() => () => running.current?.abort(), []);

  const fail = (error: unknown) => {
    if (error instanceof TokenRejectedError) onExpire();
    return explain(error);
  };
  const clear = () => {
    setPlan(null);
    setProgress(null);
    setPicks({});
    setFailure(undefined);
  };
  const reload = () => {
    clear();
    setAttempt((count) => count + 1);
  };

  const follow = async (commit: string, first: Progress, signal: AbortSignal) => {
    let state = first;
    const show = (next: Partial<Progress>) => {
      state = { ...state, ...next };
      if (!signal.aborted) setProgress(state);
    };
    show({ step: "build", sha: commit });
    try {
      await remote.current!.follow(commit, (step) => show({ step }), signal);
      show({ step: "done" });
      if (signal.aborted) return;
      setFinished({ kind: first.kind, to: first.to, isNew: true });
      // 휴대폰에서는 진행 상황의 창이 다 끝났다는 알림을 누르지 못하게 막는다
      if (!isDesktop()) closeTerminal();
    } catch (error) {
      if (signal.aborted) return;
      show({ failure: { message: fail(error), url: error instanceof DeployError ? error.url : undefined } });
    }
  };

  const load = useEffectEvent(async (signal: AbortSignal) => {
    try {
      const current = await readVersion(remote.current!);
      const latest = await remote.current!.latest();
      if (compareVersions(latest, current) > 0) {
        const next = await planUpdate(remote.current!, current, latest);
        if (!signal.aborted) setPlan(next);
        return;
      }
      const applied = await remote.current!.applied();
      if (signal.aborted) return;
      // 저장소는 새 버전인데 열려 있는 화면은 이전 버전이다. 아직 만드는 중이거나 만들지 못했다
      if (applied?.to === current && compareVersions(current, installed) > 0) await follow(applied.commit, { kind: "update", from: applied.from, to: applied.to, startedAt: Date.now(), step: "build" }, signal);
      else leave();
    } catch (error) {
      if (!signal.aborted) setFailure(fail(error));
    }
  });
  /** 체험하는 저장소는 메모리에만 있어, 보던 경우가 그대로면 이어서 쓴다 */
  const connect = async (name = openedSample.current) => {
    if (remote.current && name === openedSample.current) return remote.current;
    openedSample.current = name;
    // 배포하는 파일에 체험용 코드가 들어가지 않게 조건을 여기에 바로 적는다
    if (process.env.NEXT_PUBLIC_DEMO) remote.current = (await import("@/lib/update/sample")).createSample(name, installed);
    else remote.current = createRemote(() => latestToken.current);
    return remote.current;
  };
  const start = useEffectEvent(async () => {
    if (isReverting.current || (progress && (progress.step !== "done" || progress.failure))) return;
    running.current?.abort();
    const { signal } = (running.current = new AbortController());
    if (progress) {
      // 끝난 일을 보여 주고 있어도, 그 사이 더 새 버전이 나왔으면 그것을 준비한다
      const latest = await (await connect()).latest().catch(() => progress.to);
      if (signal.aborted) return;
      if (compareVersions(latest, progress.to) <= 0) return leave();
      clear();
    } else await connect(sample);
    if (!signal.aborted) await load(signal);
  });
  useEffect(() => {
    if (isOpen) queueMicrotask(start);
  }, [isOpen, sample, attempt]);

  const check = useEffectEvent(async () => {
    const source = await connect();
    const [current, latest, applied] = await Promise.all([readVersion(source), source.latest(), source.applied()]);
    return { current, latest, applied: applied?.to === current && canRevert(applied) ? applied : null };
  });
  useEffect(() => {
    if (!isStatusOpen) return;
    let isClosed = false;
    // 확인하지 못하면 설치된 버전만 보인다
    queueMicrotask(() => void check().then((next) => !isClosed && setStatus(next), () => {}));
    return () => void (isClosed = true);
  }, [isStatusOpen, finished?.kind, finished?.to]);

  // 권한을 허용하고 돌아오면 이어서 할 수 있게 한다
  const needsPermission = plan?.permission.isAllowed === false;
  useEffect(() => {
    if (!needsPermission) return;
    const check = () => void remote.current!.permission().then((permission) => setPlan((last) => last && { ...last, permission }), () => {});
    addEventListener("focus", check);
    return () => removeEventListener("focus", check);
  }, [needsPermission]);

  const send = async (target: Plan, chosen: Picks) => {
    running.current?.abort();
    const { signal } = (running.current = new AbortController());
    const { kind, from, to, files, read } = target;
    const first: Progress = { kind, from, to, startedAt: Date.now(), step: "save" };
    setFailure(undefined);
    setProgress(first);
    openTerminal();
    try {
      if (!isDemo) {
        const token = await renew();
        if (!token) throw new TokenRejectedError();
        latestToken.current = token;
      }
      const resolved = await mapFew(files, async (file) => ({ path: file.path, content: await resolve(file, chosen, read) }));
      const version = { version: to, particle: particleOf(to, "로") };
      const title = kind === "update" ? t("chore: 템플릿 {{version}}{{particle}} 업데이트", version) : t("chore: 템플릿 {{version}}{{particle}} 되돌리기", version);
      const message = kind === "update" ? markUpdate(title, from, to) : title;
      const commit = await holdRenewal(() =>
        remote.current!.commit(message, async (now) => {
          const shas = new Map(now.map(({ path, sha }) => [path, sha]));
          if (files.some(({ path, mine }) => shas.get(path) !== mine)) throw new ConflictError();
          return resolved.flatMap(({ path, content }) => (content === undefined ? [] : [{ path, content }]));
        }),
      );
      setMade((before) => [{ sha: commit, commit: { message, committer: { date: new Date().toISOString() } }, parents: [], files: remote.current!.changes?.(commit) }, ...before]);
      await follow(commit, first, signal);
    } catch (error) {
      if (!signal.aborted) setProgress({ ...first, failure: { message: fail(error) } });
    }
  };

  const revert = async () => {
    clear();
    isReverting.current = true;
    running.current?.abort();
    const { signal } = (running.current = new AbortController());
    try {
      const next = await planRevert(await connect());
      if (signal.aborted) return;
      setPlan(next);
      // 업데이트한 뒤에 같은 줄을 고쳤으면 골라야 한다
      if (next.permission.isAllowed && !next.files.some((file) => clashKeys(file).length)) await send(next, {});
    } catch (error) {
      if (!signal.aborted) setFailure(fail(error));
    } finally {
      isReverting.current = false;
    }
  };

  const isRunning = progress !== null && progress.step !== "done" && !progress.failure;
  const shown = progress !== cleared ? progress : null;
  return {
    plan,
    progress,
    /** 진행 상황에 보일 것 */
    shown,
    /** 끝난 것만 진행 상황에서 지운다 */
    clear: shown && !isRunning ? () => setCleared(shown) : undefined,
    made,
    picks,
    isRunning,
    failure,
    status,
    finished,
    /** 폭죽은 한 번만 터뜨린다 */
    celebrated: () => setFinished((last) => last && { ...last, isNew: false }),
    dismiss: () => setFinished(null),
    /** 아직 고르지 않은 곳의 수 */
    remaining: plan ? plan.files.flatMap(clashKeys).filter((key) => !picks[key]).length : 0,
    pick: (key: string, value: Pick) => setPicks((last) => ({ ...last, [key]: value })),
    apply: () => plan && !isRunning && send(plan, picks),
    revert,
    reload,
  };
}
