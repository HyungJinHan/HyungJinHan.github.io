/**
 * 예시 글과 그 사진의 지문을 적어 둔다: npm run samples
 * 예시 글을 넣거나 고친 뒤에 실행한다. 옛 지문도 남겨, 예전 버전으로 만든 블로그에서도 예시 글을 알아본다.
 * 글 관리의 «예시 글 모두 지우기»(src/lib/template/samples.ts)가 이 목록을 본다.
 */
import { execFileSync } from "node:child_process";
import { globSync, readFileSync, writeFileSync } from "node:fs";

const FILE = "src/lib/template/samples.json";
const samples: Record<string, string[]> = JSON.parse(readFileSync(FILE, "utf8"));
for (const path of globSync(["_posts/**/*.md", "assets/img/posts/**/*.*"]).map((name) => name.replaceAll("\\", "/"))) {
  const sha = execFileSync("git", ["hash-object", path], { encoding: "utf8" }).trim();
  samples[path] = [...new Set([...(samples[path] ?? []), sha])];
}
const sorted = Object.fromEntries(Object.entries(samples).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(FILE, `${JSON.stringify(sorted, null, 2)}\n`);
