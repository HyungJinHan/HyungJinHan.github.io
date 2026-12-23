// 원본은 kramdown 이다. parser.ts 의 설명을 볼 것.
import * as P from "./patterns";
import { SpanReader } from "./spans";
import { strip } from "./state";
import { Node, type NodeType } from "./types";

/** 표 */
export abstract class TableReader extends SpanReader {
  protected table() {
    if (!this.afterBoundary) return false;
    const { src } = this;
    const start = src.pos;
    const savedIal = this.blockIal;
    const table = this.block("table", "", { alignment: [] });
    const fail = () => {
      src.pos = start;
      this.blockIal = savedIal;
      return false;
    };
    src.match(P.TABLE_LINE);
    const leadingPipe = /^[ \t]*\|/.test(src.m![0]);
    src.scan(P.TABLE_SEP);
    let rows: Node[] = [];
    let hasFooter = false;
    let columns = 0;
    const group = (type: NodeType, force = false) => {
      if (hasFooter && type === "tbody" && !force) return;
      const node = new Node(type);
      node.children = rows;
      rows = [];
      table.children.push(node);
    };

    while (!src.eos && src.match(P.TABLE_LINE)) {
      const { line } = src;
      if (src.scan(P.TABLE_SEP)) {
        if (!rows.length) continue;
        if (table.options.alignment!.length || hasFooter) group("tbody");
        else {
          const separator = src.m![1];
          group("thead");
          table.options.alignment = Array.from(separator.matchAll(/[ \t]?(:?)-+(:?)[ \t]?/g), ([, left, right]) =>
            left && right ? "center" : left ? "left" : right ? "right" : "default",
          );
        }
      } else if (src.scan(P.TABLE_FOOT_SEP)) {
        if (rows.length) group("tbody", true);
        hasFooter = true;
      } else if (src.scan(P.TABLE_ROW)) {
        const row = this.tableRow(src.m![1], leadingPipe);
        columns = Math.max(columns, row.children.length);
        row.options.line = line;
        rows.push(row);
      } else break;
    }
    if (!src.match(P.BLOCK_BOUNDARY) || !this.isTable(src.src.slice(start, src.pos - 1))) return fail();
    if (rows.length) group(hasFooter ? "tfoot" : "tbody");
    if (!table.children.some(({ type }) => type === "tbody")) return fail();

    for (const { children } of table.children) {
      for (const row of children) while (row.children.length < columns) row.children.push(new Node("td"));
    }
    const { alignment } = table.options;
    table.options.alignment = Array.from({ length: columns }, (_, index) => alignment![index] ?? "default");
    this.tree.children.push(table);
    return true;
  }

  private tableRow(line: string, leadingPipe: boolean) {
    const cells: string[] = [];
    const append = (text: string) => {
      if (cells.length) cells[cells.length - 1] += text;
      else cells.push(text);
    };
    line.split(/(<code.*?>.*?<\/code>)/).forEach((text, index) => {
      if (index % 2) return append(text);
      for (const { type, value } of this.spansOf(text, "raw_text", ["codespan"]).children) {
        if (type === "raw_text") {
          const [head, ...others] = value.split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, "|"));
          append(head);
          cells.push(...others);
        } else {
          const ticks = (value.match(/`+/g) ?? []).sort().pop() ?? "";
          const space = ticks ? " " : "";
          append(`${ticks}\`${space}${value}${space}${ticks}\``);
        }
      }
    });
    if (leadingPipe && !strip(cells[0] ?? "")) cells.shift();
    if (cells.length && !strip(cells[cells.length - 1])) cells.pop();
    const row = new Node("tr");
    for (const text of cells) {
      const cell = new Node("td");
      cell.children.push(new Node("raw_text", strip(text)));
      row.children.push(cell);
    }
    return row;
  }

  /** 줄마다 코드 밖에 | 가 있는지 본다 */
  private isTable(text: string) {
    let onLine = false;
    for (const node of this.spansOf(text, "raw_text", ["codespan", "spanHtml"]).children) {
      const lines = node.value.replace(/\n+$/, "").split("\n");
      if (node.type === "codespan") {
        if (lines.length > 2 || (lines.length === 2 && !onLine)) break;
        if (lines.length === 2) onLine = false;
      } else {
        if (lines.length > 1 && !onLine && !P.TABLE_PIPE.test(lines[0])) break;
        onLine = (lines.length > 1 ? false : onLine) || P.TABLE_PIPE.test(lines[lines.length - 1]);
      }
    }
    return onLine;
  }
}
