/** 칸의 이름과 거기에 적은 것 */
export type Notes = Record<string, string>;

const storageKey = (url: string) => `memo:${url}`;

export function loadNotes(url: string): Notes {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey(url)) ?? "{}");
    if (typeof saved !== "object" || !saved) return {};
    return Object.fromEntries(Object.entries(saved).filter(([, note]) => typeof note === "string"));
  } catch {
    return {};
  }
}

/** 저장할 수 없는 브라우저에서는 이 글을 떠날 때까지만 남는다. 다 비우면 저장한 것도 지운다 */
export function saveNotes(url: string, notes: Notes) {
  try {
    const written = Object.entries(notes).filter(([, note]) => note.trim());
    if (written.length) localStorage.setItem(storageKey(url), JSON.stringify(Object.fromEntries(written)));
    else localStorage.removeItem(storageKey(url));
  } catch {}
}
