import { template } from "@/config/template";
import { t } from "@/lib/i18n";
import { ConnectionError } from "../admin/auth";
import { followDeploy, type DeployStep } from "../admin/deploy";
import { commit, findInstallation, lastCommit, listFiles, readBlob, RequestError, type CommitFile, type FileChange, type RepoFile } from "../admin/github";
import { fetchLatest } from "../template/fetch";

export type Source = "mine" | "template";
/** 마지막 업데이트. parent 로 돌아가면 업데이트하기 전이 된다 */
export type Applied = { commit: string; parent: string; from: string; to: string; /** 업데이트한 때 */ date: string };
/** 배포 설정 파일을 바꿀 수 있는지. 없으면 어디에서 허용하는지 */
export type Permission = { isAllowed: true } | { isAllowed: false; allowUrl: string; approveUrl: string };

/** 업데이트가 바깥에 묻는 것 전부. 체험할 때는 sample.ts 가 대신 답한다 */
export type Remote = {
  latest: () => Promise<string>;
  /** ref 를 정하지 않으면 main */
  files: (source: Source, ref?: string) => Promise<RepoFile[]>;
  read: (source: Source, sha: string) => Promise<Blob>;
  applied: () => Promise<Applied | null>;
  permission: () => Promise<Permission>;
  commit: (message: string, prepare: (files: RepoFile[]) => Promise<FileChange[]>) => Promise<string>;
  /** 커밋에서 바뀐 파일. 체험할 때만 있고, 실제 커밋은 GitHub 에서 읽는다 */
  changes?: (commit: string) => CommitFile[];
  follow: (commit: string, onStep: (step: DeployStep) => void, signal: AbortSignal) => Promise<void>;
};

const MARK = "Template-Update:";
/** 커밋에 적어 두어, 다른 브라우저에서도 무엇을 되돌릴지 안다 */
export const markUpdate = (title: string, from: string, to: string) => `${title}\n\n${MARK} ${from}..${to}`;

export function readMark(message: string) {
  const [, from, to] = message.match(/^Template-Update: (\d+\.\d+\.\d+)\.\.(\d+\.\d+\.\d+)$/m) ?? [];
  return from && to ? { from, to } : null;
}

export function createRemote(token: () => string): Remote {
  const repoOf = (source: Source) => (source === "template" ? template.repo : undefined);
  return {
    latest: async () =>
      fetchLatest().then(
        ({ version }) => version,
        () => Promise.reject(new ConnectionError()),
      ),
    files: (source, ref) =>
      listFiles(token(), ref, repoOf(source)).catch((error) => {
        // 버전의 자리를 찾지 못했다
        if (source === "template" && error instanceof RequestError && error.status === 404) throw new Error(t("템플릿에서 {{version}} 버전을 찾지 못했습니다. 잠시 뒤 다시 시도해 주세요.", { version: ref }));
        throw error;
      }),
    read: (source, sha) => readBlob(token(), sha, repoOf(source)),
    applied: async () => {
      const last = await lastCommit(token(), "package.json");
      const mark = last && readMark(last.commit.message);
      return mark && last.parents.length ? { commit: last.sha, parent: last.parents[0].sha, date: last.commit.committer.date, ...mark } : null;
    },
    permission: async () => {
      const app = await findInstallation(token()).catch((error) => {
        // 확인하지 못했으면 올려 본다. 권한이 없으면 GitHub 이 거절한다
        if (error instanceof RequestError) return undefined;
        throw error;
      });
      if (!app || app.permissions.workflows === "write") return { isAllowed: true };
      return { isAllowed: false, allowUrl: `https://github.com/settings/apps/${app.app_slug}/permissions`, approveUrl: app.html_url };
    },
    commit: (message, prepare) => commit(token(), message, prepare),
    follow: (commit, onStep, signal) => followDeploy(token, commit, onStep, signal),
  };
}
