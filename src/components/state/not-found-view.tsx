"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { EditorPage } from "@/components/editor/editor-page";
import { PANEL_BUTTONS, useShell } from "@/components/editor/shell-context";
import { Icon, MarkdownIcon } from "@/components/icons";
import { Button, buttonStyle } from "@/components/ui/button";
import { lastSegment } from "@/lib/posts/find";
import { findSimilar } from "@/lib/search/similar";
import { Message } from "./message";
import { NotFoundTerminal } from "./not-found-terminal";

export type Candidate = { name: string; title: string; url: string; category: string };

/** 404.html 은 어느 주소에서나 같은 파일이므로 주소는 브라우저에서 읽는다 */
const useAddress = () =>
  useSyncExternalStore(
    () => () => {},
    () => location.pathname,
    () => null,
  );

export function NotFoundView({ candidates }: { candidates: Candidate[] }) {
  const { setPanel } = useShell();
  const address = useAddress();
  const similar = address ? findSimilar(candidates, lastSegment(address)) : undefined;
  return (
    <EditorPage
      title="404"
      icon={<Icon name="info" size={14} />}
      crumbs={[{ label: "404" }]}
      centered
      panel={address && <NotFoundTerminal address={address} found={similar?.name} />}
    >
      <Message
        art={
          <div aria-hidden="true" data-not-found="" className="inline-block">
            <div className="font-mono text-[76px] leading-none font-bold text-guide lg:text-[92px]">404</div>
            <div className="mt-2 h-[5px] animate-draw squiggle" />
          </div>
        }
        title="해당 URL은 존재하지 않습니다."
        detail="주소가 바뀌었거나 삭제된 글일 수 있습니다."
        actions={
          <>
            <Link href="/" className={buttonStyle()}>
              홈으로 가기
            </Link>
            <span {...PANEL_BUTTONS}>
              <Button variant="outline" onClick={() => setPanel("search")}>
                글 검색
              </Button>
            </span>
          </>
        }
      >
        {similar && (
          <div className="mx-auto mt-7 max-w-[480px] animate-fade-in overflow-hidden rounded-md border text-left">
            <h2 className="flex items-center gap-2 bg-shell px-3.5 py-2.5 text-sm lg:px-3">
              <span aria-hidden="true">💡</span>혹시 이 글을 찾으셨나요?
            </h2>
            <Link
              href={similar.url}
              className="flex min-h-12 items-center gap-2.5 border-t px-3.5 py-1.5 text-link transition-colors hover:bg-hover active:bg-selected lg:min-h-[38px] lg:px-3 lg:text-[15px]"
            >
              <MarkdownIcon size={11} />
              <span className="flex-1">{similar.title}</span>
              <span className="text-[13px] text-text-dim">{similar.category}</span>
            </Link>
          </div>
        )}
      </Message>
    </EditorPage>
  );
}
