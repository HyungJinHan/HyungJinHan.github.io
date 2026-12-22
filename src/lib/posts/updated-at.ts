import "server-only";

import { execFileSync } from "node:child_process";

/** 커밋이 두 번 이상 된 글만 마지막 커밋 시각을 수정일로 삼는다 (지금 블로그와 같은 규칙) */
export function readUpdatedDates(directory: string) {
  const log = execFileSync(
    "git",
    ["-c", "core.quotepath=false", "log", "--format=%x00%aI", "--name-only", "--", directory],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  const commits = new Map<string, { latest: string; count: number }>();
  for (const entry of log.split("\0").slice(1)) {
    const [date, ...files] = entry.split("\n").filter(Boolean);
    for (const file of files) {
      const seen = commits.get(file);
      if (seen) seen.count += 1;
      else commits.set(file, { latest: date, count: 1 });
    }
  }
  return new Map(
    [...commits].filter(([, { count }]) => count > 1).map(([file, { latest }]) => [file, new Date(latest)]),
  );
}
