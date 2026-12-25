// 블로그를 만들기 전에 설정 파일부터 본다. 잘못 적은 채로 두면 엉뚱한 곳에서 멈춰 까닭을 알기 어렵다.
import { existsSync, readFileSync } from "node:fs";
import { findConfigProblems } from "../src/config/check";
import { CONFIG_FILE } from "../src/config/schema";

const problems = existsSync(CONFIG_FILE) ? findConfigProblems(readFileSync(CONFIG_FILE, "utf8"), existsSync) : ["파일이 없습니다."];
if (problems.length) {
  console.error(`\n${CONFIG_FILE} 을 고쳐 주세요.\n${problems.map((problem) => `  - ${problem}`).join("\n")}\n`);
  // Actions 의 실패한 기록 맨 앞에도 보이게 한다
  if (process.env.GITHUB_ACTIONS) for (const problem of problems) console.log(`::error file=${CONFIG_FILE}::${problem}`);
  process.exit(1);
}
