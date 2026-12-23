// 원본은 kramdown 이다. parser.ts 의 설명을 볼 것.
import * as P from "./patterns";
import { Scanner } from "./scanner";
import { Node, type Attrs, type ContentModel, type Ial, type NodeOptions, type NodeType } from "./types";

export type TextType = "raw_text" | "text";

export const newIal = (): Ial => ({ attrs: {}, refs: [] });
export const lstrip = (text: string) => text.replace(/^[ \t\r\n\f\v]+/, "");
export const rstrip = (text: string) => text.replace(/[ \t\r\n\f\v\0]+$/, "");
export const strip = (text: string) => lstrip(rstrip(text));
export const linkId = (id: string) => id.replace(/[ \t\r\n\f\v]+/g, " ").toLowerCase();

export interface FootnoteDef {
  content: Node;
}

/** 읽는 자리와 지금까지 만든 나무. 문장 · 표 · HTML · 목록 · 덩어리를 읽는 것이 차례로 이어받아 함께 쓴다 */
export abstract class ParserState {
  readonly root = new Node("root");
  readonly footnotes = new Map<string, FootnoteDef>();
  protected readonly linkDefs = new Map<string, { url: string; title?: string; eob: Node }>();
  protected readonly alds = new Map<string, Ial>();

  protected src = new Scanner("");
  protected tree = this.root;
  protected blockIal: Ial | null = null;
  protected stack: Node[] = [];
  protected textType: TextType = "raw_text";
  protected stopBlocks = false;

  protected addText(text: string, tree = this.tree, type: NodeType = this.textType) {
    if (tree.last?.type === type) tree.last.value += text;
    else if (text) tree.children.push(new Node(type, text));
  }

  protected block(type: NodeType, value = "", options: NodeOptions = {}) {
    const node = new Node(type, value, options);
    if (this.blockIal) {
      node.options.ial = this.blockIal;
      this.blockIal = null;
    }
    return node;
  }

  protected isolate<T>(run: () => T): T {
    const saved = [this.src, this.tree, this.blockIal, this.stack, this.textType] as const;
    const result = run();
    [this.src, this.tree, this.blockIal, this.stack, this.textType] = saved;
    return result;
  }

  protected parseAttributes(text: string, ial: Ial) {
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

  protected applyIal(attr: Attrs, ial: Ial) {
    for (const ref of ial.refs) {
      const ald = this.alds.get(ref);
      if (ald) this.applyIal(attr, ald);
    }
    for (const [key, value] of Object.entries(ial.attrs)) {
      attr[key] = key === "class" ? lstrip(`${attr.class ?? ""} ${value}`) : value;
    }
  }

  protected get afterBoundary() {
    const { last } = this.tree;
    return !last || last.type === "blank" || (last.type === "eob" && !last.value) || this.blockIal !== null;
  }

  protected takeRest() {
    const text = this.src.rest();
    this.src.terminate();
    return text;
  }

  protected htmlAttributes(text: string) {
    const attrs: Attrs = {};
    for (const [, name, bare, double, single] of text.matchAll(P.HTML_ATTR)) {
      attrs[name.toLowerCase()] = bare ?? double ?? single ?? "";
    }
    return attrs;
  }

  protected takeModel(attrs: Attrs, name: string, fallback: ContentModel): ContentModel {
    const { markdown } = attrs;
    delete attrs.markdown;
    switch (markdown) {
      case "0": return "raw";
      case "1": return P.contentModel(name);
      case "span": case "block": return markdown;
      default: return fallback;
    }
  }
}
