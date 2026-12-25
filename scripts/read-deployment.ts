// next.config.ts 가 맨 먼저 불러, 블로그 주소와 저장소를 src/config/deployment.ts 가 읽을 수 있게 넣는다.
import { execFileSync } from "node:child_process";
import config from "../blog.config.json";
import { toBasePath, toRepository, toSiteUrl } from "../src/lib/deployment";

function readRemote() {
  try {
    return execFileSync("git", ["remote", "get-url", "origin"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return ""; // git 이 없거나 저장소를 내려받은 폴더가 아니다
  }
}

/** PAGES_URL 은 build.yml 이 GitHub Pages 설정에서 읽어 넣는다. 내 컴퓨터에서는 없다 */
process.env.NEXT_PUBLIC_SITE_URL ||= toSiteUrl(process.env.PAGES_URL ?? "");
// npm run dev 는 언제나 http://localhost:4871 에서 연다
if (process.env.NODE_ENV !== "development") process.env.NEXT_PUBLIC_BASE_PATH ||= toBasePath(process.env.PAGES_URL || config.site.url);
process.env.NEXT_PUBLIC_REPOSITORY ||= process.env.GITHUB_REPOSITORY || toRepository(readRemote());
