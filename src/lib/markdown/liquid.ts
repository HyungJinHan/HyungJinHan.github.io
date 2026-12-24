import { t } from "@/lib/i18n";
import { admin } from "@/config/admin";
import { site } from "@/config/site";
import { template } from "@/config/template";

/** 이 블로그의 저장소. 내려받은 폴더에 저장소가 이어져 있지 않으면 템플릿의 것을 쓴다 */
const REPO = `https://github.com/${admin.repo || template.repo}`;

const youtube = (id: string) =>
  `<iframe class="embed-video" loading="lazy" src="https://www.youtube.com/embed/${id}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>\n`;

const YOUTUBE = /\{%\s*include embed\/youtube\.html id=['"]([\w-]+)['"]\s*%\}/g;

/** 정보 화면의 글 기록. 화면을 그릴 때 이 자리에 넣는다 */
export const CALENDAR = "{% include post-calendar.html %}";
const CALENDAR_TAG = /\{%\s*include post-calendar\.html\s*%\}/g;
const CALENDAR_PLACE = /<div [^>]*data-calendar[^>]*><\/div>/;
/** 주석으로 감춘 글 기록은 자리로 치지 않는다 */
export const splitCalendar = (html: string) => html.replace(/<!--[^]*?-->/g, "").split(CALENDAR_PLACE);

/** 바꾸면서 늘어나는 줄 수 */
export const addedLines = (body: string) => body.match(YOUTUBE)?.length ?? 0;

type LiquidOptions = { imagePath?: string; /** 잘못 쓴 문법을 알릴 때 쓰는 이름 */ name: string; /** 정보 화면에서만 쓰는 문법도 바꾼다 */ isAbout?: boolean };

/** 글에서 쓰는 {{ }} · {% %} 문법만 바꾼다. 모르는 {% %} 는 조용히 넘기지 않고 빌드를 멈춘다. */
export function expandLiquid(body: string, { imagePath = "", name, isAbout = false }: LiquidOptions) {
  return body
    .split(/\{%-?\s*raw\s*-?%\}([\s\S]*?)\{%-?\s*endraw\s*-?%\}/)
    .map((part, index) => (index % 2 ? part : expand(isAbout ? part.replace(CALENDAR_TAG, "<div data-calendar></div>") : part, imagePath, name)))
    .join("");
}

function expand(text: string, imagePath: string, name: string) {
  return text
    .replace(/\{\{\s*site\.url\s*\}\}/g, site.url)
    .replace(/\{\{\s*site\.repo\s*\}\}/g, REPO)
    .replace(/\{\{\s*page\.image-path\s*\}\}/g, imagePath)
    .replace(YOUTUBE, (_, id: string) => youtube(id))
    .replace(/\{%[\s\S]*?%\}/g, (tag) => {
      throw new Error(`${name}: ${t("지원하지 않는 문법")} ${tag}`);
    });
}
