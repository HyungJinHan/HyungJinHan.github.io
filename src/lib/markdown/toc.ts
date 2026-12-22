export type TocItem = { id: string; text: string; depth: number };

const ENTITIES: Record<string, string> = { lt: "<", gt: ">", quot: '"', amp: "&" };
const HEADING = /<h([2-4])[^>]*? id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;

/** 제목 단계를 건너뛰어 써도 들여쓰기는 한 칸씩만 늘린다 */
export function extractToc(html: string): TocItem[] {
  const parents: number[] = [];
  return [...html.matchAll(HEADING)].map(([, rank, id, inner]) => {
    const level = Number(rank);
    while (parents.length && parents[parents.length - 1] >= level) parents.pop();
    parents.push(level);
    return { id, text: plainText(inner), depth: parents.length - 1 };
  });
}

const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&(lt|gt|quot|amp);/g, (_, name: string) => ENTITIES[name])
    .trim();
