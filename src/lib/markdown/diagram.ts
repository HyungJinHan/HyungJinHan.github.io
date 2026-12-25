import mermaid from "mermaid";
import { t } from "@/lib/i18n";

const WIDTH = 720;

mermaid.initialize({
  // 글자 폭과 같은 상자로 그려 옆으로 긴 그래프도 한눈에 보이게 한다
  flowchart: { useMaxWidth: false, minNodeWidth: 60, rankSpacing: 36 },
  gantt: { useMaxWidth: false, useWidth: WIDTH },
});
await mermaid.preload({
  types: ["flowchart", "gantt", "sequence", "class", "state", "er", "pie", "mindmap", "timeline", "gitGraph"],
});

const COLORED = /<ins class="(red|blue)"[^>]*>([^<]+)<\/ins>/g;
let count = 0;

/** 그래프를 미리 SVG 로 그려 둔다. 색은 post-content.css 의 --mermaid-* 가 테마에 맞춰 정한다. 그릴 수 없으면 undefined */
export function renderDiagram(source: string) {
  try {
    const { svg } = mermaid.renderSync(source, { id: `diagram-${++count}` });
    // mermaid 는 글자의 class 를 버리므로 빨강 · 파랑 표시를 다시 붙인다
    const colored = [...source.matchAll(COLORED)].reduce(
      (html, [, color, text]) =>
        html.replaceAll(`text-decoration="underline">${text}</tspan>`, `class="${color}">${text}</tspan>`),
      svg,
    );
    return { svg: colored, width: Number(/ width="([\d.]+)"/.exec(svg)?.[1] ?? WIDTH) };
  } catch (error) {
    console.warn(`${t("그래프를 그리지 못해 원문을 보입니다")}: ${error instanceof Error ? error.message : error}`);
  }
}
