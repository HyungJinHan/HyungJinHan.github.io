import "server-only";

import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { ABOUT_FILE, CONFIG_FILE } from "@/config/schema";
import { blobSha } from "./blob-sha";
import { createDemoRepository, createMemory, type Memory } from "./demo-repository";
import type { RepoFile } from "./github";

type Known = Map<string, { stamp: string; sha: string }>;

// 코드를 고치면 개발 서버가 이 파일을 다시 실행한다. 그때도 올린 것이 남게 한다
const store = globalThis as { adminDemo?: { memory: Memory; /** 파일이 그대로면 지문을 다시 만들지 않는다 */ known: Known } };
const { memory, known } = (store.adminDemo ??= { memory: createMemory(), known: new Map() });

const FOLDERS = ["_posts", "_templates", "assets"];

/** 맥은 한글 이름의 자음과 모음을 풀어 적기도 한다. GitHub 처럼 합쳐서 적고, 읽을 때는 원래 이름을 쓴다 */
const toRepoPath = (path: string) => path.replaceAll("\\", "/").normalize("NFC");

async function findFiles() {
  const folders = FOLDERS.map(async (folder) => {
    const entries = await readdir(folder, { recursive: true, withFileTypes: true }).catch(() => []);
    return entries.filter((entry) => entry.isFile() && !entry.name.startsWith(".")).map((entry) => join(entry.parentPath, entry.name));
  });
  return [...(await Promise.all(folders)).flat(), CONFIG_FILE, ABOUT_FILE];
}

async function shaOf(file: string) {
  const { mtimeMs, size } = await stat(file);
  const stamp = `${mtimeMs} ${size}`;
  const last = known.get(file);
  if (last?.stamp === stamp) return last.sha;
  const sha = blobSha(await readFile(file));
  known.set(file, { stamp, sha });
  return sha;
}

/** 글 관리가 다루는 내 컴퓨터의 파일 */
export async function listLocalFiles(): Promise<RepoFile[]> {
  const files = new Map<string, string>();
  // 한꺼번에 열 수 있는 파일의 수에는 한도가 있다
  const queue = await findFiles();
  while (queue.length) {
    for (const [path, sha] of await Promise.all(queue.splice(0, 64).map(async (file) => [toRepoPath(file), await shaOf(file)] as const))) files.set(path, sha);
  }
  return [...files].map(([path, sha]) => ({ path, sha }));
}

export async function readLocalFile(sha: string) {
  const file = [...known].find(([, item]) => item.sha === sha)?.[0];
  return file ? new Uint8Array(await readFile(file)) : undefined;
}

export const answer = createDemoRepository({ list: listLocalFiles, read: readLocalFile }, memory);
