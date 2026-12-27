import { t } from "@/lib/i18n";
import { compact, searchSyntax, type Syntax } from "./syntax";

/** 넣을 글자, 이름, 찾을 때 함께 보는 말, 표에 적을 짧은 말(없으면 이름). 괄호처럼 둘로 된 것은 사이에 커서를 둔다 */
type Entry = [string, string, string?, string?];

const count = (letters: string, names: string[]) => [...letters].map((letter, index): Entry => [letter, names[index]]);

const GROUPS: [string, Entry[]][] = [
  ["동그라미 번호", count("①②③④⑤⑥⑦⑧⑨⑩", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"])],
  ["동그라미 글자", count("㉠㉡㉢㉣㉤㉥㉦㉧㉨㉩", ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅊ"])],
  ["화살표", [["→", "오른쪽 화살표", "-> right", "오른쪽"], ["←", "왼쪽 화살표", "<- left", "왼쪽"], ["↑", "위 화살표", "up", "위"], ["↓", "아래 화살표", "down", "아래"], ["↔", "양쪽 화살표", "<->", "양쪽"], ["⇒", "두 줄 화살표", "=>", "=>"], ["⇔", "두 줄 양쪽 화살표", "<=>", "<=>"], ["↳", "꺾인 화살표", "", "꺾인"]]],
  ["수학", [["×", "곱하기", "x *"], ["÷", "나누기"], ["±", "더하기 빼기", "+-", "더하기"], ["≠", "다름", "!="], ["≤", "이하", "<="], ["≥", "이상", ">="], ["≈", "거의 같음", "~=", "거의"], ["∞", "무한대"], ["√", "루트"], ["∑", "시그마"], ["∈", "원소"], ["∪", "합집합"]]],
  ["문장", [["·", "가운뎃점"], ["•", "큰 점", "bullet"], ["…", "말줄임표", "..."], ["—", "긴 줄표", "--"], ["※", "참고"], ["「」", "낫표"], ["『』", "겹낫표"], ["“”", "큰따옴표", "\""]]],
  ["단위", [["°", "도"], ["℃", "섭씨"], ["₩", "원"], ["％", "퍼센트", "%"], ["㎡", "제곱미터", "m2"], ["㎏", "킬로그램", "kg"]]],
  ["표시", [["✓", "체크"], ["○", "동그라미"], ["●", "채운 동그라미", "", "채운"], ["△", "세모"], ["▲", "채운 세모", "", "채운"], ["□", "네모"], ["★", "별"], ["⭐", "별 이모지", "", "별"], ["✅", "체크 이모지", "", "체크"], ["❌", "엑스 이모지", "", "엑스"], ["⭕", "동그라미 이모지", "", "동그라미"], ["⚠", "주의"]]],
];

type SpecialLetter = Syntax & { typed: string };

/** 자판으로 쓰기 번거로운 글자. 문법처럼 본문에 넣는다 */
export const SYMBOLS: SpecialLetter[] = GROUPS.flatMap(([group, entries]) =>
  entries.map(([letters, name, keywords = "", typed = name]) => ({ typed, group, name: letters, short: name, keywords, help: "", before: letters[0], text: "", after: letters.slice(1), example: letters })),
);

/** 본문에서 / 다음에 치면 이 글자가 나오는 말 */
export const typedOf = ({ typed }: SpecialLetter) => t(typed, { context: "typed" }).replace(/\s/g, "").toLowerCase();

const wordsOf = (item: SpecialLetter) => [typedOf(item), item.short!, t(item.short!)].flatMap((name) => [name.replace(/\s/g, ""), ...name.split(" ")]).concat(item.keywords.split(" ")).filter(Boolean);

/** 이름의 앞부분이 맞는 것만 찾는다. 비워 두면 찾지 않는다 */
export function searchSymbols(query: string) {
  const word = compact(query);
  if (!word) return [];
  const isAll = word.length > 1 && ["특수문자", t("특수문자")].some((name) => compact(name).startsWith(word));
  return SYMBOLS.filter((item) => isAll || [item.group, t(item.group)].some((group) => compact(group) === word) || wordsOf(item).some((name) => name.toLowerCase().startsWith(word)));
}

/** 숫자나 기호, 자음 하나는 문법의 이름이 아니라 특수문자를 찾는 것이다 */
const isSymbolic = (query: string) => /^(?:\d+|[ㄱ-ㅎ]|[^\p{L}\d]+)$/u.test(query);

/** 본문의 / 메뉴에서 찾는다 */
export function searchAll(syntax: Syntax[], query: string) {
  const found = searchSyntax(syntax, query);
  const symbols = searchSymbols(query);
  return isSymbolic(query) ? [...symbols, ...found] : [...found, ...symbols];
}
