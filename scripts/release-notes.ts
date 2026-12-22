/**
 * GitHub 릴리스 본문 출력: npm run -s release:notes -- 2.0.0  (버전을 빼면 최신)
 * 릴리스 제목만:          npm run -s release:notes -- 2.0.0 --title
 * 원본은 src/lib/releases.ts. .github/workflows/release.yml 이 쓴다.
 */
import { findRelease, RELEASES, releaseMarkdown, releaseTitle } from "../src/lib/releases";

const args = process.argv.slice(2);
const version = args.find((arg) => !arg.startsWith("--"));
const release = version ? findRelease(version) : RELEASES[0];
if (!release) {
  console.error(`릴리스 노트에 ${version ?? "아무"} 버전이 없습니다 (src/lib/releases.ts).`);
  process.exit(1);
}
process.stdout.write(args.includes("--title") ? `${releaseTitle(release)}\n` : releaseMarkdown(release));
