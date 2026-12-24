import { listLocalFiles, readLocalFile } from "@/lib/admin/local-repository";
import type { SiteFile } from "@/lib/admin/site-repository";

export const dynamic = "force-static";

/** 템플릿을 설명하는 사이트에서 글 관리를 체험할 때 읽는 저장소 (site-repository.ts) */
export async function GET() {
  const files = await Promise.all(
    (await listLocalFiles()).map(async ({ path, sha }): Promise<SiteFile> => ({ path, sha, ...(/\.(md|json)$/.test(path) && { text: new TextDecoder().decode(await readLocalFile(sha)) }) })),
  );
  return Response.json(files);
}
