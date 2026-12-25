import { t } from "@/lib/i18n";
import { TokenRejectedError, listDeploys, listJobs } from "./github";

export type DeployStep = "build" | "site";

export class DeployError extends Error {
  constructor(
    message: string,
    /** GitHub 의 작업 기록 */
    readonly url?: string,
  ) {
    super(message);
  }
}

const INTERVAL = 4000;
/** 이만큼 지나도 시작하지 않으면 GitHub 쪽에 문제가 있는 것이다 */
const START_LIMIT = 3 * 60 * 1000;
const LIMIT = 20 * 60 * 1000;

const wait = (time: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)), { once: true });
  });

/**
 * 올린 커밋이 블로그에 나올 때까지 지켜본다. 뒤이어 다른 글을 올리면 앞의 배포는 취소되고
 * 나중 배포가 둘 다 담으므로, 이 커밋 뒤의 가장 새 배포를 본다.
 */
export async function followDeploy(token: () => string, commit: string, onStep: (step: DeployStep) => void, signal: AbortSignal) {
  const started = Date.now();
  let found = false;
  for (;;) {
    await wait(INTERVAL, signal);
    const elapsed = Date.now() - started;
    if (elapsed > (found ? LIMIT : START_LIMIT)) throw new DeployError(found ? t("시간이 너무 오래 걸립니다.") : t("블로그 만들기가 시작되지 않았습니다."));
    try {
      const runs = await listDeploys(token());
      found ||= runs.some(({ head_sha }) => head_sha === commit);
      if (!found) continue;
      const [run] = runs;
      if (run.status === "completed") {
        if (run.conclusion === "success") return;
        throw new DeployError(run.conclusion === "cancelled" ? t("블로그 만들기가 취소됐습니다.") : t("블로그를 만들지 못했습니다."), run.html_url);
      }
      const deploy = (await listJobs(token(), run.id)).find(({ name }) => name === "deploy");
      onStep(deploy && ["in_progress", "completed"].includes(deploy.status) ? "site" : "build");
    } catch (error) {
      // 잠깐 끊긴 것은 다음에 다시 물어본다
      if (error instanceof DeployError || error instanceof TokenRejectedError) throw error;
    }
  }
}
