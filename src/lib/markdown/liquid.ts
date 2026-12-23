import { site } from "@/config/site";

const youtube = (id: string) =>
  `<iframe class="embed-video" loading="lazy" src="https://www.youtube.com/embed/${id}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>\n`;

const YOUTUBE = /\{%\s*include embed\/youtube\.html id=['"]([\w-]+)['"]\s*%\}/g;

/** 바꾸면서 늘어나는 줄 수 */
export const addedLines = (body: string) => body.match(YOUTUBE)?.length ?? 0;

/** 글에서 쓰는 {{ }} · {% %} 문법만 바꾼다. 모르는 {% %} 는 조용히 넘기지 않고 빌드를 멈춘다. */
export function expandLiquid(body: string, imagePath: string, name: string) {
  return body
    .split(/\{%-?\s*raw\s*-?%\}([\s\S]*?)\{%-?\s*endraw\s*-?%\}/)
    .map((part, index) => (index % 2 ? part : expand(part, imagePath, name)))
    .join("");
}

function expand(text: string, imagePath: string, name: string) {
  return text
    .replace(/\{\{\s*site\.url\s*\}\}/g, site.url)
    .replace(/\{\{\s*page\.image-path\s*\}\}/g, imagePath)
    .replace(YOUTUBE, (_, id: string) => youtube(id))
    .replace(/\{%[\s\S]*?%\}/g, (tag) => {
      throw new Error(`${name}: 지원하지 않는 문법 ${tag}`);
    });
}
