"use client";

import { useOffline } from "next/offline";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";

/** Next.js 는 몇 초마다 연결을 확인하고, online 이벤트를 받으면 바로 확인한다 */
const checkNow = () => window.dispatchEvent(new Event("online"));

export function OfflineToast() {
  if (!useOffline()) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-[calc(var(--spacing-nav)+12px)] z-30 flex animate-toast gap-3 rounded-lg border border-field-line bg-widget px-4 py-3.5 shadow-[0_6px_20px_rgb(0_0_0/.3)] sm:left-auto sm:w-[420px] lg:right-3.5 lg:bottom-[calc(var(--spacing-status)+14px)]"
    >
      <Icon name="offline" size={20} className="mt-0.5 shrink-0 text-hash" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium text-text-strong lg:text-sm">인터넷 연결이 끊겼습니다</p>
        <p className="mt-[3px] text-sm leading-[1.55] text-text-dim lg:text-[13px]">
          지금 보던 글은 그대로 읽을 수 있습니다. 다시 연결되면 알아서 사라집니다.
        </p>
        <div className="mt-3 flex justify-end">
          <Button variant="outline" onClick={checkNow}>
            다시 연결
          </Button>
        </div>
      </div>
    </div>
  );
}
