import { t } from "@/lib/i18n";
import type { PostDocument } from "./document";
import { findImages, type FoundImage } from "./photos/image-text";
import type { EditPart } from "./route";

/** 비워도 올릴 수 있는 항목과, 비우면 어떻게 되는지 */
export type Blank = { part: EditPart; name: string; detail: string };

export const lacksAlt = ({ style }: FoundImage) => !style.alt.trim();

/** 꼭 필요한 항목은 check.ts 가 막는다. 비공개 글은 아직 쓰는 중일 수 있어 보지 않는다 */
export function findBlanks({ published, image, tags, body }: PostDocument): Blank[] {
  if (!published) return [];
  const photos = findImages(body).filter(lacksAlt).length;
  const blanks: Blank[] = [];
  if (!image) blanks.push({ part: "cover", name: t("대표 이미지"), detail: t("목록과 글 맨 위에 그림이 없고, 공유하면 블로그 기본 그림이 나옵니다.") });
  if (!tags.length) blanks.push({ part: "tags", name: t("태그"), detail: t("태그 화면에서 이 글을 찾을 수 없습니다.") });
  if (photos) blanks.push({ part: "photo", name: t("사진 설명 {{count}}장", { count: photos }), detail: t("화면을 읽어 주는 프로그램과 이미지 검색이 어떤 사진인지 모릅니다.") });
  return blanks;
}
