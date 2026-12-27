"use client";

import type { ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import { useIsDesktop } from "@/hooks/use-media";
import { useVisibleArea } from "@/hooks/use-visible-area";
import { cn } from "@/lib/utils";

type EditorDialogProps = { open: boolean; title: string; className?: string; onClose: () => void; onClosed: () => void; children: ReactNode };

/** 본문에 넣을 것을 고르는 창. PC 는 가운데 창, 휴대폰은 키보드에 가리지 않는 화면 전체 */
export const EditorDialog = ({ className, ...props }: EditorDialogProps) => {
  const area = useVisibleArea(!useIsDesktop());
  return <Modal isFull style={area} className={cn("lg:max-h-[min(640px,100%)] lg:max-w-[660px]", className)} {...props} />;
};
