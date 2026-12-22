import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RELEASES, releaseMarkdown, releaseTitle, type Release } from "./releases";

const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version?: string };

const sample: Release = {
  version: "9.9.9",
  date: "2026-12-22",
  title: "보기",
  sections: [
    { kind: "new", items: [{ title: "검색", text: "제목으로 찾아요." }] },
    { kind: "fix", items: [{ text: "목차가 겹치던 문제" }] },
  ],
};

describe("릴리스 노트", () => {
  it("버전은 x.y.z, 날짜는 YYYY-MM-DD, 빈 구역이 없다", () => {
    for (const release of RELEASES) {
      expect(release.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(release.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(release.sections.every(({ items }) => items.length > 0)).toBe(true);
    }
  });

  it("최신이 맨 앞이고 겹치지 않는다", () => {
    const versions = RELEASES.map((release) => release.version);
    const sorted = [...new Set(versions)].sort((a, b) => b.localeCompare(a, "en", { numeric: true }));
    expect(versions).toEqual(sorted);
  });

  it("package.json 버전 = 최신 노트 (버전만 올리고 노트를 빠뜨리지 않게)", () =>
    expect(version).toBe(RELEASES[0]?.version));

  it("GitHub 제목과 본문을 만든다", () => {
    expect(releaseTitle(sample)).toBe("v9.9.9 — 보기");
    expect(releaseMarkdown(sample)).toBe(
      "## v9.9.9 — 보기\n\n### ✨ 할 수 있는 것\n\n- **검색:** 제목으로 찾아요.\n\n### 🐛 고친 것\n\n- 목차가 겹치던 문제\n",
    );
  });
});
