// 원본은 kramdown 이다. parser.ts 의 설명을 볼 것.
import { HtmlReader } from "./html";
import * as P from "./patterns";
import { Scanner } from "./scanner";
import { lstrip, newIal } from "./state";
import { Node } from "./types";

const CHECKBOX = '<input type="checkbox" class="task-list-item-checkbox" disabled="disabled" />';
const CHECKBOX_ON =
  '<input type="checkbox" class="task-list-item-checkbox" disabled="disabled" checked="checked" />';

/** 목록과 용어 설명 */
export abstract class ListReader extends HtmlReader {
  /** 첫 줄에서 들여쓰기 폭을 재고, 뒤따르는 줄을 알아볼 정규식을 만든다 */
  private firstListLine(width: number, text: string) {
    let indentation = width;
    let content = text;
    if (P.LIST_ITEM_IAL_CHECK.test(content)) indentation = 4;
    else {
      while (/^ *\t/.test(content)) {
        const used = /^ */.exec(content)![0].length + indentation;
        content = content.replace(
          /^( *)(\t+)/,
          (_, spaces: string, tabs: string) => spaces + " ".repeat(4 - (used % 4) + (tabs.length - 1) * 4),
        );
      }
      indentation += /^ */.exec(content)![0].length;
    }
    return { content: lstrip(content), indentation, ...P.listLinePatterns(indentation) };
  }

  private takeItemIal(node: Node, text: string) {
    return text.replace(P.LIST_ITEM_IAL, (_, attrs: string) => {
      this.parseAttributes(attrs, (node.options.ial ??= newIal()));
      return "";
    });
  }

  protected list() {
    const { src } = this;
    const type = src.match(P.LIST_START_UL) ? "ul" : "ol";
    let startRe = P.listStart(type);
    const list = this.block(type);
    const parts: { text: string; line: number }[][] = [];
    let line: ReturnType<ListReader["firstListLine"]> | undefined;
    let eobFound = false;
    let nested = false;
    let blank = false;
    const startsList = (text: string) => P.LIST_START.test(text);

    while (!src.eos) {
      const start = src.line;
      if (blank && src.match(P.HR)) break;
      if (src.scan(P.EOB_MARKER)) {
        eobFound = true;
        break;
      }
      if (src.scan(startRe)) {
        line = this.firstListLine(src.m![1].length, src.m![2]);
        const item = new Node("li", "", { line: start });
        list.children.push(item);
        const content = this.takeItemIal(item, line.content);
        startRe = P.listStart(type, line.indentation);
        nested = startsList(content);
        blank = false;
        parts.push([{ text: content, line: start }]);
        continue;
      }
      if (!line) break;
      const part = parts[parts.length - 1];
      let text = src.scan(line.follow) ?? (blank ? null : src.scan(line.lazy));
      if (text !== null) {
        text = text.replace(/^\t+/, (tabs) => "    ".repeat(tabs.length));
        const dedented = text.replace(line.indent, "");
        const indented = dedented !== text || line.indentation === 0;
        text = dedented;
        if (!nested && indented && startsList(text)) {
          part.push({ text: "", line: start });
          nested = true;
        } else if (nested && !indented && startsList(text)) {
          text = " ".repeat(line.indentation + 4) + text;
        }
        part[part.length - 1].text += text;
        blank = false;
      } else if ((text = src.scan(P.BLANK_LINE)) !== null) {
        nested = true;
        blank = true;
        part[part.length - 1].text += text;
      } else break;
    }

    this.tree.children.push(list);
    let last: Node | undefined;
    const items = list.children;
    items.forEach((item, index) => {
      const temp = new Node("temp");
      this.isolate(() => {
        for (const part of parts[index]) {
          this.src = new Scanner(part.text, part.line);
          this.parseBlocks(temp);
        }
      });
      item.children = temp.children;
      const { children } = item;
      if (!children.length) return;
      const [first] = children;
      if (first.type === "p" && children[1]?.type === "eob" && first.options.ial) children.splice(1, 1);
      const isLast = index === items.length - 1;
      if (
        first.type === "p" &&
        (children.length < 2 || children[1].type !== "blank" || (isLast && children.length === 2 && !eobFound)) &&
        (!isLast ||
          items.length === 1 ||
          items.slice(0, -1).some(({ children: [head] }) => !head || head.type !== "p" || head.options.transparent))
      ) {
        if (children.length > 1 && children[1].type !== "blank") first.children[0].value += "\n";
        first.options.transparent = true;
      }
      last = item.last!.type === "blank" ? children.pop() : undefined;
    });
    if (last && !eobFound) this.tree.children.push(last);
    this.taskList();
    return true;
  }

