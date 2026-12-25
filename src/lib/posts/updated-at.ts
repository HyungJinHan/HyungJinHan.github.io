import "server-only";

import { execFileSync } from "node:child_process";

/** 커밋이 아직 없거나 ZIP 으로 내려받은 폴더에는 기록이 없다. 그때는 수정일 없이 만든다 */
function readLog(directory: string) {
  try {
    return execFileSync(
      "git",
      ["-c", "core.quotepath=false", "log", "--format=%x00%aI", "--name-status", "-M", "--", directory],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] },
    );
  } catch {
    return "";
  }
}

/** 커밋이 두 번 이상 되었거나 다른 폴더에서 옮겨 온 글만 마지막 커밋 시각을 수정일로 삼는다 (예전 블로그와 같은 규칙) */
export function readUpdatedDates(directory: string) {
  const commits = new Map<string, { latest: string; count: number }>();
  for (const entry of readLog(directory).split("\0").slice(1)) {
    const [date, ...files] = entry.split("\n").filter(Boolean);
    for (const line of files) {
      const [status, ...paths] = line.split("\t");
      const file = paths.at(-1)!;
      const count = status.startsWith("R") ? 2 : 1;
      const seen = commits.get(file);
      if (seen) seen.count += count;
      else commits.set(file, { latest: date, count });
    }
  }
  return new Map(
    [...commits].filter(([, { count }]) => count > 1).map(([file, { latest }]) => [file, new Date(latest)]),
  );
}
