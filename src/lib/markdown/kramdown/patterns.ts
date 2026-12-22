// kramdown 의 정규식을 옮긴 것. JS 의 \s 는 전각 공백까지 잡으므로 Ruby 와 같은 WS 를 따로 쓴다.
export const WS = "[ \\t\\r\\n\\f\\v]";
const NWS = "[^ \\t\\r\\n\\f\\v]";
const WORD = "[\\p{L}\\p{M}\\p{N}\\p{Pc}]";
export const ALNUM = "[\\p{L}\\p{N}\\p{M}]";
const NAME = "(?:[\\p{L}_][-\\p{L}\\p{N}\\p{M}._]*:)?[\\p{L}_][-\\p{L}\\p{N}\\p{M}._]*(?![-\\p{L}\\p{N}\\p{M}._])";
const OPT_SPACE = " {0,3}";

const re = (source: string, flags = "") => new RegExp(source, "mu" + flags);

export const words = (list: string) => new Set(list.trim().split(/\s+/));

export const SPAN_ELEMENTS = words(`a abbr acronym b big bdo br button cite code del dfn em i img input
  ins kbd label mark option q rb rbc rp rt rtc ruby samp select small span strong sub sup time tt u var`);
export const BLOCK_ELEMENTS = words(`address article aside applet body blockquote caption col colgroup
  dd div dl dt fieldset figcaption footer form h1 h2 h3 h4 h5 h6 header hgroup hr html head iframe legend
  menu li main map nav ol optgroup p pre section summary table tbody td th thead tfoot tr ul`);
export const VOID_ELEMENTS = words(
  "area base br col command embed hr img input keygen link meta param source track wbr",
);
const MODEL_BLOCK = words(`address applet article aside blockquote body dd details div dl fieldset figure
  figcaption footer form header hgroup iframe li main map menu nav noscript object section summary td`);
const MODEL_SPAN = words(`a abbr acronym b bdo big button cite caption del dfn dt em h1 h2 h3 h4 h5 h6 i
  ins label legend optgroup p q rb rbc rp rt rtc ruby select small span strong sub sup th tt`);
const MODEL_RAW = words("script style math option textarea pre code kbd samp var");

export const contentModel = (name: string) =>
  MODEL_BLOCK.has(name) ? "block" : MODEL_SPAN.has(name) ? "span" : "raw";
export const isHtmlElement = (name: string) =>
  [SPAN_ELEMENTS, BLOCK_ELEMENTS, VOID_ELEMENTS, MODEL_BLOCK, MODEL_SPAN, MODEL_RAW].some((set) => set.has(name));

// ---- 속성 표시 {: … }
const ANY = "(?:\\\\\\}|[^}])";
const ID_NAME = "\\w[\\w-]*";
export const ATTR_ITEM = re(
  `(?:^|${WS})(?:(${ID_NAME})=("|')((?:\\\\\\}|\\\\\\2|(?!\\2)[^}])*?)\\2` +
    `|(${ID_NAME})|((?:#[A-Za-z][\\w:\\-]*|\\.[^ \\t\\r\\n\\f\\v.#]+)+)|(${NWS}+))(?=${WS}|$)`,
  "g",
);
const IAL_BLOCK = `\\{:(?!:|\\/)(${ANY}+)\\}${WS}*?\\n`;
export const IAL_BLOCK_START = re(OPT_SPACE + IAL_BLOCK);
export const IAL_SPAN = re(`\\{:(${ANY}+)\\}`);
export const ALD_START = re(`${OPT_SPACE}\\{:(${ID_NAME}):(${ANY}+)\\}${WS}*?\\n`);
export const EXTENSION_START = re(`${OPT_SPACE}\\{:`);
export const LIST_ITEM_IAL = re(`^${WS}*\\{:(?!(?:${ID_NAME})?:|\\/)(${ANY}+)\\}${WS}*`);
export const LIST_ITEM_IAL_CHECK = re(`^(?:${WS}*\\{:(?!(?:${ID_NAME})?:|\\/)${ANY}+\\}${WS}*)?${WS}*\\n`);
export const COMMENT_BLOCK = re(
  `${OPT_SPACE}\\{::(comment|nomarkdown)(?:${WS}${ANY}*?)?\\}${WS}*?\\n([\\s\\S]*?)^${OPT_SPACE}\\{:/(?:\\1)?\\}${WS}*?\\n`,
);
export const COMMENT_SPAN = re(`\\{::(comment|nomarkdown)(?:${WS}${ANY}*?)?\\}([\\s\\S]*?)\\{:/(?:\\1)?\\}`);

