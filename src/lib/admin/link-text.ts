import { site } from "@/config/site";
import type { Range } from "./insert";

export type Link = { name: string; url: string; /** 새 창에서 연다 */ isNewWindow: boolean };
export type FoundLink = Link & Range & { /** 주소 뒤의 풍선말 */ title: string; /** target 말고 붙어 있던 표시 */ attributes: string };

/** 주소에는 {{site.url}} 과 짝이 맞는 괄호가 들어갈 수 있다. 사진은 고르지 않는다 */
const LINK = /(?<![!\\])\[((?:\\.|\[[^\]\n]*\]|[^[\]\\\n])*)\]\(((?:\{\{[^}\n]*\}\}|\([^()\s]*\)|[^()\s])*)(\s+"[^"\n]*")?\)(?:\{:([^}\n]*)\})?/g;
const TARGET = /\s*\b(?:target|rel)=(?:"[^"]*"|'[^']*'|\S+)/g;
const NEW_WINDOW = /\btarget=["']?_blank/;

/** 고른 자리를 감싸는 링크 */
export function findLink(source: string, { from, to }: Range): FoundLink | undefined {
  const lineStart = source.lastIndexOf("\n", from - 1) + 1;
  const end = source.indexOf("\n", from);
  for (const match of source.slice(lineStart, end < 0 ? source.length : end).matchAll(LINK)) {
    const [raw, name, url, title = "", attributes = ""] = match;
    const start = lineStart + match.index;
    if (from < start || to > start + raw.length) continue;
    return { from: start, to: start + raw.length, name, url, title, isNewWindow: NEW_WINDOW.test(attributes), attributes: attributes.replace(TARGET, "").trim() };
  }
}

/** 본문에서 고른 글자로 창의 첫 값을 정한다. 주소를 골랐으면 주소 칸에 넣는다 */
export function toLink(selected: string): Pick<Link, "name" | "url"> {
  const text = selected.replace(/\s+/g, " ").trim();
  return /^https?:\/\/\S+$/.test(text) ? { name: "", url: text } : { name: text, url: "" };
}

/** https:// 를 빠뜨린 주소에 붙인다 */
export const completeUrl = (url: string) => (/^[\w-]+(\.[\w-]+)*\.[a-z]{2,}(:\d+)?([/?#]|$)/i.test(url.trim()) ? `https://${url.trim()}` : url.trim());

/** 다른 사이트로 가는 주소. 이메일과 전화는 화면이 바뀌지 않아 뺀다 */
export function isOutside(url: string) {
  const address = completeUrl(url);
  return /^(https?:)?\/\//i.test(address) && URL.canParse(address, site.url) && new URL(address, site.url).host !== new URL(site.url).host;
}

const isBalanced = (text: string, open: string, close: string) => {
  let depth = 0;
  for (const letter of text.replace(/\\./g, "")) {
    if (letter === open) depth++;
    if (letter === close && --depth < 0) return false;
  }
  return depth === 0;
};
/** 문법이 끊기는 글자를 바꾼다. {{ }} 안의 빈칸은 그대로 둔다 */
const cleanUrl = (url: string) => {
  const written = completeUrl(url).replace(/\{\{[^}]*\}\}|\s/g, (found) => (found.startsWith("{{") ? found : "%20"));
  return isBalanced(written, "(", ")") ? written : written.replace(/\(/g, "%28").replace(/\)/g, "%29");
};
const cleanName = (name: string) => (isBalanced(name, "[", "]") ? name : name.replace(/(?<!\\)[[\]]/g, "\\$&"));

export function writeLink({ name, url, isNewWindow }: Link, { title = "", attributes = "" }: Partial<FoundLink> = {}) {
  const address = cleanUrl(url);
  const marks = [attributes, isNewWindow && 'target="_blank"'].filter(Boolean).join(" ");
  return `[${cleanName(name.trim()) || address}](${address}${title})${marks && `{: ${marks} }`}`;
}
