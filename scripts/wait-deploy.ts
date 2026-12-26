/**
 * 릴리스를 만들기 직전에, 새 버전이 설명 사이트에 배포될 때까지 기다린다. 배포에 실패하면 릴리스도 내지 않는다.
 * npm run release:notes 앞에서 저절로 돌고, Release 워크플로가 아니면 바로 끝난다.
 * 워크플로에 적지 않은 까닭: .github/workflows 가 바뀌면 템플릿으로 만든 블로그가 업데이트할 때 GitHub 권한을 새로 허용해야 한다.
 */
import { setTimeout as sleep } from "node:timers/promises";
import { template } from "../src/config/template";
import { RELEASES } from "../src/lib/releases";
import { compareVersions } from "../src/lib/template/versions";

const LIMIT = 15 * 60_000;
const INTERVAL = 10_000;

async function readDeployed() {
  try {
    const response = await fetch(`${template.site}/version.json?t=${Date.now()}`, { cache: "no-store" });
    const { version } = (await response.json()) as { version?: string };
    return version && /^\d+\.\d+\.\d+$/.test(version) ? version : null;
  } catch {
    // 연결이 끊겼으면 다음에 다시 묻는다
    return null;
  }
}

async function waitForDeploy() {
  const { version } = RELEASES[0];
  const until = Date.now() + LIMIT;
  let deployed = await readDeployed();
  // 표준 출력은 릴리스 본문이 되므로 진행 상황은 오류 출력에 적는다
  while (!deployed || compareVersions(deployed, version) < 0) {
    if (Date.now() > until) {
      console.error(`${version} 이 배포되지 않아 릴리스를 만들지 않습니다. 배포를 고친 뒤 Actions 에서 Release 를 직접 실행해 주세요.`);
      process.exit(1);
    }
    console.error(`${version} 배포를 기다립니다 (지금 ${deployed ?? "알 수 없음"})`);
    await sleep(INTERVAL);
    deployed = await readDeployed();
  }
}

if (process.env.GITHUB_WORKFLOW === "Release") void waitForDeploy();
