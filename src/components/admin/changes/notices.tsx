import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import type { Blank } from "@/lib/admin/blanks";
import type { Change } from "@/lib/admin/changes";
import { findLinking } from "@/lib/admin/check";
import type { ManagedPost } from "@/lib/admin/posts";
import { editPath } from "@/lib/admin/route";
import { cn } from "@/lib/utils";

export const Notice = ({ color, children }: { color: string; children: ReactNode }) => (
  <div role="alert" className={cn("rounded-md border px-3 py-2.5 text-sm leading-relaxed lg:text-[13px]", color)}>
    {children}
  </div>
);

const SMALL = cn(buttonStyle("outline"), "h-11 px-3 text-sm lg:h-[30px] lg:px-3 lg:text-[13px]");

export function StaleNotice({ change, onAccept, onUndo }: { change: Change; onAccept: () => void; onUndo: () => void }) {
  return (
    <Notice color="border-syntax-number/60">
      <p className="font-bold text-syntax-number">그 사이 GitHub의 {change.kind === "about" ? "정보가" : "글이"} 바뀌었습니다</p>
      <p className="mt-1">달라진 부분을 확인하고 어떻게 할지 골라 주세요.</p>
      <div className="mt-2.5 flex gap-2">
        <button type="button" onClick={onAccept} className={SMALL}>
          {change.kind === "delete" ? "그래도 삭제" : change.kind === "about" ? "내 것으로 덮어쓰기" : "내 글로 덮어쓰기"}
        </button>
        <button type="button" onClick={onUndo} className={SMALL}>
          되돌리기
        </button>
      </div>
    </Notice>
  );
}

type PrivateNoticeProps = { /** 지금은 블로그에 나오는 글 */ isLeaving: boolean; disabled: boolean; onMakePublic: () => void };

/** 새 글은 비공개로 시작한다. 모르고 넘어가지 않게 버튼보다 먼저 보여 준다 */
export const PrivateNotice = ({ isLeaving, disabled, onMakePublic }: PrivateNoticeProps) => (
  <section aria-label="비공개 글" className="rounded-md border border-link/55 bg-link/10 p-3 text-sm leading-relaxed lg:text-[13px]">
    <p className="flex items-center gap-[7px] text-[15px] font-bold text-text-strong lg:text-sm">
      <Icon name="lock" size={15} className="text-link" />
      비공개 글입니다
    </p>
    <p className="mt-1 mb-2.5">
      {isLeaving ? "지금 저장하면 블로그에 있던 글이 더는 나오지 않습니다." : "지금 저장하면 GitHub에만 올라가고 블로그에는 나오지 않습니다."} 공개로 바꾸면 빠진
      항목이 있는지 알려 드립니다.
    </p>
    <button type="button" onClick={onMakePublic} disabled={disabled} className={cn(SMALL, "w-full")}>
      공개로 바꾸기
    </button>
  </section>
);

/** 블로그에서 사라지는 글을 다른 글이 링크하고 있으면 알린다 */
export function LinkNotice({ change, posts }: { change: Change; posts: ManagedPost[] }) {
  if (change.kind === "about") return null;
  const leaves = change.post?.status === "published" && (change.kind === "delete" || !change.draft?.document.published);
  const linking = leaves ? findLinking(change.id, posts) : [];
  if (!linking.length) return null;
  return (
    <Notice color="border-syntax-number/60">
      <p className="font-bold text-syntax-number">이 글로 가는 링크가 있는 글 {linking.length}개</p>
      <p className="mt-1">{linking.map(({ title }) => title).join(", ")}. 발행하면 그 링크는 열리지 않습니다.</p>
    </Notice>
  );
}

/** 비워도 되는 항목이라 발행을 막지 않는다 */
export const BlankNotice = ({ id, blanks }: { id: string; blanks: Blank[] }) => (
  <section aria-label="비어 있는 항목" className="rounded-md border border-syntax-number/60 px-3 pt-2.5 pb-1 text-sm leading-relaxed lg:text-[13px]">
    <p className="font-bold text-syntax-number">비어 있는 항목이 있습니다</p>
    <p className="mb-2">채우지 않아도 발행할 수 있습니다.</p>
    <ul>
      {blanks.map(({ part, name, detail }) => (
        <li key={part} className="border-t py-2">
          <div className="flex items-center justify-between gap-2.5">
            <b className="text-text-strong">{name}</b>
            <a href={editPath(id, part)} aria-label={`${name} 채우기`} className="-mx-1.5 -my-3 flex h-11 shrink-0 items-center px-1.5 text-link lg:m-0 lg:h-auto lg:px-0">
              채우기
            </a>
          </div>
          <p className="text-text-dim">{detail}</p>
        </li>
      ))}
    </ul>
  </section>
);
