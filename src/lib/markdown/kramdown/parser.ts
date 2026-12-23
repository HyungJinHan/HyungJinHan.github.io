// kramdown 2.6.1 과 kramdown-parser-gfm 1.1.0(MIT, © Thomas Leitner 외)의 파서를 TypeScript 로 옮긴 것. 라이선스 원문은 THIRD_PARTY_NOTICES.md 에 있다.
// 글은 이 규칙에 맞춰 쓰여 있다 — 목록 · 용어 설명 · HTML 안쪽 처리가 CommonMark 와 달라 그대로 옮겼다.
import * as P from "./patterns";
import { Scanner } from "./scanner";
import { Node, type Attrs, type ContentModel, type Ial, type NodeOptions, type NodeType } from "./types";

type TextType = "raw_text" | "text";

const SPAN_PARSERS: readonly P.SpanParser[] = [
  "emphasis", "codespan", "autolink", "spanHtml", "footnote", "link", "smartQuote",
  "math", "extension", "entity", "typographic", "lineBreak", "escaped", "strike",
];

const CHECKBOX = '<input type="checkbox" class="task-list-item-checkbox" disabled="disabled" />';
const CHECKBOX_ON =
  '<input type="checkbox" class="task-list-item-checkbox" disabled="disabled" checked="checked" />';

const newIal = (): Ial => ({ attrs: {}, refs: [] });
const lstrip = (text: string) => text.replace(/^[ \t\r\n\f\v]+/, "");
const rstrip = (text: string) => text.replace(/[ \t\r\n\f\v\0]+$/, "");
const strip = (text: string) => lstrip(rstrip(text));
const linkId = (id: string) => id.replace(/[ \t\r\n\f\v]+/g, " ").toLowerCase();

export interface FootnoteDef {
  content: Node;
}

export class Parser {
  readonly root = new Node("root");
  readonly footnotes = new Map<string, FootnoteDef>();
  private readonly linkDefs = new Map<string, { url: string; title?: string; eob: Node }>();
  private readonly alds = new Map<string, Ial>();
  private readonly headerIds = new Map<string, number>();

  private src = new Scanner("");
  private tree = this.root;
  private blockIal: Ial | null = null;
  private stack: Node[] = [];
  private textType: TextType = "raw_text";
  private stopBlocks = false;

  constructor(source: string) {
    this.parseBlocks(this.root, source.replace(/\r\n?/g, "\n").replace(/\n$/, "") + "\n");
    this.updateTree(this.root);
    for (const { content } of this.footnotes.values()) this.updateTree(content);
    this.finish(this.root);
  }

  // ---- 공통

  private addText(text: string, tree = this.tree, type: NodeType = this.textType) {
    if (tree.last?.type === type) tree.last.value += text;
    else if (text) tree.children.push(new Node(type, text));
  }

  private block(type: NodeType, value = "", options: NodeOptions = {}) {
    const node = new Node(type, value, options);
    if (this.blockIal) {
      node.options.ial = this.blockIal;
      this.blockIal = null;
    }
    return node;
  }

  private isolate<T>(run: () => T): T {
    const saved = [this.src, this.tree, this.blockIal, this.stack, this.textType] as const;
    const result = run();
    [this.src, this.tree, this.blockIal, this.stack, this.textType] = saved;
    return result;
  }

  private spansOf(text: string, type: TextType, parsers?: readonly P.SpanParser[], into = new Node("root")) {
    return this.isolate(() => {
      this.src = new Scanner(text);
      this.stack = [];
      this.textType = type;
      this.parseSpans(into, undefined, parsers);
      return into;
    });
  }

