// 원본은 kramdown 이다. parser.ts 의 설명을 볼 것.
import * as P from "./patterns";
import { TableReader } from "./table";
import { Node } from "./types";

/** 글 안에 쓴 HTML */
export abstract class HtmlReader extends TableReader {
  protected abstract parseBlocks(node: Node, text?: string, line?: number): boolean;

  private get inRawHtml() {
    return this.tree.type === "html_element" && this.tree.options.contentModel === "raw";
  }

  protected blockHtml() {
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
}
