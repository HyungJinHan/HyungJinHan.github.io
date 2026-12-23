import type { PostDocument } from "@/lib/admin/document";
import type { FoundImage, ImageStyle } from "@/lib/admin/photos/image-text";
import type { PreparedPhoto } from "@/lib/admin/photos/prepare";
import type { PreviewSource } from "@/lib/admin/preview";

/** 사진을 넣는 글. 정보 화면에는 주소와 대표 이미지가 없다 */
export type Written = PreviewSource & Partial<Pick<PostDocument, "slug" | "image">>;

/** 사진 창을 여는 까닭 */
export type PhotoRequest =
  | { for: "body"; files?: File[] }
  | { for: "cover"; files?: File[] }
  /** 본문에 이미 넣은 사진을 고친다. src 는 화면에 보이는 주소 */
  | { for: "edit"; image: FoundImage; name: string; src: string; detail: string };

/** 넣으려고 고른 사진 하나 */
export type PickedPhoto = {
  /** 본문에 적을 주소 */
  path: string;
  name: string;
  /** 화면에 보일 주소 */
  src: string;
  detail: string;
  style: ImageStyle;
  /** 새로 올리는 사진 */
  prepared?: PreparedPhoto;
};
