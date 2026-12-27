import { profileSchema } from "@/lib/profile";
import type { AboutDocument } from "./about";
import type { PostDocument } from "./document";
import type { BlogForm } from "./blog-form";
import { createStore } from "./store";

/** 아직 올리지 않은 글. 쓰는 대로 이 브라우저에 저장한다 */
export type Draft = {
  id: string;
  /** 고치기 시작한 파일의 지문. 새 글에는 없다 */
  sha?: string;
  savedAt: number;
  document: PostDocument;
};

/** «삭제하기»를 누르면 지울 글. 고치던 내용은 그대로 두어 되돌리면 이어서 쓴다 */
export type Removal = { id: string; /** 지우기로 했을 때의 지문 */ sha: string; savedAt: number; /** 예시 글을 한 번에 지운 것. 올릴 때도 함께 올린다 */ isSample?: boolean };

/** «업로드하기»를 누르면 한꺼번에 공개나 비공개로 바꿀 예시 글 */
export type Visibility = { id: string; /** 바꾸기로 했을 때의 지문 */ sha: string; savedAt: number; published: boolean };

/** 정보 화면은 하나뿐이다. 사진도 이 이름으로 묶는다 */
export const ABOUT_ID = "about";
export const SAMPLES_ID = "samples";
export const VISIBILITY_ID = "samples-visibility";
export type AboutDraft = { id: string; /** 고치기 시작한 파일의 지문 */ sha?: string; savedAt: number; document: AboutDocument };

/** 블로그 설정도 하나뿐이다 */
export const BLOG_ID = "blog";
export type BlogDraft = { id: string; /** 고치기 시작한 파일의 지문 */ sha?: string; savedAt: number; document: BlogForm };

const NEW = "new-";

/** 이미 있는 글은 파일 위치가 곧 id 다 */
export const createId = () => `${NEW}${crypto.randomUUID()}`;
export const isNew = (id: string) => id.startsWith(NEW);

/** 새 글을 시작할 때 고르는 틀이 있는 폴더 */
export const STARTERS = "_templates/";
const NEW_STARTER = `${NEW}template-`;
export const createStarterId = () => `${NEW_STARTER}${crypto.randomUUID()}`;
/** 글이 아니라 틀 */
export const isStarter = (id: string) => id.startsWith(STARTERS) || id.startsWith(NEW_STARTER);

export const draftStore = createStore<Draft>("admin-draft:", (draft) => (draft.document ? draft : null));
export const aboutStore = createStore<AboutDraft>("admin-about:", (draft) => {
  const { body, ...profile } = draft.document;
  return typeof body === "string" ? { ...draft, document: { ...profileSchema.parse(profile), body } } : null;
});
export const blogStore = createStore<BlogDraft>("admin-blog:", (draft) => (typeof draft.document?.commentCode === "string" && typeof draft.document.hasOwnShare === "boolean" ? draft : null));
export const removalStore = createStore<Removal>("admin-removal:", (removal) => (removal.sha ? removal : null));
export const visibilityStore = createStore<Visibility>("admin-visibility:", (item) => (item.sha && typeof item.published === "boolean" ? item : null));
