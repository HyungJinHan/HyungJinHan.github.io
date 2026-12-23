import { parseProfile } from "@/lib/profile";
import type { AboutDocument } from "./about";
import type { PostDocument } from "./document";
import { createStore } from "./store";

/** 아직 발행하지 않은 글. 쓰는 대로 이 브라우저에 저장한다 */
export type Draft = {
  id: string;
  /** 고치기 시작한 파일의 지문. 새 글에는 없다 */
  sha?: string;
  savedAt: number;
  document: PostDocument;
};

/** 다음에 발행할 때 지울 글. 고치던 내용은 그대로 두어 되돌리면 이어서 쓴다 */
export type Removal = { id: string; /** 지우기로 했을 때의 지문 */ sha: string; savedAt: number };

/** 정보 화면은 하나뿐이다. 사진도 이 이름으로 묶는다 */
export const ABOUT_ID = "about";
export type AboutDraft = { id: string; /** 고치기 시작한 파일의 지문 */ sha?: string; savedAt: number; document: AboutDocument };

const NEW = "new-";

/** 이미 있는 글은 파일 위치가 곧 id 다 */
export const createId = () => `${NEW}${crypto.randomUUID()}`;
export const isNew = (id: string) => id.startsWith(NEW);

export const draftStore = createStore<Draft>("admin-draft:", (draft) => (draft.document ? draft : null));
export const aboutStore = createStore<AboutDraft>("admin-about:", (draft) => {
  const { body, ...profile } = draft.document;
  return typeof body === "string" ? { ...draft, document: { ...parseProfile(JSON.stringify(profile)), body } } : null;
});
export const removalStore = createStore<Removal>("admin-removal:", (removal) => (removal.sha ? removal : null));