// ---- 문단이 끝나는 곳
export const BLANK_LINE = re("(?:[ \\t\\r\\f\\v]*\\n)+");
export const EOB_MARKER = re(`\\^${WS}*?\\n`);
const LAZY_SPAN = [...SPAN_ELEMENTS, "script"].join("|");
const LAZY_HTML = `(?:<\\/(?!(?:${LAZY_SPAN})\\b)${NAME}${WS}*>|<(?!(?:${LAZY_SPAN})\\b)${NAME})`;
const LAZY_END = `[ \\t\\r\\f\\v]*\\n|${OPT_SPACE}${IAL_BLOCK}|\\^${WS}*?\\n|${OPT_SPACE}${LAZY_HTML}|(?![\\s\\S])`;
export const LAZY_END_RE = re(LAZY_END);
const TAIL = "([\\t| ].*?\\n)";
const LIST_UL = `(${OPT_SPACE}[+*-])${TAIL}`;
const LIST_OL = `(${OPT_SPACE}\\d+\\.)${TAIL}`;
export const LIST_START_UL = re(LIST_UL);
export const LIST_START = re(`^(?:${LIST_UL}|${LIST_OL})`);
export const DEFINITION_START = re(`(${OPT_SPACE}:)${TAIL}`);
export const BLOCKQUOTE_START = re(`${OPT_SPACE}> ?`);
export const FENCE_START = re("[ ]{0,3}[~`]{3,}");
export const FENCE = re(
  `[ ]{0,3}(([~\`])\\2{2,})${WS}*?((${NWS}+?)(?:\\?${NWS}*)?)?${WS}*?\\n([\\s\\S]*?)^[ ]{0,3}\\1\\2*${WS}*?\\n`,
);
export const ATX_HEADER = re("(#{1,6})[\\t ]+(.*)\\n");
export const PARAGRAPH_END = re(
  `${LAZY_END}|${LIST_UL}|${LIST_OL}|#{1,6}[\\t ]+.*\\n|${OPT_SPACE}:[\\t| ].*?\\n|${OPT_SPACE}> ?|[ ]{0,3}[~\`]{3,}`,
);
export const SETEXT_HEADER = re(`${OPT_SPACE}([^ \\t\\n].*)\\n([-=])[-=]*[ \\t\\r\\f\\v]*\\n`);
export const HR = re(`${OPT_SPACE}(\\*|-|_)[ \\t]*\\1[ \\t]*\\1(?:\\1|[ \\t])*\\n`);
export const BLOCK_BOUNDARY = re(`[ \\t\\r\\f\\v]*\\n|\\^${WS}*?\\n|${OPT_SPACE}${IAL_BLOCK}|(?![\\s\\S])`);

const INDENT = "(?:\\t| {4})";
export const INDENT_START = re(INDENT);
const CODEBLOCK = `(?:(?:[ \\t\\r\\f\\v]*\\n)*(?:^${INDENT}[ \\t]*${NWS}.*\\n)+(?:(?!^${OPT_SPACE}${IAL_BLOCK}|^\\^${WS}*?\\n|^${OPT_SPACE}${LAZY_HTML})^[ \\t]*${NWS}.*\\n)*)*`;
export const CODEBLOCK_MATCH = re(CODEBLOCK);

