import { expect, test } from "vitest";
import { withMade } from "./made";

const make = (sha: string, date: string) => ({ sha, commit: { message: sha, committer: { date } }, parents: [] });
const names = (items: { sha: string }[]) => items.map(({ sha }) => sha).join("");

test("방금 저장한 커밋은 기록에 없을 때만 때에 맞게 끼운다", () => {
  const list = [make("c", "2026-12-03T00:00:00Z"), make("a", "2026-12-01T00:00:00Z")];
  expect(names(withMade(list, []))).toBe("ca");
  expect(names(withMade(list, [make("d", "2026-12-04T00:00:00Z")]))).toBe("dca");
  expect(names(withMade(list, [make("b", "2026-12-02T00:00:00Z")]))).toBe("cba");
  expect(names(withMade(list, [make("c", "2026-12-03T00:00:00Z")]))).toBe("ca");
  expect(names(withMade([], [make("a", "2026-12-01T00:00:00Z")]))).toBe("a");
});
