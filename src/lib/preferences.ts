export type Preference = { theme: "dark" | "light"; explorer: "open" | "closed" };

export const STORAGE: Record<keyof Preference, string> = { theme: "theme", explorer: "explorer" };

/** 화면이 그려지기 전에 실행해 깜빡이지 않게 한다. 테마를 고른 적이 없으면 기기 설정을 따른다 */
export const preferenceScript = `(()=>{const r=document.documentElement.dataset,g=k=>{try{return localStorage.getItem(k)}catch{}};const t=g("${STORAGE.theme}");r.theme=t==="dark"||t==="light"?t:matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";r.explorer=g("${STORAGE.explorer}")==="closed"?"closed":"open"})()`;
