import type { BlogSettings } from "@/lib/blog-settings";
import type { Change } from "./changes";
import type { DeployStep } from "./deploy";

export type UploadItem = {
  id: string;
  title: string;
  kind: Change["kind"];
  isPrivate: boolean;
  /** 블로그 설정을 적용하기 전으로 되돌린 것 */
  isRevert: boolean;
  /** 블로그에 나온 주소 */
  url?: string;
  /** 적용한 블로그 설정. 다시 불러오기 전까지 적용하기 전으로 되돌릴 수 있다 */
  applied?: { before: BlogSettings; /** 적용한 파일의 지문 */ sha: string };
};

/** 한 번에 올린 것 */
export type Upload = {
  id: string;
  startedAt: number;
  /** 저장해서 생긴 커밋 */
  sha?: string;
  items: UploadItem[];
  step: "save" | DeployStep | "done";
  failure?: { message: string; url?: string };
  /** 끝나기 전에 다음 것을 올려서 그 배포에 함께 나간다 */
  joined?: { id: string; items: UploadItem[] };
};

/** 저장을 마쳤다. 아직 블로그에 나오지 않은 앞의 것은 이번 배포에 함께 나간다. 실패했던 것도 저장은 됐으니 마찬가지다 */
export function join(uploads: Upload[], id: string, finish: (item: UploadItem) => UploadItem): Upload[] {
  const items = uploads.find((upload) => upload.id === id)!.items.map(finish);
  return uploads.map((upload) => {
    if (upload.id === id) return { ...upload, items, step: "build" };
    return upload.step === "done" || upload.step === "save" ? upload : { ...upload, step: "build", failure: undefined, joined: { id, items } };
  });
}

/** 되돌릴 수 있는 설정은 마지막에 적용한 것 하나다. 되돌린 것을 또 되돌리지는 않는다 */
export function findRevertible(uploads: Upload[]) {
  const last = uploads.flatMap(({ id, items }) => items.map((item) => ({ upload: id, item }))).find(({ item }) => item.applied);
  return last && !last.item.isRevert ? last : undefined;
}
