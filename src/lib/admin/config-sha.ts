import { parseSettings } from "@/lib/blog-settings";
import { parseProfile } from "@/lib/profile";
import { contentSha } from "./github";

/**
 * 정보와 블로그 설정은 한 파일(blog.config.json)을 나눠 쓴다. 다른 쪽이 바뀌었다고 내 것까지 바뀌었다고 하지 않게,
 * 파일의 지문 뒤에 내가 고치는 항목만의 지문을 붙여 «파일:항목»으로 적는다.
 */
const PARSERS = { about: parseProfile, blog: parseSettings };

export async function configSha(kind: keyof typeof PARSERS, source: string, fileSha: string) {
  try {
    return `${fileSha}:${await contentSha(JSON.stringify(PARSERS[kind](source)))}`;
  } catch {
    // 읽을 수 없는 파일은 화면을 열 때 까닭을 알려 준다
    return `${fileSha}:${fileSha}`;
  }
}

/** 파일을 읽을 때 쓰는 지문 */
export const fileShaOf = (sha: string) => sha.split(":")[0];

/** 내가 고치는 항목이 그대로인지 */
export const isSameContent = (a: string | undefined, b: string | undefined) => a !== undefined && b !== undefined && a.replace(/^[^:]*:/, "") === b.replace(/^[^:]*:/, "");