export function listLinePatterns(indentation: number) {
  const quarter = Math.floor(indentation / 4);
  return {
    follow: re(`(?:${INDENT}{${quarter}} {${indentation % 4}}|${INDENT}{${quarter + 1}}).*${NWS}.*\\n`),
    lazy: re(`(?! {0,${Math.min(indentation, 3)}}(?:${IAL_BLOCK}|${LAZY_HTML})).*${NWS}.*\\n`),
    indent: re(`^ {${indentation}}`),
  };
}
export function listStart(type: "ul" | "ol" | "dl", indentation = 4) {
  const marker = { ul: "[+*-]", ol: "\\d+\\.", dl: ":" }[type];
  return re(`( {0,${Math.min(Math.max(indentation, 1), 4) - 1}}${marker})${TAIL}`);
}

// ---- 표
const PIPE_CHECK = "(?:\\||.*?[^\\\\\\n]\\|)";
export const TABLE_PIPE = re(`^${PIPE_CHECK}`);
export const TABLE_LINE = re(`${PIPE_CHECK}.*?\\n`);
export const TABLE_START = re(`${OPT_SPACE}(?=${NWS})${PIPE_CHECK}.*?\\n`);
export const TABLE_SEP = re("([+|: \\t\\-]*?-[+|: \\t\\-]*?)[ \\t]*\\n");
export const TABLE_FOOT_SEP = re("[+|: \\t=]*?=[+|: \\t=]*?[ \\t]*\\n");
export const TABLE_ROW = re("(.*?)[ \\t]*\\n");

// ---- 링크 · 각주 · 수식
export const FOOTNOTE_DEF = re(`${OPT_SPACE}\\[\\^(${ID_NAME})\\]:${WS}*?(.*?\\n${CODEBLOCK})`);
export const FOOTNOTE_MARKER = re(`\\[\\^(${ID_NAME})\\]`);
export const LINK_DEF = re(
  `${OPT_SPACE}\\[([^\\n\\]]+)\\]:[ \\t]*(?:<(.*?)>|([^\\n]*?${NWS}[^\\n]*?))(?:(?:[ \\t]*?\\n|[ \\t]+?)[ \\t]*?(["'])(.+?)\\4)?[ \\t]*?\\n`,
);
export const LINK_START = re("!?\\[(?=[^^])");
export const LINK_BRACKET = re("(\\])|!?\\[");
export const LINK_ID = re(`${WS}*?\\[([^\\]]+)?\\]`);
export const LINK_PAREN = re(`(\\()|(\\))|${WS}(?=['"])`);
export const LINK_TITLE = re(`${WS}*?(["'])([\\s\\S]+?)\\1${WS}*?\\)`);
export const BLOCK_MATH = re(`${OPT_SPACE}(\\\\)?\\$\\$([\\s\\S]*?)\\$\\$(${WS}*?\\n)?`);
export const INLINE_MATH = re("\\$\\$([\\s\\S]*?)\\$\\$");

// ---- HTML
const ATTR = `${NAME}(?:${WS}*=${WS}*(?:${WORD}+|"[^"]*"|'[^']*'))?`;
export const HTML_BLOCK_START = re(`${OPT_SPACE}<(?:${NAME}|!--|\\/)`);
export const HTML_TAG = re(`${OPT_SPACE}<(${NAME})${WS}*((?:${WS}+${ATTR})*)${WS}*(\\/)?>`);
export const HTML_TAG_HERE = re(`<(${NAME})${WS}*((?:${WS}+${ATTR})*)${WS}*(\\/)?>`);
export const HTML_CLOSE = re(`${OPT_SPACE}<\\/(${NAME})${WS}*>`);
export const HTML_CLOSE_HERE = re(`<\\/(${NAME})${WS}*>`);
export const HTML_ATTR = re(`${WS}*(${NAME})(?:${WS}*=${WS}*(?:(${WORD}+)|"([^"]*)"|'([^']*)'))?`, "g");
export const HTML_COMMENT = re("<!--([\\s\\S]*?)-->");
export const HTML_SPAN_START = re(`<(?:${NAME}|!--|\\/)`);
export const HTML_RAW_START = re(`<(?:${NAME}|\\/|!--)`);
export const TRAILING_SPACE = re("[ \\t]*\\n");
export const closeTag = (name: string) => re(`<\\/${name}${WS}*>`, "i");

