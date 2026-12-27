import { Parser } from "./parser";
import { VOID_ELEMENTS } from "./patterns";
import type { Attrs, Node } from "./types";

export interface CodeBlock {
  code: string;
  lang?: string;
  attrs: Attrs;
}

/** 블로그 화면에 맞게 바꿔 낄 수 있는 부분. HTML 을 돌려준다 */
export interface RenderHooks {
  code?: (block: CodeBlock) => string;
  image?: (attrs: Attrs) => string;
  math?: (tex: string, display: boolean) => string;
  /** 이미 HTML 로 안전하게 바꾼 글자를 받는다 */
  text?: (html: string) => string;
  /** {: .choices} 를 붙인 번호 목록의 보기 하나. group 은 몇 번째 목록인지 */
  choice?: (html: string, group: number) => string;
  /** 덩어리마다 원문의 몇 번째 줄인지 data-line 에 적는다 */
  lines?: boolean;
}

const ESCAPES: Record<string, string> = { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" };
const REFERENCE = "&(?:[A-Za-z_:][\\w.:-]*|#\\d+|#x[0-9a-fA-F]+);";
const TEXT_RE = new RegExp(`${REFERENCE}|[<>&]`, "g");
const ATTRIBUTE_RE = new RegExp(`${REFERENCE}|[<>&"]`, "g");
const swap = (match: string) => ESCAPES[match] ?? match;

export const escapeHtml = (text: string) => text.replace(/[<>&]/g, swap);
const escapeText = (text: string) => text.replace(TEXT_RE, swap);
export const attributes = (attrs: Attrs) =>
  Object.entries(attrs)
    .filter(([key, value]) => value !== undefined && !(key === "id" && !value.trim()))
    .map(([key, value]) => ` ${key}="${value!.replace(ATTRIBUTE_RE, swap)}"`)
    .join("");

const QUOTES: Record<string, string> = { lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”" };
const SYMBOLS: Record<string, string> = {
  "---": "—", "--": "–", "...": "…", "\\<<": "&lt;&lt;", "\\>>": "&gt;&gt;",
  "<< ": "«\u00a0", " >>": "\u00a0»", "<<": "«", ">>": "»",
};
const BACKLINK = "↩\ufe0e";

export function renderKramdown(source: string, hooks: RenderHooks = {}) {
  return new Renderer(new Parser(source), hooks).render();
}

const isChoices = ({ type, attr }: Node) => type === "ol" && /(?:^|\s)choices(?:\s|$)/.test(attr.class ?? "");

class Renderer {
  private readonly notes = new Map<string, { number: number; repeat: number }>();
  private readonly path: Node[] = [];
  private readonly fallbackIds = new Map<string, number>();
  private choices = 0;

  constructor(
    private readonly parser: Parser,
    private readonly hooks: RenderHooks,
  ) {}

  render() {
    const html = this.inner(this.parser.root);
    return html + this.footnotes();
  }

  private inner(node: Node): string {
    this.path.push(node);
    const html = node.children.map((child) => this.node(child)).join("");
    this.path.pop();
    return html;
  }

  private wrap(tag: string, node: Node, attrs = node.attr) {
    return `<${tag}${attributes(attrs)}>${this.inner(node)}</${tag}>`;
  }

  private node(node: Node): string {
    if (this.hooks.lines && node.options.line) node.attr["data-line"] = String(node.options.line);
    switch (node.type) {
      case "blank":
        return "\n";
      case "text": {
        const html = escapeText(node.value);
        return this.hooks.text?.(html) ?? html;
      }
      case "raw":
      case "xml_comment":
        return node.value;
      case "p":
        return node.options.transparent ? this.inner(node) : `${this.wrap("p", node)}\n`;
      case "header":
        return `${this.wrap(`h${node.options.level}`, node, { ...node.attr, id: node.attr.id ?? this.fallbackId(node) })}\n`;
      case "hr":
        return `<hr${attributes(node.attr)} />\n`;
      case "codeblock":
        return `${this.code(node)}\n`;
      case "ol":
        if (isChoices(node)) this.choices++;
        return `${this.wrap("ol", node)}\n`;
      case "li":
        if (!this.hooks.choice || !isChoices(this.path[this.path.length - 1])) return `${this.wrap("li", node)}\n`;
        return `<li${attributes(node.attr)}>${this.hooks.choice(this.inner(node), this.choices)}</li>\n`;
      case "blockquote": case "ul": case "dl": case "dt": case "dd":
      case "table": case "thead": case "tbody": case "tfoot": case "tr":
        return `${this.wrap(node.type, node)}\n`;
      case "td":
        return this.cell(node);
      case "em": case "strong": case "a":
        return this.wrap(node.type, node);
      case "img":
        return this.hooks.image?.(node.attr) ?? `<img${attributes(node.attr)} />`;
      case "codespan":
        return `<code${attributes(node.attr)}>${escapeHtml(node.value)}</code>`;
      case "br":
        return "<br />";
      case "math":
        return this.math(node);
      case "footnote":
        return this.marker(node.value);
      case "smart_quote":
        return QUOTES[node.value];
      case "typographic_sym":
        return SYMBOLS[node.value];
      case "entity":
        return node.value;
      case "html_element":
        return this.element(node);
      default:
        return this.inner(node);
    }
  }

  private element(node: Node) {
    const { value: tag, options, attr } = node;
    if (tag === "img" && this.hooks.image) return this.hooks.image(attr);
    const body = this.inner(node);
    const open = `<${tag}${attributes(attr)}`;
    const html = !body && VOID_ELEMENTS.has(tag) ? `${open} />` : `${open}>${body}</${tag}>`;
    const parent = this.path[this.path.length - 1];
    const inRaw = parent?.type === "html_element" && parent.options.contentModel === "raw";
    return options.category === "block" && !inRaw ? `${html}\n` : html;
  }

  /** HTML 상자 안의 제목은 영문만 남겨 주소를 만든다(kramdown 기본 규칙) */
  private fallbackId(node: Node) {
    const id =
      node.options
        .rawText!.replace(/^[^a-zA-Z]+/, "")
        .replace(/[^a-zA-Z0-9 -]/g, "")
        .replace(/ /g, "-")
        .toLowerCase() || "section";
    const count = this.fallbackIds.get(id);
    this.fallbackIds.set(id, (count ?? -1) + 1);
    return count === undefined ? id : `${id}-${count + 1}`;
  }

  private code(node: Node) {
    const { class: names, ...attrs } = node.attr;
    const lang = node.options.lang ?? /\blanguage-(\S+)/.exec(names ?? "")?.[1];
    const rest = names?.replace(/\blanguage-\S+\s*/, "").trim();
    if (rest) attrs.class = rest;
    // 브라우저는 <pre> 바로 뒤 줄바꿈 하나를 버린다
    const block: CodeBlock = { code: node.value.replace(/^\n/, ""), lang, attrs };
    return (
      this.hooks.code?.(block) ??
      `<pre${attributes({ ...attrs, "data-lang": lang })}><code>${escapeHtml(node.value)}</code></pre>`
    );
  }

  private math(node: Node) {
    const display = node.options.category === "block";
    const html = this.hooks.math?.(node.value, display);
    if (html !== undefined) return html;
    const tex = escapeHtml(node.value);
    return display ? `\\[${tex}\\]\n` : `\\(${tex}\\)`;
  }

  private cell(node: Node) {
    const row = this.path[this.path.length - 1];
    const tag = this.path[this.path.length - 2].type === "thead" ? "th" : "td";
    const align = this.path[this.path.length - 3].options.alignment![row.children.indexOf(node)];
    const attrs = { ...node.attr };
    if (align !== "default") attrs.style = `${attrs.style ? `${attrs.style}; ` : ""}text-align: ${align}`;
    return `<${tag}${attributes(attrs)}>${this.inner(node) || "\u00a0"}</${tag}>\n`;
  }

  // ---- 각주

  private marker(name: string) {
    let note = this.notes.get(name);
    if (note) note.repeat++;
    else this.notes.set(name, (note = { number: this.notes.size + 1, repeat: 0 }));
    const suffix = note.repeat ? `:${note.repeat}` : "";
    return `<sup id="fnref:${name}${suffix}"><a href="#fn:${name}" class="footnote" rel="footnote" role="doc-noteref">${note.number}</a></sup>`;
  }

  private footnotes() {
    let items = "";
    // 각주 안에서 다른 각주를 부르면 도는 동안 늘어난다
    for (const [name, note] of this.notes) {
      const { content } = this.parser.footnotes.get(name)!;
      const back = (suffix: string, extra = "") =>
        `<a href="#fnref:${name}${suffix}" class="reversefootnote" role="doc-backlink">${BACKLINK}${extra}</a>`;
      const links = [back("")];
      for (let index = 1; index <= note.repeat; index++) links.push(back(`:${index}`, `<sup>${index + 1}</sup>`));
      const isPara = content.last?.type === "p" && !content.last.options.transparent;
      const body = this.inner(content);
      const html = isPara
        ? body.replace(/<\/p>\n$/, `\u00a0${links.join("\u00a0")}</p>`)
        : `${body}<p>${links.join("\u00a0")}</p>`;
      items += `<li id="fn:${name}">${html}</li>\n`;
    }
    return items ? `<div class="footnotes" role="doc-endnotes"><ol>${items}</ol></div>\n` : "";
  }
}
