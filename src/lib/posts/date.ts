import { t } from "@/lib/i18n";

/** 글 날짜는 모두 한국 시간이다. 빌드하는 컴퓨터의 시간대에 기대지 않는다. */
const KST = 9 * 60 * 60 * 1000;

/** "2025-12-08 07:44:00" 이나 "2025-12-08" 을 한국 시간으로 읽는다 */
export function parseKst(text: string) {
  const match = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}(?::\d{2})?))?$/.exec(text.trim());
  const date = match ? new Date(`${match[1]}T${match[2] ?? "00:00"}+09:00`) : new Date(text);
  if (Number.isNaN(date.getTime())) throw new Error(t("날짜를 읽을 수 없습니다: {{text}}", { text }));
  return date;
}

export const toKstIso = (date: Date) =>
  new Date(date.getTime() + KST).toISOString().replace(/\.\d+Z$/, "+09:00");

/** 화면에 쓰는 2025.12.08 */
export const formatDate = (date: Date) => toKstIso(date).slice(0, 10).replaceAll("-", ".");
