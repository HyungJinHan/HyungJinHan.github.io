"use client";

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon, MarkdownIcon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { useIsDesktop } from "@/hooks/use-media";
import { isOutside, type FoundLink, type Link } from "@/lib/admin/link-text";
import { findPostLinks } from "@/lib/admin/links";
import type { ManagedPost } from "@/lib/admin/posts";
import { cn } from "@/lib/utils";
import { EditorDialog } from "./editor-dialog";
import { FIELD } from "./field";
import { SwitchRow } from "./switch-row";
import { TextField } from "./text-field";

/** 새로 넣을 때는 found 가 없다 */
export type LinkRequest = Pick<Link, "name" | "url"> & { found?: FoundLink; /** 내 글 목록부터 연다 */ isPicking?: boolean };

type LinkFormProps = { posts: ManagedPost[]; request: LinkRequest; onSubmit: (link: Link) => void; onClose: () => void };
type LinkDialogProps = Omit<LinkFormProps, "request"> & { request: LinkRequest | null; onClosed: () => void };

/** 링크의 이름과 주소, 새 창에서 열지를 정하는 창 */
export const LinkDialog = ({ request, onClosed, ...props }: LinkDialogProps) => {
  const { t } = useTranslation();
  return (
    <EditorDialog open={request !== null} title={t("링크")} className="lg:w-[460px]" onClose={props.onClose} onClosed={onClosed}>
      {request && <LinkForm request={request} {...props} />}
    </EditorDialog>
  );
};

function LinkForm({ posts, request, onSubmit, onClose }: LinkFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(request.name);
  const [url, setUrl] = useState(request.url);
  const [isPicking, setIsPicking] = useState(request.isPicking ?? false);
  const slug = findPostLinks(url)[0];
  const linked = slug && !isOutside(url) ? posts.find((post) => findPostLinks(post.url)[0] === slug) : undefined;
  /** 직접 고르기 전에는 주소를 보고 정한다 */
  const [chosen, setChosen] = useState(request.found?.isNewWindow);
  const outside = isOutside(url);
  const isNewWindow = chosen ?? outside;
  const isEmpty = !url.trim();
  const help = chosen !== undefined || isEmpty ? t("켜면 읽던 글을 그대로 두고 새 창을 엽니다") : outside ? t("다른 사이트의 주소라서 켜 두었습니다") : t("내 블로그의 주소라서 꺼 두었습니다");
  if (isPicking)
    return (
      <PostPicker
        posts={posts}
        onBack={() => setIsPicking(false)}
        onPick={(post) => {
          setUrl(`{{site.url}}${decodeURI(post.url)}`);
          if (!name.trim() || name === linked?.title) setName(post.title);
          setIsPicking(false);
        }}
      />
    );
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!isEmpty) onSubmit({ name, url, isNewWindow });
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3.5 pb-2.5 lg:px-5 lg:pt-1 lg:pb-3">
        <TextField label={t("이름")} placeholder={t("비워 두면 주소가 그대로 보입니다")} autoFocus={!name && !url} value={name} onValue={setName} />
        <TextField label={t("주소")} placeholder="https://" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoFocus={Boolean(name || url)} value={url} onValue={setUrl} />
        {posts.length > 0 && (
          <button
            type="button"
            onClick={() => setIsPicking(true)}
            className="-mt-1.5 mb-3.5 flex min-h-11 w-full items-center gap-2 rounded border border-field-line px-2.5 text-left text-[15px] transition-colors hover:bg-hover active:bg-selected lg:min-h-9 lg:text-sm"
          >
            <MarkdownIcon size={11} />
            <span className={cn("min-w-0 flex-1 truncate", linked && "text-text-strong")}>{linked ? linked.title : t("내 글에서 고르기")}</span>
            {linked && <span className="shrink-0 text-[13px] text-link">{t("바꾸기")}</span>}
            {!linked && <Icon name="chevron" size={14} className="shrink-0 text-text-dim" />}
          </button>
        )}
        <SwitchRow label={t("새 창에서 열기")} help={help} checked={isNewWindow} onChange={setChosen} />
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] max-lg:bg-shell lg:justify-end lg:px-5 lg:py-3">
        <button type="button" onClick={onClose} className={cn(buttonStyle("outline"), "max-lg:hidden")}>
          {t("취소")}
        </button>
        <button type="submit" disabled={isEmpty} className={cn(buttonStyle(), "max-lg:flex-1")}>
          {request.found ? t("적용") : t("본문에 넣기")}
        </button>
      </div>
    </form>
  );
}

/** 한 번에 그리는 줄 수. 글이 많아도 창이 늦게 열리지 않는다 */
const PAGE = 50;
/** 끝까지 이만큼 남으면 다음 글을 이어 보인다 */
const NEAR_END = 600;

/** 공개한 글을 최신순으로 보인다. 찾을 때는 아직 보이지 않은 글도 함께 찾는다 */
function PostPicker({ posts, onBack, onPick }: { posts: ManagedPost[]; onBack: () => void; onPick: (post: ManagedPost) => void }) {
  const { t } = useTranslation();
  const isDesktop = useIsDesktop();
  const [word, setWord] = useState("");
  const [count, setCount] = useState(PAGE);
  const list = useRef<HTMLDivElement>(null);
  const text = word.trim().toLowerCase();
  const found = posts.filter(({ title, categories }) => `${title}\n${categories.join(" ")}`.toLowerCase().includes(text));
  return (
    <div className="flex min-h-0 flex-1 flex-col lg:h-[440px] lg:flex-none">
      <div className="flex shrink-0 items-center gap-1 pt-3 pr-4 pb-2 pl-1.5 lg:pt-1 lg:pr-5 lg:pl-2.5">
        <button type="button" aria-label={t("링크로 돌아가기")} onClick={onBack} className="flex size-11 shrink-0 items-center justify-center text-text-dim transition-colors hover:text-text-strong lg:size-8">
          <Icon name="back" size={18} />
        </button>
        <input
          type="search"
          autoFocus={isDesktop}
          aria-label={t("제목이나 카테고리로 찾기")}
          placeholder={t("제목이나 카테고리로 찾기")}
          value={word}
          onChange={(event) => {
            setWord(event.target.value);
            setCount(PAGE);
            list.current?.scrollTo(0, 0);
          }}
          className={cn(FIELD, "h-11 lg:h-8")}
        />
      </div>
      <div
        ref={list}
        onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) => {
          if (count < found.length && scrollHeight - scrollTop - clientHeight < NEAR_END) setCount(count + PAGE);
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t pb-[env(safe-area-inset-bottom)]"
      >
        {found.slice(0, count).map((post) => (
          <button
            key={post.file}
            type="button"
            onClick={() => onPick(post)}
            className="flex w-full flex-col gap-0.5 border-b border-line px-4 py-2.5 text-left transition-colors hover:bg-hover active:bg-selected lg:px-5 lg:py-2"
          >
            <span className="w-full truncate text-[15px] text-text-strong lg:text-sm">{post.title}</span>
            <span className="flex w-full gap-2 text-[13px] text-text-dim lg:text-xs">
              <span className="min-w-0 truncate">{post.categories.join(" / ")}</span>
              <span className="ml-auto shrink-0 font-mono">{post.date}</span>
            </span>
          </button>
        ))}
        {!found.length && <p className="px-5 py-8 text-center text-sm text-text-dim">{t("조건에 맞는 글이 없습니다.")}</p>}
      </div>
    </div>
  );
}
