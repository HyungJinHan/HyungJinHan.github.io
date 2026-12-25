"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { CENTER, drawnSize, MAX_ZOOM, minZoom, settleFit, type Fit, type PhotoSize } from "@/lib/admin/photos/fit";
import { cn } from "@/lib/utils";
import { EditorDialog } from "../editor/editor-dialog";

export type PhotoToFit = PhotoSize & { url: string };

type FitFormProps = { photo: PhotoToFit; onSubmit: (fit: Fit) => void; onClose: () => void };
type PhotoFitDialogProps = Omit<FitFormProps, "photo"> & { photo: PhotoToFit | null };

/** 고른 사진을 끌고 키워서 원 안에 맞추는 창 */
export const PhotoFitDialog = ({ photo, ...props }: PhotoFitDialogProps) => {
  const { t } = useTranslation();
  return (
    <EditorDialog open={photo !== null} title={t("프로필 사진 맞추기")} className="lg:w-[580px]" onClose={props.onClose} onClosed={() => {}}>
      {photo && <FitForm key={photo.url} photo={photo} {...props} />}
    </EditorDialog>
  );
};

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
/** 가운데에 붙는 거리보다 커야 화살표로 빠져나올 수 있다 */
const STEP = 0.025;

function FitForm({ photo, onSubmit, onClose }: FitFormProps) {
  const { t } = useTranslation();
  const [fit, setFit] = useState(CENTER);
  /** 누르고 있는 손가락의 자리 */
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  /** 방금 바꾼 값. 두 손가락의 움직임은 화면을 다시 그리기 전에 이어서 온다 */
  const latest = useRef(CENTER);
  /** 붙기 전의 자리. 이것이 없으면 천천히 끌 때 가운데에서 빠져나오지 못한다 */
  const raw = useRef(CENTER);
  const change = (next: Fit, keepsRaw = false) => {
    const settled = settleFit(next, photo);
    raw.current = keepsRaw ? next : settled;
    latest.current = settled;
    setFit(settled);
  };
  const zoomTo = (wanted: number) => {
    const { x, y, zoom: before } = latest.current;
    const { zoom } = settleFit({ x, y, zoom: wanted }, photo);
    change({ zoom, x: (x * zoom) / before, y: (y * zoom) / before });
  };

  const spread = () => {
    const [a, b] = [...fingers.current.values()];
    return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  const press = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    raw.current = latest.current;
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const last = fingers.current.get(event.pointerId);
    if (!last) return;
    const before = spread();
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (before) return zoomTo((latest.current.zoom * spread()) / before);
    const width = event.currentTarget.clientWidth;
    change({ zoom: latest.current.zoom, x: raw.current.x + (event.clientX - last.x) / width, y: raw.current.y + (event.clientY - last.y) / width }, true);
  };
  const release = (event: PointerEvent) => fingers.current.delete(event.pointerId);
  const nudge = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    change({ ...fit, x: fit.x + arrow[0] * STEP, y: fit.y + arrow[1] * STEP });
  };

  const least = minZoom(photo);
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-4 pb-4 lg:flex-row lg:gap-6 lg:px-5 lg:pt-1">
        <div className="w-full shrink-0 max-lg:mx-auto max-lg:max-w-[420px] lg:w-[320px]">
          <div
            tabIndex={0}
            role="group"
            aria-label={t("사진 자리. 화살표로 옮깁니다")}
            onPointerDown={press}
            onPointerMove={drag}
            onPointerUp={release}
            onPointerCancel={release}
            onWheel={(event) => zoomTo(fit.zoom * (event.deltaY < 0 ? 1.05 : 1 / 1.05))}
            onKeyDown={nudge}
            className="relative aspect-square cursor-grab touch-none overflow-hidden rounded-lg bg-white select-none active:cursor-grabbing"
          >
            <Fitted photo={photo} fit={fit} />
            {/* 원 밖을 어둡게 덮는다 */}
            <div className="absolute inset-0 rounded-full shadow-[0_0_0_999px_rgb(0_0_0/.55)] ring-1 ring-white/80" />
            <Guide isCentered={fit.x === 0} className={cn("inset-y-0 left-1/2 -translate-x-1/2", fit.x === 0 ? "w-0.5" : "w-px")} />
            <Guide isCentered={fit.y === 0} className={cn("inset-x-0 top-1/2 -translate-y-1/2", fit.y === 0 ? "h-0.5" : "h-px")} />
          </div>
          <div className="mt-3 flex items-center gap-1">
            <ZoomButton icon="minus" label={t("작게")} onClick={() => zoomTo(fit.zoom / 1.1)} />
            <input
              type="range"
              aria-label={t("사진 크기")}
              aria-valuetext={`${Math.round(fit.zoom * 100)}%`}
              min={least}
              max={MAX_ZOOM}
              step="any"
              value={fit.zoom}
              onChange={(event) => zoomTo(event.target.valueAsNumber)}
              className="h-11 min-w-0 flex-1 cursor-pointer accent-accent lg:h-8"
            />
            <ZoomButton icon="plus" label={t("크게")} onClick={() => zoomTo(fit.zoom * 1.1)} />
            <button type="button" onClick={() => change({ ...fit, x: 0, y: 0 })} className={cn(buttonStyle("outline"), "ml-1.5 h-11 px-3 text-[15px] font-normal text-text lg:h-8 lg:text-[13px]")}>
              {t("가운데로")}
            </button>
          </div>
        </div>
        <div className="flex-1 text-[13px] leading-relaxed text-text-dim">
          <p>{t("사진을 끌어서 옮기고 막대로 크기를 맞춥니다.")}</p>
          <div className="mt-4 flex gap-6 lg:flex-col lg:gap-4">
            <Sample name={t("프로필 메뉴")} photo={photo} fit={fit} className="size-14 rounded-full" />
            <Sample name={t("정보 화면")} photo={photo} fit={fit} className="size-18 rounded-lg" />
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] max-lg:bg-shell lg:justify-end lg:px-5 lg:py-3">
        <button type="button" onClick={onClose} className={cn(buttonStyle("outline"), "max-lg:hidden")}>
          {t("취소")}
        </button>
        <button type="button" onClick={() => onSubmit(fit)} className={cn(buttonStyle(), "max-lg:flex-1")}>
          {t("이대로 쓰기")}
        </button>
      </div>
    </>
  );
}

