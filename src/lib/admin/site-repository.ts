import { withBase } from "@/config/base-path";
import { createDemoRepository } from "./demo-repository";
import type { RepoFile } from "./github";

/** 글과 설정은 내용까지 담는다. 사진은 사이트에 있는 것을 읽는다 */
export type SiteFile = RepoFile & { text?: string };

let files: Promise<SiteFile[]> | undefined;
async function load(): Promise<SiteFile[]> {
  const response = await fetch(withBase("/admin/demo.json"));
  if (!response.ok) throw new Error(`demo.json ${response.status}`);
  return response.json();
}
/** 받지 못했으면 다음에 다시 받는다 */
const list = () => (files ??= load().catch((error) => ((files = undefined), Promise.reject(error))));

async function read(sha: string) {
  const file = (await list()).find((item) => item.sha === sha);
  if (!file) return;
  if (file.text !== undefined) return new TextEncoder().encode(file.text);
  const response = await fetch(withBase(encodeURI(`/${file.path}`)));
  return response.ok ? new Uint8Array(await response.arrayBuffer()) : undefined;
}

/** 템플릿을 설명하는 사이트에서 체험할 때. 서버가 없어 브라우저가 직접 답한다 */
const answer = createDemoRepository({ list, read });

export async function answerInBrowser(method: string, path: string, body: unknown) {
  const { status = 200, body: content } = await answer(method, path, body);
  return content instanceof Uint8Array ? new Response(new Uint8Array(content), { status }) : Response.json(content ?? null, { status });
}