// ---- 문장 안
export const EMPHASIS = re("\\*\\*?|__?");
export const CODE_DELIM = re("`+");
export const AUTOLINK = re(`<((mailto|https?|ftps?):.+?|[\\p{L}\\p{N}\\-_.]+?@[\\p{L}\\p{N}\\-_.]+?)>`);
export const SMART_QUOTE = re("[^\\\\]?[\"']");
export const TYPOGRAPHIC = re("---|--|\\.\\.\\.|\\\\<<|\\\\>>|<< | >>|<<|>>");
export const LINE_BREAK = re("(?:  |\\\\\\\\)(?=\\n)");
export const ESCAPED = re("\\\\([\\\\.*_+`<>()\\[\\]{}#!:|\"'$=\\-~])");
export const ENTITY = re("&([\\w:][\\w.:\\-]*);|&#(\\d+);|&#x([0-9a-fA-F]+);");
export const STRIKE = re(`~~(?!${WS}|~)[\\s\\S]*?[^ \\t\\r\\n\\f\\v~]~~`);

/** 문장 안에서 무언가 시작할 수 있는 자리 */
export const SPAN_STARTS = {
  emphasis: "\\*|_",
  codespan: "`",
  autolink: "<",
  spanHtml: "<",
  footnote: "\\[",
  link: "!?\\[",
  smartQuote: "[^\\\\]?[\"']",
  math: "\\$",
  extension: "\\{:",
  entity: "&",
  typographic: "--|\\.\\.\\.|(?:\\\\| )?(?:<<|>>)",
  lineBreak: "(?:  |\\\\\\\\)(?=\\n)",
  escaped: "\\\\",
  strike: "~~",
} as const;
export type SpanParser = keyof typeof SPAN_STARTS;

const spanCache = new Map<string, RegExp>();
export function spanStart(parsers: readonly SpanParser[], stop?: RegExp) {
  const source = [...(stop ? [stop.source] : []), ...parsers.map((name) => SPAN_STARTS[name])].join("|");
  const flags = stop?.ignoreCase ? "i" : "";
  let found = spanCache.get(flags + source);
  if (!found) spanCache.set(flags + source, (found = re(source, flags)));
  return found;
}

// ---- 둥근 따옴표
const PUNCT = "[!\"#$%'()*+,\\-.\\/:;<=>?@\\[\\\\\\]\\^_`{|}~]";
const EDGE = `(?:(?<=${WORD})(?!${WORD})|(?<!${WORD})(?=${WORD}))`;
const NOT_EDGE = `(?:(?<=${WORD})(?=${WORD})|(?<!${WORD})(?!${WORD}))`;
type Quote = "lsquo" | "rsquo" | "ldquo" | "rdquo";
/** 앞 글자 묶음이 있으면 m[1], 따옴표는 그다음 묶음 */
export const QUOTE_RULES: { re: RegExp; lead: boolean; quotes: Quote[] | "open" | "close" }[] = [
  { re: re(`("|')(?=[_*]{1,2}${NWS})`), lead: false, quotes: "open" },
  { re: re(`("|')(?=${PUNCT}(?!\\.\\.)${NOT_EDGE})`), lead: false, quotes: "close" },
  { re: re(`(${WS}?)"'(?=\\w)`), lead: true, quotes: ["ldquo", "lsquo"] },
  { re: re(`(${WS}?)'"(?=\\w)`), lead: true, quotes: ["lsquo", "ldquo"] },
  { re: re(`(${WS}?)'(?=\\d\\ds)`), lead: true, quotes: ["rsquo"] },
  { re: re(`(${WS})('|")(?=\\w)`), lead: true, quotes: "open" },
  { re: re(`([^ \\\\\\t\\r\\n\\[{(\\-])('|")`), lead: true, quotes: "close" },
  { re: re(`("|')(?=${WS}|s${EDGE}|$)`), lead: false, quotes: "close" },
  { re: re("([\\s\\S]?)'"), lead: true, quotes: ["lsquo"] },
  { re: re('([\\s\\S]?)"'), lead: true, quotes: ["ldquo"] },
];
