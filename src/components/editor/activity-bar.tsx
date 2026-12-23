"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import { isCurrent, navigation } from "@/config/navigation";
import { useRootData } from "@/hooks/use-root-data";
import { cn } from "@/lib/utils";
import { Tip, TipArea } from "@/components/ui/tip";
import { ProfileMenu } from "./profile-menu";
import { ThemeButton } from "./theme-button";

const BUTTON =
  "flex h-11 w-12 items-center justify-center border-l-2 border-transparent text-text-dim transition-colors hover:text-text-strong";

export function ActivityBar() {
  const pathname = useCurrentPath();
  const [explorer, setExplorer] = useRootData("explorer", "open");
  const [theme] = useRootData("theme", "dark");
  const open = explorer === "open";
  return (
    <TipArea>
      <div className="fixed top-title bottom-status left-0 z-20 hidden w-12 flex-col justify-between border-r bg-shell lg:flex">
        <div>
          <Tip label="글 탐색기">
            <button
              type="button"
              aria-label="글 탐색기 열기/닫기"
              aria-expanded={open}
              onClick={() => setExplorer(open ? "closed" : "open")}
              className={cn(BUTTON, open && "text-text-strong")}
            >
              <Icon name="files" size={22} />
            </button>
          </Tip>
          <nav aria-label="메뉴">
            {navigation.map(({ icon, label, href }) => {
              const current = isCurrent(href, pathname);
              return (
                <Tip key={href} label={label}>
                  <Link
                    href={href}
                    aria-label={label}
                    aria-current={current ? "page" : undefined}
                    className={cn(BUTTON, current && "border-accent text-text-strong")}
                  >
                    <Icon name={icon} size={22} />
                  </Link>
                </Tip>
              );
            })}
          </nav>
        </div>
        <div className="pb-1.5">
          <ProfileMenu side="right" className={BUTTON} imageClass="size-[18px]" />
          <Tip label={theme === "dark" ? "밝은 테마로 바꾸기" : "어두운 테마로 바꾸기"}>
            <ThemeButton className={BUTTON} size={22} />
          </Tip>
        </div>
      </div>
    </TipArea>
  );
}
