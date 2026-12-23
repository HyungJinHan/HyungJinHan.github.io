import { parseProfile } from "@/lib/profile";
import type { AboutDocument } from "./about";
import type { PostDocument } from "./document";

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

type Item = { id: string; savedAt: number };

/** 이 브라우저에 하나씩 나누어 저장하는 목록. read 가 읽지 못한 것은 없는 것으로 본다 */
function createStore<T extends Item>(prefix: string, read: (item: T) => T | null) {
  const NONE: T[] = [];
  let items: T[] | undefined;
  let failed = false;
  const listeners = new Set<() => void>();
  const notifyAll = () => listeners.forEach((notify) => notify());

  function parse(text: string | null): T[] {
    try {
      const stored = JSON.parse(text ?? "null");
      const item = stored && read(stored);
      return item ? [item] : [];
    } catch {
      return [];
    }
  }

  function load() {
    try {
      return Object.keys(localStorage)
        .filter((key) => key.startsWith(prefix))
        .flatMap((key) => parse(localStorage.getItem(key)))
        .sort(byLatest);
    } catch {
      return [];
    }
  }

  function change(next: T[], store: () => void) {
    items = next;
    try {
      store();
      failed = false;
    } catch {
      // 저장 공간이 없거나 막혀 있다. 쓰던 글은 화면에 남기고 저장하지 못했다고 알린다
      failed = true;
    }
    notifyAll();
  }

  /** 다른 탭에서 고친 것도 바로 보인다 */
  function reload({ key }: StorageEvent) {
    if (key !== null && !key.startsWith(prefix)) return;
    items = load();
    notifyAll();
  }

  const all = () => (items ??= load());
  return {
    subscribe(notify: () => void) {
      if (listeners.size === 0) addEventListener("storage", reload);
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
        if (listeners.size === 0) removeEventListener("storage", reload);
      };
    },
    all,
    none: () => NONE,
    failed: () => failed,
    save(item: T) {
      const others = all().filter(({ id }) => id !== item.id);
      change([item, ...others].sort(byLatest), () => localStorage.setItem(prefix + item.id, JSON.stringify(item)));
    },
    remove(id: string) {
      change(
        all().filter((item) => item.id !== id),
        () => localStorage.removeItem(prefix + id),
      );
    },
  };
}

const byLatest = (a: Item, b: Item) => b.savedAt - a.savedAt;

export const draftStore = createStore<Draft>("admin-draft:", (draft) => (draft.document ? draft : null));
export const aboutStore = createStore<AboutDraft>("admin-about:", (draft) => {
  const { body, ...profile } = draft.document;
  return typeof body === "string" ? { ...draft, document: { ...parseProfile(JSON.stringify(profile)), body } } : null;
});
export const removalStore = createStore<Removal>("admin-removal:", (removal) => (removal.sha ? removal : null));
