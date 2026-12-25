import { storageName } from "@/config/base-path";
import { compareVersions, isFeature, type VersionInfo } from "./versions";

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

export type Notice = {
  /** updated 는 내 블로그를 새 버전으로 바꾼 뒤, available 은 새 버전이 나왔을 때 */
  kind: "updated" | "available";
  /** 기능 버전은 창으로, 수정 버전은 구석의 알림으로 보인다 */
  shape: "dialog" | "toast";
  from: string;
  to: VersionInfo;
};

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

const shapeOf = (from: string, to: string): Notice["shape"] => (isFeature(from, to) ? "dialog" : "toast");

/** 아직 가져오지 않은 새 버전. 알리지 말라고 한 것은 없는 것으로 본다 */
export const findNewer = (installed: string, { latest, muted }: Memory) =>
  latest && latest.version !== muted && compareVersions(latest.version, installed) > 0 ? latest : null;

/** 지금 알릴 것. 버전마다 한 번만 알리고, 바꾼 소식을 새 버전 소식보다 먼저 알린다 */
export function findNotice(installed: VersionInfo, memory: Memory): Notice | null {
  const { seen, notified } = memory;
  if (seen && compareVersions(installed.version, seen) > 0) {
    return { kind: "updated", shape: shapeOf(seen, installed.version), from: seen, to: installed };
  }
  const newer = findNewer(installed.version, memory);
  if (!newer || newer.version === notified) return null;
  return { kind: "available", shape: shapeOf(installed.version, newer.version), from: installed.version, to: newer };
}
