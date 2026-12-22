import type { PostDocument } from "./document";

/** 아직 발행하지 않은 글. 쓰는 대로 이 브라우저에 저장한다 */
export type Draft = {
  id: string;
  /** 고치기 시작한 파일의 지문. 새 글에는 없다 */
  sha?: string;
  savedAt: number;
  document: PostDocument;
};

const PREFIX = "admin-draft:";
const NEW = "new-";

/** 이미 있는 글은 파일 위치가 곧 id 다 */
export const createId = () => `${NEW}${crypto.randomUUID()}`;
export const isNew = (id: string) => id.startsWith(NEW);

const NONE: Draft[] = [];
let drafts: Draft[] | undefined;
let failed = false;
const listeners = new Set<() => void>();

function parse(text: string | null): Draft[] {
  try {
    const draft = JSON.parse(text ?? "null");
    return draft?.document ? [draft] : [];
  } catch {
    return [];
  }
}

function load() {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .flatMap((key) => parse(localStorage.getItem(key)))
      .sort(byLatest);
  } catch {
    return [];
  }
}

const byLatest = (a: Draft, b: Draft) => b.savedAt - a.savedAt;

function change(next: Draft[], store: () => void) {
  drafts = next;
  try {
    store();
    failed = false;
  } catch {
    // 저장 공간이 없거나 막혀 있다. 쓰던 글은 화면에 남기고 저장하지 못했다고 알린다
    failed = true;
  }
  listeners.forEach((notify) => notify());
}

/** 다른 탭에서 고친 것도 바로 보인다 */
function reload({ key }: StorageEvent) {
  if (key !== null && !key.startsWith(PREFIX)) return;
  drafts = load();
  listeners.forEach((notify) => notify());
}

export const draftStore = {
  subscribe(notify: () => void) {
    if (listeners.size === 0) addEventListener("storage", reload);
    listeners.add(notify);
    return () => {
      listeners.delete(notify);
      if (listeners.size === 0) removeEventListener("storage", reload);
    };
  },
  all: () => (drafts ??= load()),
  none: () => NONE,
  failed: () => failed,
  save(draft: Draft) {
    const others = draftStore.all().filter(({ id }) => id !== draft.id);
    change([draft, ...others].sort(byLatest), () => localStorage.setItem(PREFIX + draft.id, JSON.stringify(draft)));
  },
  remove(id: string) {
    change(
      draftStore.all().filter((draft) => draft.id !== id),
      () => localStorage.removeItem(PREFIX + id),
    );
  },
};
