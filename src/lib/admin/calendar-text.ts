import { t } from "@/lib/i18n";
import { CALENDAR } from "@/lib/markdown/liquid";

const TAG = String.raw`\{%\s*include post-calendar\.html\s*%\}`;
const COMMENT = /<!--[^]*?-->/g;
/** 바로 위에 제목이 있으면 함께 다룬다. 제목만 남으면 어색하다 */
const BLOCK = new RegExp(String.raw`(?:^#{2,5} [^\n]*\n\s*)?^[ \t]*${TAG}[ \t]*$`, "m");
const HIDDEN = new RegExp(String.raw`<!--\s*((?:#{2,5} [^\n]*\n\s*)?${TAG})\s*-->`);
const ANY = new RegExp(TAG);

/** 정보 화면에 글 기록(잔디)이 나오는지 */
export const hasCalendar = (body: string) => ANY.test(body.replace(COMMENT, ""));

/** 끄면 본문에서 주석으로 감추고, 켜면 있던 자리에 되살린다. 본문에 없으면 끝에 넣는다 */
export function switchCalendar(body: string, isOn: boolean): string {
  if (isOn === hasCalendar(body)) return body;
  if (isOn) return HIDDEN.test(body) ? body.replace(HIDDEN, "$1") : `${body.trimEnd()}\n\n## ${t("글 기록")} 🌱\n\n${CALENDAR}\n`.trimStart();
  // 이미 감춘 것은 건너뛴다. 길이를 지켜야 자리가 어긋나지 않는다
  const shown = body.replace(COMMENT, (comment) => " ".repeat(comment.length));
  const match = BLOCK.exec(shown) ?? ANY.exec(shown)!;
  const end = match.index + match[0].length;
  return switchCalendar(`${body.slice(0, match.index)}<!--\n${body.slice(match.index, end)}\n-->${body.slice(end)}`, false);
}
