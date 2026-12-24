import { storageName } from "@/config/base-path";

type Item = { id: string; savedAt: number };

/** 이 브라우저에 하나씩 나누어 저장하는 목록. read 가 읽지 못한 것은 없는 것으로 본다 */
export function createStore<T extends Item>(name: string, read: (item: T) => T | null) {
  const prefix = storageName(name);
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
