import { basePath } from "@/config/base-path";
import { site } from "@/config/site";
import { LANGUAGES, type Language } from "@/lib/languages";

/** <html> 의 data-* 에 두는 화면 설정 */
export type RootData = {
  /** 지금 보이는 모양. 고른 것이 자동이면 기기를 따른다 */
  theme: "dark" | "light";
  color: "one" | "github" | "dracula" | "catppuccin" | "solarized" | "tokyo-night" | "gruvbox" | "everforest";
  os: "mac" | "windows" | "linux";
  themeChoice: "auto" | RootData["theme"];
  osChoice: "auto" | RootData["os"];
  explorer: "open" | "closed";
  language: Language;
};

/** 방문자가 바꿀 수 있는 것과 브라우저에 저장하는 이름 */
export const STORAGE = { themeChoice: "theme", color: "color", osChoice: "os", explorer: "explorer", language: "language" } as const;

/** 왼쪽 칸의 너비. 끌어서 바꾼 것은 이 이름으로 저장한다 */
export const SIDEBAR_WIDTH = { key: "sidebar-width", first: 260, min: 200 } as const;

/** 휴대폰 브라우저의 주소창 색. theme.css 의 --shell 과 같다 */
export const BROWSER_COLOR: Record<RootData["color"], Record<RootData["theme"], string>> = {
  one: { dark: "#1e2227", light: "#eaeaeb" },
  github: { dark: "#010409", light: "#f6f8fa" },
  dracula: { dark: "#21222c", light: "#efeddc" },
  catppuccin: { dark: "#181825", light: "#e6e9ef" },
  solarized: { dark: "#00212b", light: "#eee8d5" },
  "tokyo-night": { dark: "#16161e", light: "#d6d8df" },
  gruvbox: { dark: "#1d2021", light: "#f2e5bc" },
  everforest: { dark: "#232a2e", light: "#e1e7dd" },
};

/**
 * 화면이 그려지기 전에 실행해 깜빡이지 않게 한다.
 * 언어를 고른 적이 없으면 번역한 글(/en/posts/…)은 그 글의 언어로 연다.
 * 그 뒤로도 고른 것이나 기기의 밝기가 바뀌면 보이는 모양과 주소창 색을 맞춘다.
 */
export const preferenceScript = `(()=>{
const colors=${JSON.stringify(BROWSER_COLOR)},root=document.documentElement,data=root.dataset,light=matchMedia("(prefers-color-scheme: light)"),meta=document.querySelector("meta[name=theme-color]")??document.createElement("meta");
const read=(key,values,initial)=>{try{const saved=localStorage.getItem(key);return values.includes(saved)?saved:initial}catch{return initial}};
const apply=()=>{
if(!data.themeChoice)return;
data.theme=data.themeChoice==="auto"?(light.matches?"light":"dark"):data.themeChoice;
data.os=data.osChoice==="auto"?(/Mac|iP/.test(navigator.platform)?"mac":/Win/.test(navigator.platform)?"windows":"linux"):data.osChoice;
meta.content=colors[data.color][data.theme]};
data.themeChoice=read("${STORAGE.themeChoice}",["dark","light"],"auto");
data.color=read("${STORAGE.color}",Object.keys(colors),"one");
data.osChoice=read("${STORAGE.osChoice}",["mac","windows","linux"],"auto");
const languages=${JSON.stringify(site.languages)},first=location.pathname.slice(${basePath.length}).split("/")[1];
data.language=read("${STORAGE.language}",languages,languages.includes(first)?first:"${site.languages[0]}");
root.lang=${JSON.stringify(Object.fromEntries(site.languages.map((language) => [language, LANGUAGES[language].tag])))}[data.language];
if(data.language!=="${site.languages[0]}")data.translating="";
try{const width=Number(localStorage.getItem("${SIDEBAR_WIDTH.key}"));if(width>=${SIDEBAR_WIDTH.min})root.style.setProperty("--sidebar-width",width+"px")}catch{}
data.explorer=read("${STORAGE.explorer}",["closed"],"open");
meta.name="theme-color";document.head.append(meta);apply();
light.addEventListener("change",apply);
new MutationObserver(apply).observe(root,{attributeFilter:["data-theme-choice","data-color","data-os-choice"]})
})()`;

/** 화면이 멈춰 React 가 <html> 을 새로 그리면 채워 둔 설정이 지워지고 스크립트는 다시 실행되지 않는다. 그때 다시 채운다 */
export function restorePreferences() {
  const root = document.documentElement;
  if (root.dataset.themeChoice) return;
  const script = document.createElement("script");
  script.textContent = preferenceScript;
  document.head.append(script);
  script.remove();
  // 문구를 받는 동안 글자를 감추는 표시. 이미 보이던 화면이라 감추지 않는다
  delete root.dataset.translating;
}
