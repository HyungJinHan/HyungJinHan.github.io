import { insertSnippet, placeAfter, type Snippet } from "./insert";
import { readLines } from "./lines";

const BLOCK = /^(?:P|DIV|LI|H[1-6])$/;

/** 칸 안의 글. 칸 안에서 줄을 바꾼 곳은 <br> 로 남긴다 */
function readCell(cell: Node): string {
  let text = "";
  const read = (node: Node) => {
    if (node.nodeType === 3) text += node.nodeValue!.replace(/\s+/g, " ");
    else if (node.nodeName === "BR") text += "\n";
    else {
      const isBlock = BLOCK.test(node.nodeName);
      if (isBlock) text += "\n";
      node.childNodes.forEach(read);
      if (isBlock) text += "\n";
    }
  };
  cell.childNodes.forEach(read);
  return text;
}

/** 표의 문법으로 읽히는 글자를 막고 줄을 맞춘다. 첫 줄은 제목 줄이 된다 */
export function writeTable(rows: string[][]): string | null {
  const cells = rows.map((row) =>
    row.map((text) =>
      text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .join("<br>")
        .replace(/\|/g, "\\|")
        .replace(/<(?!br>)(?=[a-z/!])/gi, "\\<"),
    ),
  );
  const isUsed = (column: number) => cells.some((row) => row[column]);
  const kept = cells.filter((row) => row.some(Boolean));
  let width = Math.max(0, ...kept.map((row) => row.length));
  while (width && !isUsed(width - 1)) width--;
  if (kept.length < 2 || width < 2) return null;
  const line = (row: string[]) => `| ${Array.from({ length: width }, (_, column) => row[column] ?? "").join(" | ")} |`;
  const [head, ...body] = kept;
  return [line(head), line(Array(width).fill("---")), ...body.map(line)].join("\n");
}

/** 엑셀이나 웹에서 표만 복사했으면 마크다운 표로 바꾼다. 다른 글이 섞여 있거나 칸이 하나면 null */
export function readTable(html: string): string | null {
  if (!/<table/i.test(html)) return null;
  const page = new DOMParser().parseFromString(html, "text/html");
  const [table, ...others] = page.querySelectorAll("table");
  if (others.length) return null;
  const rows: string[][] = [];
  [...table.rows].forEach((row, at) => {
    const line = (rows[at] ??= []);
    let column = 0;
    for (const cell of row.cells) {
      while (line[column] !== undefined) column++;
      // 합친 칸은 왼쪽 위에만 글을 두고 나머지는 비워 둔다
      for (let down = 0; down < Math.min(cell.rowSpan || 1, table.rows.length - at); down++) {
        for (let right = 0; right < cell.colSpan; right++) (rows[at + down] ??= [])[column + right] = down || right ? "" : readCell(cell);
      }
      column += cell.colSpan;
    }
  });
  table.remove();
  page.querySelectorAll("style, script").forEach((element) => element.remove());
  return page.body.textContent!.trim() ? null : writeTable(rows.map((row) => Array.from(row, (text) => text ?? "")));
}

/** 표를 앞뒤와 띄워 넣는다. 코드 상자와 이미 있는 표 안에서는 바꾸지 않는다 */
export function pasteTable(field: HTMLTextAreaElement, html: string) {
  const { value, selectionStart: from, selectionEnd: to } = field;
  const line = readLines(value.slice(0, from)).at(-1)!;
  if (line.kind === "code" || line.text.startsWith("|")) return false;
  const table = readTable(html);
  if (!table) return false;
  const snippet: Snippet = { before: table, text: "", after: "", block: true };
  const isLineStart = from === 0 || value[from - 1] === "\n";
  const range = from !== to || isLineStart ? { from, to } : placeAfter(value, from, snippet);
  const rest = value.slice(range.to);
  insertSnippet(field, { ...snippet, after: rest && !rest.startsWith("\n") ? "\n" : "" }, range);
  return true;
}
