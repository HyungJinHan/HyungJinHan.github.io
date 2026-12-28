"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { releaseId, type ReleaseGroup } from "@/lib/template/versions";
import { ReleaseNotes } from "./release-notes";

function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

/** 설명 사이트의 릴리스 노트. 주소 끝의 #v1.12.0 으로 버전을 고른다 */
export function ReleasePage(props: { groups: ReleaseGroup[]; hasOlder: boolean }) {
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => "");
  return <ReleaseNotes {...props} version={hash.slice(2)} toHref={(version) => `#${releaseId(version)}`} contact={(link) => <Link href="/contact/" {...link} />} />;
}
