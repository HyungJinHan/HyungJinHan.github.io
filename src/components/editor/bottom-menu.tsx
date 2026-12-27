"use client";

import type { ComponentProps, ElementType } from "react";
import { useTranslation } from "react-i18next";
import { Icon, type IconName } from "@/components/icons";
import { cn } from "@/lib/utils";
import { BOTTOM_ITEM, CURRENT } from "./nav-style";

/** 휴대폰의 아래 메뉴 */
export function BottomMenu({ className, ...props }: ComponentProps<"nav">) {
  const { t } = useTranslation();
  return <nav aria-label={t("아래 메뉴")} className={cn("fixed inset-x-0 bottom-0 z-20 flex h-nav items-start border-t bg-shell px-safe lg:hidden", className)} {...props} />;
}

type ItemProps = { icon: IconName; isCurrent?: boolean };

export const BottomLink = ({ as: Anchor = "a", icon, isCurrent, children, ...props }: ItemProps & { as?: ElementType } & ComponentProps<"a">) => (
  <Anchor className={cn(BOTTOM_ITEM, isCurrent && CURRENT)} {...props}>
    <Icon name={icon} size={21} />
    {children}
  </Anchor>
);

export const BottomButton = ({ icon, isCurrent, children, ...props }: ItemProps & ComponentProps<"button">) => (
  <button type="button" className={cn(BOTTOM_ITEM, isCurrent && CURRENT)} {...props}>
    <Icon name={icon} size={21} />
    {children}
  </button>
);
