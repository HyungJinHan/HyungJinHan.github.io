// kramdown 2.6.1 과 kramdown-parser-gfm 1.1.0(MIT, © Thomas Leitner 외)의 파서를 TypeScript 로 옮긴 것. 라이선스 원문은 THIRD_PARTY_NOTICES.md 에 있다.
// 글은 이 규칙에 맞춰 쓰여 있다 — 목록 · 용어 설명 · HTML 안쪽 처리가 CommonMark 와 달라 그대로 옮겼다.
// 읽는 것마다 파일이 다르다: state(공통) → spans(문장) → table(표) → html → lists(목록) → parser(나머지 덩어리와 마무리)
import { ListReader } from "./lists";
import * as P from "./patterns";
import { Scanner } from "./scanner";
import { linkId, lstrip, newIal, rstrip, strip } from "./state";
import { Node } from "./types";

export class Parser extends ListReader {
  private readonly headerIds = new Map<string, number>();

  constructor(source: string) {
    super();
    this.parseBlocks(this.root, source.replace(/\r\n?/g, "\n").replace(/\n$/, "") + "\n");
    this.updateTree(this.root);
    for (const { content } of this.footnotes.values()) this.updateTree(content);
    this.finish(this.root);
  }

  // ---- 덩어리(block)

  protected parseBlocks(node: Node, text?: string, line?: number): boolean {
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
function plainText(node: Node): string {
  switch (node.type) {
    case "text": case "codespan": case "math":
      return node.value;
    case "entity": case "smart_quote": case "typographic_sym": case "footnote":
      return ""; // 주소를 만들 때 어차피 빠지는 글자들
    default:
      return node.children.map(plainText).join("");
  }
}