  private parseAttributes(text: string, ial: Ial) {
    for (const [, key, quote, value, ref, idOrClass] of text.matchAll(P.ATTR_ITEM)) {
      if (ref) ial.refs.push(ref);
      else if (idOrClass) {
        for (const [, id, name] of idOrClass.matchAll(/#([A-Za-z][\w:-]*)|\.([^ \t\r\n\f\v.#]+)/g)) {
          if (name) ial.attrs.class = lstrip(`${ial.attrs.class ?? ""} ${name}`);
          else ial.attrs.id = id;
        }
      } else if (key) ial.attrs[key] = value.replace(new RegExp(`\\\\(\\}|${quote})`, "g"), "$1");
    }
  }

  private applyIal(attr: Attrs, ial: Ial) {
    for (const ref of ial.refs) {
      const ald = this.alds.get(ref);
      if (ald) this.applyIal(attr, ald);
    }
    for (const [key, value] of Object.entries(ial.attrs)) {
      attr[key] = key === "class" ? lstrip(`${attr.class ?? ""} ${value}`) : value;
    }
  }

  // ---- 덩어리(block)

  private parseBlocks(node: Node, text?: string, line?: number): boolean {
    this.stack.push(this.tree);
    const saved = { tree: this.tree, src: this.src, blockIal: this.blockIal };
    this.tree = node;
    this.blockIal = null;
    if (text !== undefined) this.src = new Scanner(text, line);
    let closed = false;
    while (!this.src.eos) {
      const start = this.src.line;
      this.parseBlock();
      if (node.last) node.last.options.line ??= start;
      if (this.stopBlocks) {
        this.stopBlocks = false;
        closed = true;
        break;
      }
    }
    this.stack.pop();
    this.tree = saved.tree;
    this.src = saved.src;
    this.blockIal = saved.blockIal;
    return closed;
  }

  private parseBlock() {
    const { src } = this;
    const done =
      (src.match(P.BLANK_LINE) && this.blankLine()) ||
      (src.match(P.INDENT_START) && this.codeBlock()) ||
      (src.match(P.FENCE_START) && this.fence()) ||
      (src.match(P.BLOCKQUOTE_START) && this.blockquote()) ||
      (src.match(P.ATX_HEADER) && this.atxHeader()) ||
      (src.match(P.HR) && this.horizontalRule()) ||
      (src.match(P.LIST_START) && this.list()) ||
      (src.match(P.DEFINITION_START) && this.definitionList()) ||
      (src.match(P.HTML_BLOCK_START) && this.blockHtml()) ||
      (src.match(P.SETEXT_HEADER) && this.setextHeader()) ||
      (src.match(P.BLOCK_MATH) && this.blockMath()) ||
      (src.match(P.TABLE_START) && this.table()) ||
      (src.match(P.FOOTNOTE_DEF) && this.footnoteDefinition()) ||
      (src.match(P.LINK_DEF) && this.linkDefinition()) ||
      (src.match(P.EXTENSION_START) && this.blockExtension()) ||
      (src.match(P.EOB_MARKER) && this.eob());
    if (!done) this.paragraph();
  }

  private get afterBoundary() {
    const { last } = this.tree;
    return !last || last.type === "blank" || (last.type === "eob" && !last.value) || this.blockIal !== null;
  }

  private blankLine() {
    this.src.skipMatched();
    const text = this.src.m![0];
    if (this.tree.last?.type === "blank") this.tree.last.value += text;
    else this.tree.children.push(this.block("blank", text));
    return true;
  }

  private eob() {
    this.src.skipMatched();
    this.tree.children.push(this.block("eob"));
    return true;
  }

  private codeBlock() {
    const data = this.src.scan(P.CODEBLOCK_MATCH);
    if (!data) return false;
    const value = data.replace(/\n( {0,3}[^ \t\r\n\f\v])/g, " $1").replace(/^(?:\t| {4})/gm, "");
    this.tree.children.push(this.block("codeblock", value));
    return true;
  }

  private fence() {
    if (!this.src.match(P.FENCE)) return false;
    this.src.skipMatched();
    const [, , , lang, name, code] = this.src.m!;
    const node = this.block("codeblock", code);
    if (lang?.trim()) {
      node.options.lang = lang.trim();
      node.attr.class = `language-${name}`;
    }
    this.tree.children.push(node);
    return true;
  }

  private blockquote() {
    const { line } = this.src;
    let text = this.src.scan(/.*?\n/)!;
    while (!this.src.match(P.LAZY_END_RE)) text += this.src.scan(/.*?\n/)!;
    const node = this.block("blockquote");
    this.tree.children.push(node);
    this.parseBlocks(node, text.replace(/^ {0,3}> ?/gm, ""), line);
    return true;
  }

  private header(level: number, contents: string, closing: boolean) {
    let text = rstrip(contents);
    const id = /[\t ]\{#([\p{L}_:][\p{L}\p{N}\-._:]*)\}$/u.exec(text);
    if (id) text = rstrip(text.slice(0, -id[0].length));
    if (closing) text = rstrip(text.replace(/[\t ]#+$/, ""));
    if (!text) return false;
    this.src.skipMatched();
    const node = this.block("header", "", { level, rawText: text });
    this.addText(text, node);
    if (id) node.attr.id = id[1];
    this.tree.children.push(node);
    return true;
  }

  private atxHeader() {
    const [, level, contents] = this.src.m!;
    return this.header(level.length, contents, true);
  }

  private setextHeader() {
    if (!this.afterBoundary) return false;
    const [, contents, level] = this.src.m!;
    return this.header(level === "-" ? 2 : 1, contents, false);
  }

  private horizontalRule() {
    this.src.skipMatched();
    this.tree.children.push(this.block("hr"));
    return true;
  }

  private paragraph() {
    const start = this.src.pos;
    let text = this.src.scan(/.*?\n/)!;
    while (!this.src.match(P.PARAGRAPH_END)) text += this.src.scan(/.*?\n/)!;
    text = rstrip(text);
    const { last } = this.tree;
    if (last?.type === "p") {
      const joiner = this.src.src.slice(Math.max(start - 3, 0), start) === "  \n" ? "  \n" : "\n";
      if (last.last?.type === this.textType) last.last.value += joiner + text;
      else this.addText(text, last);
      return;
    }
    const node = this.block("p");
    this.tree.children.push(node);
    this.addText(lstrip(text), node);
  }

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

  private list() {
    const { src } = this;
    const type = src.match(P.LIST_START_UL) ? "ul" : "ol";
    let startRe = P.listStart(type);
    const list = this.block(type);
    const parts: { text: string; line: number }[][] = [];
    let line: ReturnType<Parser["firstListLine"]> | undefined;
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

  private definitionList() {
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
    let line: ReturnType<Parser["firstListLine"]> | undefined;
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

  private blockMath() {
    if (!this.afterBoundary) return false;
    const { src } = this;
    const [, escaped, data] = src.m!;
    if (escaped) return false;
    const start = src.pos;
    src.skipMatched();
    if (src.match(P.BLOCK_BOUNDARY)) {
      this.tree.children.push(this.block("math", strip(data), { category: "block" }));
      return true;
    }
    src.pos = start;
    return false;
  }

  private footnoteDefinition() {
    const [, name, text] = this.src.m!;
    const { line } = this.src;
    this.src.skipMatched();
    const content = new Node("footnote_def");
    this.parseBlocks(content, text.replace(/^(?:\t| {4})/gm, ""), line);
    this.tree.children.push(this.block("eob", "footnote_def"));
    this.footnotes.set(name, { content });
    return true;
  }

  private linkDefinition() {
    const [, id, bracketed, plain, , title] = this.src.m!;
    if (/[ \t]+["']/.test(plain ?? "")) return false;
    this.src.skipMatched();
    const eob = this.block("eob", "link_def");
    this.tree.children.push(eob);
    this.linkDefs.set(linkId(id), { url: bracketed ?? plain, title, eob });
    return true;
  }

  private blockExtension() {
    const { src, tree } = this;
    if (src.scan(P.ALD_START)) {
      const [, name, attrs] = src.m!;
      const ald = this.alds.get(name) ?? newIal();
      this.alds.set(name, ald);
      this.parseAttributes(attrs, ald);
      tree.children.push(this.block("eob", "ald"));
      return true;
    }
    if (src.scan(P.COMMENT_BLOCK)) {
      if (src.m![1] === "nomarkdown") tree.children.push(new Node("raw", src.m![2]));
      return true;
    }
    if (!src.scan(P.IAL_BLOCK_START)) return false;
    const attrs = src.m![1];
    const { last } = tree;
    if (last && last.type !== "blank" && (last.type !== "eob" || ["link_def", "footnote_def"].includes(last.value))) {
      this.parseAttributes(attrs, (last.options.ial ??= newIal()));
      if (!src.match(P.IAL_BLOCK_START)) tree.children.push(this.block("eob", "ial"));
    } else this.parseAttributes(attrs, (this.blockIal ??= newIal()));
    return true;
  }

  // ---- 표

  private table() {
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

  // ---- HTML

  private htmlAttributes(text: string) {
    const attrs: Attrs = {};
    for (const [, name, bare, double, single] of text.matchAll(P.HTML_ATTR)) {
      attrs[name.toLowerCase()] = bare ?? double ?? single ?? "";
    }
    return attrs;
  }

  private takeModel(attrs: Attrs, name: string, fallback: ContentModel): ContentModel {
    const { markdown } = attrs;
    delete attrs.markdown;
    switch (markdown) {
      case "0": return "raw";
      case "1": return P.contentModel(name);
      case "span": case "block": return markdown;
      default: return fallback;
    }
  }

  private get inRawHtml() {
    return this.tree.type === "html_element" && this.tree.options.contentModel === "raw";
  }

  private blockHtml() {
    const { src } = this;
    if (src.scan(P.HTML_COMMENT)) {
      this.tree.children.push(new Node("xml_comment", src.m![0], { category: "block" }));
      src.scan(P.TRAILING_SPACE);
      return true;
    }
    if (src.match(P.HTML_TAG) && !P.SPAN_ELEMENTS.has(src.m![1].toLowerCase())) {
      src.skipMatched();
      this.htmlElement(src.m!);
      return true;
    }
    if (src.match(P.HTML_CLOSE) && !P.SPAN_ELEMENTS.has(src.m![1].toLowerCase())) {
      if (this.tree.type !== "html_element" || this.tree.value !== src.m![1].toLowerCase()) return false;
      src.skipMatched();
      this.stopBlocks = true;
      return true;
    }
    return false;
  }

  private htmlElement([, tag, attrText, slash]: RegExpMatchArray) {
    const { src } = this;
    const name = P.isHtmlElement(tag.toLowerCase()) ? tag.toLowerCase() : tag;
    const node = new Node("html_element", name, { category: "block" });
    node.attr = this.htmlAttributes(attrText);
    this.tree.children.push(node);
    if (this.blockIal) {
      node.options.ial = this.blockIal;
      this.blockIal = null;
    }
    const model = this.takeModel(node.attr, name, this.inRawHtml ? "raw" : P.contentModel(name));
    const rawText = name === "script" || name === "style";
    if (rawText) {
      this.addText(src.scanBefore(P.closeTag(name)) ?? this.takeRest(), node, "raw");
      src.scan(P.HTML_CLOSE_HERE);
    }
    if (model === "block") src.scan(P.TRAILING_SPACE);
    node.options.contentModel = model;
    node.options.isClosed = Boolean(slash) || P.VOID_ELEMENTS.has(name);
    if (rawText || node.options.isClosed) return;

    if (model === "block") this.parseBlocks(node);
    else if (model === "span") {
      this.addText(src.scanBefore(P.closeTag(name)) ?? this.takeRest(), node);
      src.scan(P.HTML_CLOSE_HERE);
    } else this.rawHtml(node);
    if (!this.inRawHtml) src.scan(P.TRAILING_SPACE);
  }

  private takeRest() {
    const text = this.src.rest();
    this.src.terminate();
    return text;
  }

  private rawHtml(node: Node) {
    const { src } = this;
    const parent = this.tree;
    this.stack.push(parent);
    this.tree = node;
    while (!src.eos) {
      const text = src.scanBefore(P.HTML_RAW_START);
      if (text === null) {
        this.addText(this.takeRest(), node, "text");
        break;
      }
      this.addText(text, node, "text");
      if (src.scan(P.HTML_COMMENT)) {
        node.children.push(new Node("xml_comment", src.m![0], { category: "block" }));
      } else if (src.scan(P.HTML_TAG_HERE)) this.htmlElement(src.m!);
      else if (src.scan(P.HTML_CLOSE_HERE)) {
        if (src.m![1].toLowerCase() === node.value.toLowerCase()) break;
        this.addText(src.m![0], node, "text");
      } else this.addText(src.getch(), node, "text");
    }
    this.stack.pop();
    this.tree = parent;
  }

  // ---- 문장 안(span)

  private parseSpans(
    node: Node,
    stop?: RegExp,
    parsers: readonly P.SpanParser[] = SPAN_PARSERS,
    accept: (match: RegExpMatchArray) => boolean = () => true,
  ): boolean {
    const { src } = this;
    this.stack.push(this.tree);
    const parent = this.tree;
    this.tree = node;
    const start = P.spanStart(parsers, stop);
    let found = false;
    while (!src.eos && !found) {
      const text = src.scanBefore(start);
      if (text === null) {
        if (!stop) this.addText(this.takeRest());
        break;
      }
      this.addText(text);
      if (stop && src.match(stop)) found = accept(src.m!);
      if (!found && !parsers.some((name) => this.span(name))) this.addText(src.getch());
    }
    this.stack.pop();
    this.tree = parent;
    return found;
  }

  private span(name: P.SpanParser): boolean {
    const { src } = this;
    switch (name) {
      case "emphasis": return src.match(P.EMPHASIS) && this.emphasis();
      case "codespan": return src.match(P.CODE_DELIM) && this.codespan();
      case "autolink": return src.match(P.AUTOLINK) && this.autolink();
      case "spanHtml": return src.match(P.HTML_SPAN_START) && this.spanHtml();
      case "footnote": return src.match(P.FOOTNOTE_MARKER) && this.footnoteMarker();
      case "link": return src.match(P.LINK_START) && this.link();
      case "smartQuote": return src.match(P.SMART_QUOTE) && this.smartQuote();
      case "math": return src.match(P.INLINE_MATH) && this.inlineMath();
      case "extension": return src.match(/\{:/) && this.spanExtension();
      case "entity": return src.match(P.ENTITY) && this.push("entity", src.m![0]);
      case "typographic": return src.match(P.TYPOGRAPHIC) && this.push("typographic_sym", src.m![0]);
      case "lineBreak": return src.match(P.LINE_BREAK) && this.push("br", "");
      case "escaped": return src.match(P.ESCAPED) && this.escaped();
      case "strike": return src.match(P.STRIKE) && this.strike();
    }
  }

  private push(type: NodeType, value: string) {
    this.src.skipMatched();
    this.tree.children.push(new Node(type, value));
    return true;
  }

  private escaped() {
    this.src.skipMatched();
    this.addText(this.src.m![1]);
    return true;
  }

  private inlineMath() {
    this.src.skipMatched();
    this.tree.children.push(new Node("math", strip(this.src.m![1]), { category: "span" }));
    return true;
  }

  private strike() {
    this.src.skipMatched();
    const node = new Node("html_element", "del", { category: "span" });
    this.tree.children.push(node);
    this.spansOf(this.src.m![0].slice(2, -2), "text", undefined, node);
    return true;
  }

  private emphasis() {
    const { src } = this;
    const before = src.src.slice(Math.max(src.pos - 50, 0), src.pos);
    const mark = src.scan(P.EMPHASIS)!;
    const start = src.pos;
    const char = mark[0];
    const type = mark.length === 2 ? "strong" : "em";
    if (
      (char === "_" && /[\p{L}\p{N}\p{M}]-?[\p{L}\p{N}\p{M}]*_*$/u.test(before)) ||
      /^[ \t\r\n\f\v]/.test(src.src.slice(src.pos, src.pos + 1)) ||
      this.tree.type === type ||
      this.stack.some((node) => node.type === type)
    ) {
      this.addText(mark);
      return true;
    }
    const attempt = (delim: string, kind: "em" | "strong") => {
      const node = new Node(kind);
      const escaped = delim.replace(/\*/g, "\\*");
      const found = this.parseSpans(node, new RegExp(escaped, "mu"), undefined, () => {
        const next = src.src.slice(src.pos, src.pos + 3);
        const rest = src.src.slice(src.pos + delim.length, src.pos + delim.length + 2);
        return (
          !/[ \t\r\n\f\v]/.test(src.src[src.pos - 1] ?? "") &&
          !(kind === "em" && next.startsWith(char + char) && next[2] !== char) &&
          !(char === "_" && /^[\p{L}\p{N}\p{M}]/u.test(rest)) &&
          node.children.length > 0
        );
      });
      return found ? { node, length: delim.length } : null;
    };
    let result = attempt(mark, type);
    if (!result && type === "strong" && this.tree.type !== "em") {
      src.pos = start - 1;
      result = attempt(char, "em");
    }
    if (result) {
      src.pos += result.length;
      this.tree.children.push(result.node);
    } else {
      src.pos = start;
      this.addText(mark);
    }
    return true;
  }

  private codespan() {
    const { src } = this;
    const before = src.src[src.pos - 1];
    const ticks = src.scan(P.CODE_DELIM)!;
    const start = src.pos;
    const simple = ticks.length === 1;
    const isSpace = (ch?: string) => ch !== undefined && /[ \t\r\n\f\v]/.test(ch);
    if (simple && (before === undefined || isSpace(before)) && isSpace(src.src[src.pos])) {
      this.addText(ticks);
      return true;
    }
    const end = src.src.indexOf(ticks, start);
    if (end < 0) {
      this.addText(ticks);
      return true;
    }
    src.pos = end + ticks.length;
    let text = src.src.slice(start, end);
    if (!simple) text = text.replace(/^ /, "").replace(/ $/, "");
    this.tree.children.push(new Node("codespan", text));
    return true;
  }

  private autolink() {
    this.src.skipMatched();
    const [, address, scheme] = this.src.m!;
    const node = new Node("a");
    node.attr.href = scheme ? address : `mailto:${address}`;
    this.addText(address.replace(/^mailto:/, ""), node);
    this.tree.children.push(node);
    return true;
  }

  private spanHtml() {
    const { src } = this;
    if (src.scan(P.HTML_COMMENT)) {
      this.tree.children.push(new Node("xml_comment", src.m![0], { category: "span" }));
      return true;
    }
    if (src.scan(P.HTML_CLOSE_HERE)) {
      this.addText(src.m![0]);
      return true;
    }
    if (!src.scan(P.HTML_TAG_HERE)) {
      this.addText(src.getch());
      return true;
    }
    const [whole, tag, attrText, slash] = src.m!;
    const name = P.isHtmlElement(tag.toLowerCase()) ? tag.toLowerCase() : tag;
    if (P.BLOCK_ELEMENTS.has(name)) {
      this.addText(whole);
      return true;
    }
    const attrs = this.htmlAttributes(attrText);
    for (const key of Object.keys(attrs)) attrs[key] = attrs[key]!.replace(/\n+/g, " ");
    const raw = P.contentModel(name) === "raw" || this.tree.options.contentModel === "raw";
    const model = this.takeModel(attrs, name, raw ? "raw" : "span") === "raw" ? "raw" : "span";
    const node = new Node("html_element", name, { category: "span", contentModel: model, isClosed: Boolean(slash) });
    node.attr = attrs;
    this.tree.children.push(node);
    if (slash || P.VOID_ELEMENTS.has(name)) return true;
    const stop = P.closeTag(name);
    if (this.parseSpans(node, stop, model === "raw" ? ["spanHtml"] : undefined)) src.scan(stop);
    else this.addText(this.takeRest(), node);
    return true;
  }

  private footnoteMarker() {
    this.src.skipMatched();
    const [whole, name] = this.src.m!;
    if (this.footnotes.has(name)) this.tree.children.push(new Node("footnote", name));
    else this.addText(whole);
    return true;
  }

  private smartQuote() {
    const { src } = this;
    for (const { re, lead, quotes } of P.QUOTE_RULES) {
      if (!src.scan(re)) continue;
      const [, first, second] = src.m!;
      if (lead) this.addText(first);
      const single = (lead ? second : first) === "'";
      const list =
        quotes === "open" ? [single ? "lsquo" : "ldquo"] : quotes === "close" ? [single ? "rsquo" : "rdquo"] : quotes;
      for (const quote of list) this.tree.children.push(new Node("smart_quote", quote));
      return true;
    }
    return false;
  }

  private spanExtension() {
    const { src } = this;
    if (src.scan(P.COMMENT_SPAN)) {
      if (src.m![1] === "nomarkdown") this.tree.children.push(new Node("raw", src.m![2]));
      return true;
    }
    const { last } = this.tree;
    if (last && last.type !== "text" && src.scan(P.IAL_SPAN)) {
      const ial = newIal();
      this.parseAttributes(src.m![1], ial);
      this.applyIal(last.attr, ial);
    } else this.addText(src.getch());
    return true;
  }

  private link() {
    const { src } = this;
    const mark = src.scan(P.LINK_START)!;
    const start = src.pos;
    const isLink = (node: Node) => node.type === "a" || node.type === "img";
    const giveUp = () => {
      src.pos = start;
      this.addText(mark);
      return true;
    };
    if (mark[0] !== "!" && (isLink(this.tree) || this.stack.some(isLink))) return giveUp();

    const node = new Node(mark[0] === "!" ? "img" : "a");
    let count = 1;
    const found = this.parseSpans(node, P.LINK_BRACKET, undefined, (match) => {
      count += match[1] ? -1 : 1;
      return count - node.children.filter(({ type }) => type === "img").length === 0;
    });
    if (!found) {
      giveUp();
      if (isLink(this.tree)) src.terminate();
      return true;
    }
    const alt = src.src.slice(start, src.pos).replace(/\\([\\.*_+`<>()[\]{}#!:|"'$=-])/g, "$1");
    src.scan(P.LINK_BRACKET);
    const add = (url: string, title?: string, ial?: Ial) => {
      if (ial) this.applyIal(node.attr, ial);
      if (node.type === "a") node.attr.href = url;
      else {
        node.attr.src = url;
        node.attr.alt ??= alt;
        node.children = [];
      }
      if (title) node.attr.title = title;
      this.tree.children.push(node);
      return true;
    };

    const byId = src.scan(P.LINK_ID) !== null;
    if (byId || src.src[src.pos] !== "(") {
      const def = this.linkDefs.get(linkId((byId && src.m![1]) || alt));
      return def ? add(def.url, def.title, def.eob.options.ial) : giveUp();
    }
    let url = "";
    if (src.scan(/\(<(.*?)>/)) {
      url = src.m![1];
      if (src.scan(/\)/)) return add(url);
    } else {
      let depth = 0;
      let part: string | null;
      while ((part = src.scanUntil(P.LINK_PAREN)) !== null) {
        url += part;
        if (src.m![2]) {
          if (--depth === 0) break;
        } else if (src.m![1]) depth++;
        else break;
      }
      url = strip(url.slice(1, -1));
      if (depth === 0) return add(url);
    }
    return src.scan(P.LINK_TITLE) ? add(url, src.m![2]) : giveUp();
  }

  // ---- 마무리

  private updateTree(node: Node) {
    const children: Node[] = [];
    for (const child of node.children) {
      if (child.type === "raw_text") {
        children.push(...this.spansOf(child.value, "text", undefined, new Node(node.type)).children);
        continue;
      }
      if (child.type !== "eob") {
        this.updateTree(child);
        children.push(child);
      }
      if (child.options.ial) this.applyIal(child.attr, child.options.ial);
    }
    node.children = children;
  }

  /** 제목 주소를 붙이고, 줄 끝의 \ 를 줄바꿈으로 바꾼다 */
  private finish(node: Node) {
    if (node.type === "html_element") return;
    node.children = node.children.flatMap((child, index) => {
      if (child.type === "text" && child.value.includes("\\\n")) {
        const lines = child.value.split("\\\n");
        const dropLast = lines[lines.length - 1] === "" && index === node.children.length - 1;
        return lines.flatMap((line, at) => {
          const text = new Node("text", at ? `\n${line}` : line);
          return at < lines.length - 2 || (at === lines.length - 2 && !dropLast) ? [text, new Node("br")] : [text];
        });
      }
      if (child.type === "header" && child.attr.id === undefined) child.attr.id = this.headerId(plainText(child));
      else this.finish(child);
      return [child];
    });
  }

  private headerId(text: string) {
    const base = text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- \t]/gu, "").replace(/[ \t]/g, "-");
    const count = this.headerIds.get(base) ?? 0;
    this.headerIds.set(base, count + 1);
    return count ? `${base}-${count}` : base;
  }
}

/** 제목에서 글자만 뽑는다 */
export function plainText(node: Node): string {
  switch (node.type) {
    case "text": case "codespan": case "math":
      return node.value;
    case "entity": case "smart_quote": case "typographic_sym": case "footnote":
      return ""; // 주소를 만들 때 어차피 빠지는 글자들
    default:
      return node.children.map(plainText).join("");
  }
}