  /** GFM 의 할 일 목록 */
  private taskList() {
    const list = this.tree.children.findLast(({ type }) => type === "ul" || type === "ol")!;
    let isTask = false;
    for (const item of list.children) {
      const head = item.children[0];
      if (head?.type !== "p") continue;
      const text = head.children[0];
      const next = text.value
        .replace(/^[ \t\r\n\f\v]*\[ \][ \t\r\n\f\v]+/, CHECKBOX)
        .replace(/^[ \t\r\n\f\v]*\[x\][ \t\r\n\f\v]+/i, CHECKBOX_ON);
      if (next !== text.value) isTask = true;
      text.value = next;
      if (isTask) item.attr.class = "task-list-item";
    }
    if (isTask) list.attr.class = "task-list";
  }

  protected definitionList() {
    const { src } = this;
    const siblings = this.tree.children;
    const [before, last] = [siblings[siblings.length - 2], siblings[siblings.length - 1]];
    if (!last || (last.type !== "p" && !(last.type === "blank" && last.value === "\n" && before?.type === "p"))) {
      return false;
    }
    const list = this.block("dl");
    let para = siblings.pop()!;
    let asPara = false;
    if (para.type === "blank") {
      para = siblings.pop()!;
      asPara = true;
    }
    for (const line of para.children[0].value.split("\n")) {
      const term = new Node("dt");
      const text = this.takeItemIal(term, line);
      term.options.rawText = text;
      term.children.push(new Node("raw_text", text));
      list.children.push(term);
    }
    list.options.ial = para.options.ial;

    let startRe = P.DEFINITION_START;
    let line: ReturnType<ListReader["firstListLine"]> | undefined;
    let item: Node | undefined;
    let blank = false;
    while (!src.eos) {
      let text: string | null;
      const start = src.line;
      if (src.scan(startRe)) {
        line = this.firstListLine(src.m![1].length, src.m![2]);
        item = new Node("dd", "", { firstAsPara: asPara, line: start });
        item.value = this.takeItemIal(item, line.content);
        list.children.push(item);
        startRe = P.listStart("dl", line.indentation);
        asPara = blank = false;
      } else if (!line || !item || src.match(P.EOB_MARKER)) break;
      else if ((text = src.scan(line.follow) ?? (blank ? null : src.scan(line.lazy))) !== null) {
        item.value += text.replace(/^\t+/, (tabs) => "    ".repeat(tabs.length)).replace(line.indent, "");
        asPara = blank = false;
      } else if ((text = src.scan(P.BLANK_LINE)) !== null) {
        item.value += text;
        asPara = blank = true;
      } else break;
    }

    let trailing: Node | undefined;
    for (const child of list.children) {
      if (child.type === "dt") continue;
      const { value } = child;
      child.value = "";
      this.parseBlocks(child, value, child.options.line);
      if (!child.children.length) continue;
      trailing = child.last!.type === "blank" ? child.children.pop() : undefined;
      const head = child.children[0];
      if (head?.type === "p" && !child.options.firstAsPara) {
        if (child.children.length > 1) head.children[0].value += "\n";
        head.options.transparent = true;
      }
    }

    const tail = siblings[siblings.length - 1];
    const previous = tail?.type === "blank" ? siblings[siblings.length - 2] : tail;
    if (previous?.type === "dl") {
      if (tail !== previous) siblings.pop();
      previous.children.push(...list.children);
    } else siblings.push(list);
    if (trailing) siblings.push(trailing);
    return true;
  }
}
