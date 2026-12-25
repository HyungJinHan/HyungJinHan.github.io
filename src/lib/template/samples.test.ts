import { execFileSync } from "node:child_process";
import { globSync } from "node:fs";
import { expect, test } from "vitest";
import { template } from "@/config/template";
import known from "./samples.json";
import { findSamplePhotos, findSamples, isSample, showSource } from "./samples";

const [[path, [sha]]] = Object.entries(known).filter(([name]) => name.endsWith("writing-posts.md"));
const english = path.replace(".md", ".en.md");
const translation = { path: english, sha: (known as Record<string, string[]>)[english][0] };

test("손대지 않은 예시 글만 찾는다", () => {
  const original = { path, sha };
  const own = { path: "_posts/2027-01-01-mine.md", sha };
  expect(findSamples([own, original, translation])).toEqual([original]);
  expect(findSamples([original])).toEqual([original]);
  expect(findSamples([{ path, sha: "edited" }, translation])).toEqual([]);
  // 번역만 고쳤거나 새로 더했을 때도 남긴다
  expect(findSamples([original, { path: english, sha: "edited" }])).toEqual([]);
  expect(findSamples([original, { path: path.replace(".md", ".ko.md"), sha: "new" }])).toEqual([]);
  // 비공개로 바꾸기만 한 글은 예시 글로 본다
  expect(findSamples([{ path, sha: "hidden" }, translation], new Set([path]))).toEqual([{ path, sha: "hidden" }]);
  expect(showSource("---\ntitle: a\npublished: false\n---\npublished: false\n")).toBe("---\ntitle: a\n---\npublished: false\n");
  expect([path, english, own.path].map(isSample)).toEqual([true, false, false]);
});

test("예시 글을 지울 때는 손대지 않은 그 글의 사진만 함께 찾는다", () => {
  const cover = "assets/img/posts/writing-posts/cover.gif";
  const files = [{ path: cover, sha: (known as Record<string, string[]>)[cover][0] }, { path: "assets/img/posts/writing-posts/1.png", sha: "mine" }];
  expect(findSamplePhotos(files, path)).toEqual([files[0]]);
  expect(findSamplePhotos([{ path: cover, sha: "edited" }], path)).toEqual([]);
  expect(findSamplePhotos(files, "_posts/2027-01-01-mine.md")).toEqual([]);
  expect(isSample(cover)).toBe(false);
});

// 템플릿으로 만든 블로그에서는 글을 마음대로 고치므로 보지 않는다
test.runIf(process.env.GITHUB_REPOSITORY === template.repo)("예시 글의 지문이 모두 적혀 있다 (npm run samples)", () => {
  const files = globSync(["_posts/**/*.md", "assets/img/posts/**/*.*"]).map((file) => file.replaceAll("\\", "/"));
  const missing = files.filter((file) => !(known as Record<string, string[]>)[file]?.includes(execFileSync("git", ["hash-object", file], { encoding: "utf8" }).trim()));
  expect(missing).toEqual([]);
});