function Fitted({ photo, fit }: { photo: PhotoToFit; fit: Fit }) {
  const { width, height } = drawnSize(photo, fit.zoom);
  const style: CSSProperties = { width: `${width * 100}%`, height: `${height * 100}%`, left: `${(0.5 + fit.x - width / 2) * 100}%`, top: `${(0.5 + fit.y - height / 2) * 100}%` };
  return <img src={photo.url} alt="" draggable={false} style={style} className="pointer-events-none absolute max-w-none" />;
}

/** 가운데 안내선. 사진이 가운데에 오면 굵고 진해진다. 어떤 사진 위에서도 보이게 다른 밝기의 테두리를 두른다 */
const Guide = ({ isCentered, className }: { isCentered: boolean; className: string }) => (
  <div aria-hidden="true" className={cn("pointer-events-none absolute", isCentered ? "bg-primary shadow-[0_0_0_1px_#fff]" : "bg-white/90 shadow-[0_0_0_1px_rgb(0_0_0/.25)]", className)} />
);

const Sample = ({ name, photo, fit, className }: { name: string; photo: PhotoToFit; fit: Fit; className: string }) => (
  <figure>
    <div className={cn("relative overflow-hidden bg-white ring-1 ring-field-line", className)}>
      <Fitted photo={photo} fit={fit} />
    </div>
    <figcaption className="mt-1.5 text-xs">{name}</figcaption>
  </figure>
);

const ZoomButton = ({ icon, label, onClick }: { icon: "minus" | "plus"; label: string; onClick: () => void }) => (
  <button type="button" aria-label={label} onClick={onClick} className="flex size-11 shrink-0 items-center justify-center rounded text-text-dim transition-colors hover:bg-hover hover:text-text-strong lg:size-8">
    <Icon name={icon} size={16} />
  </button>
);
