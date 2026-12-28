import { storageName } from "@/config/base-path";
import { compareVersions, type VersionInfo } from "./versions";

/** 이 브라우저가 기억하는 것 */
export type Memory = {
  /** 마지막으로 글 관리를 열었을 때 쓰던 버전 */
  seen?: string;
  /** 한 번 알린 새 버전 */
  notified?: string;
  /** 알리지 말라고 한 새 버전 */
  muted?: string;
  latest?: VersionInfo;
};

/** 새 버전이 나왔다는 알림 */
export type Notice = { from: string; to: VersionInfo };

const KEY = storageName("template-news");

export function readMemory(): Memory {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {};
  } catch {
    return {};
  }
}

export function remember(changes: Memory) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readMemory(), ...changes }));
  } catch {
    // 저장할 수 없는 브라우저에서는 다음에 다시 알린다
  }
}

/** 아직 가져오지 않은 새 버전. 알리지 말라고 한 것은 없는 것으로 본다 */
export const findNewer = (installed: string, { latest, muted }: Memory) =>
  latest && latest.version !== muted && compareVersions(latest.version, installed) > 0 ? latest : null;

/** 지난번에 글 관리를 연 뒤로 내 블로그를 새 버전으로 바꿨는지 */
export const wasUpdated = (installed: string, { seen }: Memory) => Boolean(seen && compareVersions(installed, seen) > 0);

/** 지금 알릴 새 버전. 버전마다 한 번만 알린다 */
export function findNotice(installed: string, memory: Memory): Notice | null {
  const newer = findNewer(installed, memory);
  return newer && newer.version !== memory.notified ? { from: installed, to: newer } : null;
}
