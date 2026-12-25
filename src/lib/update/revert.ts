import type { Applied } from "./remote";

/** 되돌리기는 업데이트한 직후의 안전장치다. 시간이 지나면 새 버전에 맞춰 저장한 것이 쌓인다 */
export const REVERT_DAYS = 7;

/** 이날이 끝날 때까지 되돌릴 수 있다 */
export function revertUntil(date: string) {
  const until = new Date(date);
  until.setDate(until.getDate() + REVERT_DAYS);
  until.setHours(23, 59, 59, 999);
  return until;
}

export const canRevert = ({ date }: Pick<Applied, "date">, now = new Date()) => now <= revertUntil(date);
