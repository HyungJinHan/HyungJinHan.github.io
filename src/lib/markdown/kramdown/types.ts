export type Attrs = Record<string, string | undefined>;

/** `{: .prompt-info }` 같은 속성 표시를 읽은 결과 */
export interface Ial {
  attrs: Attrs;
  refs: string[];
}

export type ContentModel = "raw" | "span" | "block";
export type Category = "block" | "span";

export type NodeType =
  | "root" | "blank" | "eob" | "p" | "header" | "hr" | "blockquote" | "codeblock"
  | "ul" | "ol" | "li" | "dl" | "dt" | "dd"
  | "table" | "thead" | "tbody" | "tfoot" | "tr" | "td"
  | "html_element" | "xml_comment" | "comment" | "raw" | "math" | "footnote_def"
  | "raw_text" | "text" | "em" | "strong" | "a" | "img" | "codespan" | "br"
  | "footnote" | "smart_quote" | "typographic_sym" | "entity" | "temp";

export interface NodeOptions {
  /** 원문에서 시작하는 줄. 1부터 센다 */
  line?: number;
  ial?: Ial;
  level?: number;
  lang?: string;
  rawText?: string;
  transparent?: boolean;
  firstAsPara?: boolean;
  alignment?: ("default" | "left" | "right" | "center")[];
  category?: Category;
  contentModel?: ContentModel;
  isClosed?: boolean;
  name?: string;
  original?: string;
}

export class Node {
  children: Node[] = [];
  attr: Attrs = {};

  constructor(
    public type: NodeType,
    public value = "",
    public options: NodeOptions = {},
  ) {}

  get last(): Node | undefined {
    return this.children[this.children.length - 1];
  }
}
