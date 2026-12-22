export const THEME_KEY = "theme";

/** 화면이 그려지기 전에 실행해 테마가 깜빡이지 않게 한다. 고른 적이 없으면 기기 설정을 따른다. */
export const themeScript = `(()=>{let t;try{t=localStorage.getItem("${THEME_KEY}")}catch{}if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t})()`;
