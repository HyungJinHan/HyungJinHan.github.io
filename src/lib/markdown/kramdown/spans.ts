// 원본은 kramdown 이다. parser.ts 의 설명을 볼 것.
import * as P from "./patterns";
import { Scanner } from "./scanner";
import { linkId, newIal, ParserState, strip, type TextType } from "./state";
import { Node, type Ial, type NodeType } from "./types";

const SPAN_PARSERS: readonly P.SpanParser[] = [
  "emphasis", "codespan", "autolink", "spanHtml", "footnote", "link", "smartQuote",
  "math", "extension", "entity", "typographic", "lineBreak", "escaped", "strike",
];

/** 문장 안(span) */
export abstract class SpanReader extends ParserState {
  protected spansOf(text: string, type: TextType, parsers?: readonly P.SpanParser[], into = new Node("root")) {
    return this.isolate(() => {
      this.src = new Scanner(text);
      this.stack = [];
      this.textType = type;
      this.parseSpans(into, undefined, parsers);
      return into;
    });
  }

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
}
