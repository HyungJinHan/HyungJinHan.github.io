import { COMMIT_LIMIT, type Commit, type CommitDetail } from "../admin/github";

/** 이 화면에서 만든 커밋. 체험할 때는 바뀐 파일도 안다 */
export type MadeCommit = Commit & Partial<Pick<CommitDetail, "files">>;

const timeOf = ({ commit }: Commit) => Date.parse(commit.committer.date);

/** 방금 저장한 것이 아직 커밋 기록에 없으면 때에 맞는 자리에 끼운다 */
export function withMade(commits: Commit[], made: MadeCommit[]): MadeCommit[] {
  const list: MadeCommit[] = [...commits];
  for (const item of made) {
    if (list.some(({ sha }) => sha === item.sha)) continue;
    const index = list.findIndex((other) => timeOf(other) <= timeOf(item));
    list.splice(index < 0 ? list.length : index, 0, item);
  }
  return list.slice(0, COMMIT_LIMIT);
}
