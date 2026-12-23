/** <html> 의 data-* 에 두는 화면 설정 */
export type RootData = {
  /** 지금 보이는 모양. 고른 것이 자동이면 기기를 따른다 */
  theme: "dark" | "light";
  color: "one" | "github" | "dracula" | "catppuccin";
  os: "mac" | "windows" | "linux";
  themeChoice: "auto" | RootData["theme"];
  osChoice: "auto" | RootData["os"];
  explorer: "open" | "closed";
};

/** 방문자가 바꿀 수 있는 것과 브라우저에 저장하는 이름 */
export const STORAGE = { themeChoice: "theme", color: "color", osChoice: "os", explorer: "explorer" } as const;

/** 휴대폰 브라우저의 주소창 색. theme.css 의 --shell 과 같다 */
export const BROWSER_COLOR: Record<RootData["color"], Record<RootData["theme"], string>> = {
  one: { dark: "#1e2227", light: "#eaeaeb" },
  github: { dark: "#010409", light: "#f6f8fa" },
  dracula: { dark: "#21222c", light: "#efeddc" },
  catppuccin: { dark: "#181825", light: "#e6e9ef" },
};

/**
 * 화면이 그려지기 전에 실행해 깜빡이지 않게 한다.
 * 그 뒤로도 고른 것이나 기기의 밝기가 바뀌면 보이는 모양과 주소창 색을 맞춘다.
 */
export const preferenceScript = `(()=>{
const colors=${JSON.stringify(BROWSER_COLOR)},root=document.documentElement,data=root.dataset,light=matchMedia("(prefers-color-scheme: light)"),meta=document.createElement("meta");
const read=(key,values,initial)=>{try{const saved=localStorage.getItem(key);return values.includes(saved)?saved:initial}catch{return initial}};
const apply=()=>{
data.theme=data.themeChoice==="auto"?(light.matches?"light":"dark"):data.themeChoice;
data.os=data.osChoice==="auto"?(/Mac|iP/.test(navigator.platform)?"mac":/Win/.test(navigator.platform)?"windows":"linux"):data.osChoice;
meta.content=colors[data.color][data.theme]};
data.themeChoice=read("${STORAGE.themeChoice}",["dark","light"],"auto");
data.color=read("${STORAGE.color}",Object.keys(colors),"one");
data.osChoice=read("${STORAGE.osChoice}",["mac","windows","linux"],"auto");
data.explorer=read("${STORAGE.explorer}",["closed"],"open");
meta.name="theme-color";document.head.append(meta);apply();
light.addEventListener("change",apply);
new MutationObserver(apply).observe(root,{attributeFilter:["data-theme-choice","data-color","data-os-choice"]})
})()`;
