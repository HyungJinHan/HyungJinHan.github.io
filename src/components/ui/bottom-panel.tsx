"use client";

import { Dialog, Tabs } from "radix-ui";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { keepForPanelButtons } from "@/components/editor/shell-context";
import { Icon } from "@/components/icons";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { useVisibleArea } from "@/hooks/use-visible-area";
import { cn } from "@/lib/utils";
import { TabTrigger } from "./tab-trigger";

const HEAD_HEIGHT = 45;
/** 이만큼 움직이기 전에는 끄는 것이 아니라 탭이나 닫기를 누르는 것으로 본다 */
const DRAG_START = 5;
/** 창을 끝까지 키워도 뒤의 화면이 보이는 높이 */
const PEEK = 49;

type BottomPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** 열 때의 높이. fixed 는 내용이 늘어 이 값이 바뀌면 바로 따라간다 */
  height: number;
  /** 이보다 작게 끌어 내리면 닫는다 */
  closeBelow: number;
  /** fixed 는 끌어 내려 닫기만 하고, locked 는 끌 수 없다 */
  resize?: "free" | "fixed" | "locked";
  tabs: { label: string; content: ReactNode }[];
  /** 아래 메뉴가 없는 글쓰기 화면. 맨 아래에 붙고, 키보드가 올라오면 그 위로 옮긴다 */
  isEditor?: boolean;
  /** 탭 위에 늘 보이는 것 */
  head?: ReactNode;
};

/** 휴대폰에서 아래 메뉴 위로 올라오는 창. PC 의 터미널처럼 윗줄을 끌어 크기를 바꾼다. 바꾼 크기는 닫았다 열어도 남는다 */
export function BottomPanel({ open, onOpenChange, title, height, isEditor = false, ...body }: BottomPanelProps) {
  const area = useVisibleArea(isEditor && open);
  const [size, setSize] = useState(height);
  useBackToClose(open, () => onOpenChange(false));
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* 보이지 않지만, 창이 열린 동안 뒤의 글이 움직이거나 눌리지 않게 한다 */}
        <Dialog.Overlay className="fixed inset-0 z-40" />
        <Dialog.Content
          aria-describedby={undefined}
          onInteractOutside={keepForPanelButtons}
          style={area && { bottom: Math.max(0, innerHeight - area.top - area.height) }}
          className={cn(
            "fixed inset-x-0 z-40 border-t border-field-line bg-shell px-safe text-text shadow-[0_-6px_18px_rgb(0_0_0/0.18)] outline-none data-[state=closed]:animate-slide-out-bottom data-[state=open]:animate-slide-in-bottom",
            isEditor ? "bottom-0" : "bottom-nav",
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <PanelBody {...body} size={body.resize === "fixed" ? height : size} maxHeight={area && area.height - PEEK} onResize={setSize} onClose={() => onOpenChange(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type PanelBodyProps = Pick<BottomPanelProps, "closeBelow" | "resize" | "tabs" | "head"> & {
  size: number;
  maxHeight?: number;
  onResize: (size: number) => void;
  onClose: () => void;
};

function PanelBody({ size, maxHeight, onResize, onClose, closeBelow, resize = "free", tabs, head }: PanelBodyProps) {
  const { t } = useTranslation();
  const box = useRef<HTMLDivElement>(null);
  const start = useRef<{ y: number; height: number } | null>(null);
  /** 끄는 동안의 높이. 끌어 내려 닫을 때는 그 자리에서 내려가게 그대로 둔다 */
  const [dragged, setDragged] = useState<number | null>(null);

  const grab = ({ clientY }: PointerEvent) => {
    if (box.current && resize !== "locked") start.current = { y: clientY, height: box.current.offsetHeight };
  };
  const drag = ({ clientY, pointerId, currentTarget }: PointerEvent) => {
    if (!start.current) return;
    const moved = start.current.y - clientY;
    if (dragged === null && Math.abs(moved) < DRAG_START) return;
    currentTarget.setPointerCapture(pointerId);
    const next = Math.max(HEAD_HEIGHT, start.current.height + moved);
    setDragged(resize === "fixed" ? Math.min(size, next) : next);
  };
  const drop = () => {
    start.current = null;
    if (dragged === null || !box.current) return;
    if (dragged < closeBelow) return onClose();
    if (resize === "free") onResize(box.current.offsetHeight);
    setDragged(null);
  };

  /** 좁은 휴대폰에서 한 줄에 들어가게 간격을 줄인다. 그래도 넘치면 옆으로 민다 */
  const isTight = tabs.length > 3;

  return (
    <Tabs.Root
      ref={box}
      defaultValue="0"
      style={{ height: dragged ?? size, maxHeight }}
      className="flex max-h-[calc(100dvh-var(--spacing-nav)-env(safe-area-inset-top)-49px)] flex-col short:max-h-[calc(100dvh-var(--spacing-nav)-env(safe-area-inset-top)-1px)]"
    >
      <div
        onPointerDown={grab}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
        className="relative shrink-0 touch-none border-b select-none"
      >
        <span aria-hidden="true" className="absolute top-[5px] left-1/2 h-[3px] w-9 -translate-x-1/2 rounded-full bg-guide" />
        {head}
        <div className="flex h-11 items-center justify-between px-4">
          <Tabs.List aria-label={title(tabs)} className={cn("flex min-w-0 touch-pan-x gap-[22px] overflow-x-auto pr-2.5 [scrollbar-width:none]", isTight && "max-[400px]:gap-2.5")}>
            {tabs.map(({ label }, index) => (
              <TabTrigger key={index} value={`${index}`} className={cn("h-11 shrink-0 text-sm whitespace-nowrap", isTight && "max-[400px]:text-[13px]")}>
                {label}
              </TabTrigger>
            ))}
          </Tabs.List>
          <Dialog.Close aria-label={t("닫기")} className="-mr-3.5 flex size-11 shrink-0 items-center justify-center text-text-dim">
            <Icon name="close" size={18} />
          </Dialog.Close>
        </div>
      </div>
      {/* 언어를 바꾸면 이름이 달라지므로 차례로 구분한다 */}
      {tabs.map(({ content }, index) => (
        <Tabs.Content key={index} value={`${index}`} className="flex min-h-0 flex-1 flex-col outline-none">
          {content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

const title = (tabs: { label: string }[]) => tabs.map(({ label }) => label).join(" · ");
