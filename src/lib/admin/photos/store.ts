import { storageName } from "@/config/base-path";

/** 아직 GitHub 에 올리지 않은 사진. 글과 달리 커서 IndexedDB 에 둔다 */
export type StoredPhoto = {
  /** 올렸을 때의 주소. /assets/img/… */
  path: string;
  /** 이 사진을 넣은 글 */
  draft: string;
  blob: Blob;
  detail: string;
  savedAt: number;
};
export type LocalPhoto = StoredPhoto & { url: string };

const NAME = storageName("admin-photos");
const DAY = 24 * 60 * 60 * 1000;

const NONE: ReadonlyMap<string, LocalPhoto> = new Map();
let photos = NONE;
let loading: Promise<void> | undefined;
const listeners = new Set<() => void>();

const settle = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

let database: Promise<IDBDatabase> | undefined;

function open() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(NAME, { keyPath: "path" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  // 한 번 열지 못했어도 다음에 다시 해 본다
  database.catch(() => (database = undefined));
  return database;
}

async function write(change: (store: IDBObjectStore) => void) {
  const transaction = (await open()).transaction(NAME, "readwrite");
  change(transaction.objectStore(NAME));
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = transaction.onabort = () => reject(transaction.error);
  });
}

function show(next: Map<string, LocalPhoto>) {
  for (const [path, { url }] of photos) if (next.get(path)?.url !== url) URL.revokeObjectURL(url);
  photos = next;
  listeners.forEach((notify) => notify());
}

const toLocal = (photo: StoredPhoto): LocalPhoto => ({ ...photo, url: URL.createObjectURL(photo.blob) });

async function load() {
  const saved: StoredPhoto[] = await settle((await open()).transaction(NAME).objectStore(NAME).getAll());
  const missing = saved.filter(({ path }) => !photos.has(path)).map(toLocal);
  if (missing.length) show(new Map([...photos, ...missing.map((photo) => [photo.path, photo] as const)]));
}

const ready = () => (loading ??= load().catch(() => void (loading = undefined)));

async function remove(shouldRemove: (photo: LocalPhoto) => boolean) {
  await ready();
  const paths = [...photos.values()].filter(shouldRemove).map(({ path }) => path);
  if (!paths.length) return;
  await write((store) => paths.forEach((path) => store.delete(path)));
  show(new Map([...photos].filter(([path]) => !paths.includes(path))));
}

export const photoStore = {
  subscribe(notify: () => void) {
    listeners.add(notify);
    ready();
    return () => void listeners.delete(notify);
  },
  all: () => photos,
  none: () => NONE,
  /** 저장 공간이 없거나 막혀 있으면 오류를 낸다 */
  async save(added: StoredPhoto[]) {
    await write((store) => added.forEach((photo) => store.put(photo)));
    // 공간이 모자랄 때 브라우저가 먼저 지우지 않게 부탁한다
    navigator.storage?.persist?.().catch(() => {});
    show(new Map([...photos, ...added.map((photo) => [photo.path, toLocal(photo)] as const)]));
  },
  /** 올린 사진은 블로그에 나올 때까지 이 브라우저의 것을 보이다가 하루 뒤에 치운다 */
  release: (used: { photo: LocalPhoto; path: string }[]) =>
    photoStore.save(used.map(({ photo: { blob, detail }, path }) => ({ path, blob, detail, draft: "", savedAt: Date.now() }))),
  /** 글을 지울 때 그 글의 사진도 지운다 */
  removeOf: (draft: string) => remove((photo) => photo.draft === draft),
  /** 글이 이미 없어진 사진을 치운다. 되돌리기로 살아날 수 있어 하루는 둔다 */
  sweep: (drafts: string[]) => remove(({ draft, savedAt }) => !drafts.includes(draft) && Date.now() - savedAt > DAY),
};
