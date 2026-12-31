"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Collapse } from "@/components/ui/collapse";
import { withBase } from "@/config/base-path";
import { toKstIso } from "@/lib/posts/date";
import { Message } from "./message";

/** 새로 배포한 뒤 이전 파일을 찾다가 멈춘 것일 수 있어 화면을 통째로 다시 받는다. 처음 한 번은 저절로 받는다 (renew.ts) */
const reload = () => location.reload();
const goHome = () => {
  location.pathname = withBase("/");
};

export function ErrorMessage({ error }: { error: unknown }) {
  const { t } = useTranslation();
  // 저절로 새로 받는 동안에는 오류 화면이 번쩍이지 않게 기다린다
  const isRenewing = error instanceof Error && error.name === "ChunkLoadError";
  return (
    <Message
      className={isRenewing ? "animate-[fade-in_0.2s_ease_2s_backwards]" : undefined}
      art={<Bug />}
      title={t("화면을 그리다가 문제가 생겼습니다.")}
      detail={t("잠깐 생긴 문제라면 다시 시도했을 때 열립니다.")}
      actions={
        <>
          <Button onClick={reload}>
            <Icon name="sync" size={15} />
            {t("다시 시도")}
          </Button>
          <Button variant="outline" onClick={goHome}>
            {t("홈으로 가기")}
          </Button>
        </>
      }
    >
      <Details error={error} />
    </Message>
  );
}

function Details({ error }: { error: unknown }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [time] = useState(() => toKstIso(new Date()).slice(0, 16).replaceAll("-", ".").replace("T", " "));
  const { name, message } = error instanceof Error ? error : { name: "Error", message: String(error) };
  return (
    <div className="mx-auto mt-[26px] max-w-[560px]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="mx-auto mb-1.5 flex h-11 items-center gap-1.5 rounded pr-3.5 pl-2 text-sm text-text-dim transition-colors hover:bg-hover lg:h-8"
      >
        <Icon name="chevron" size={12} className={open ? "rotate-90 transition-transform" : "transition-transform"} />
        {t("오류 내용 보기")}
      </button>
      <Collapse open={open}>
        <div className="rounded-md border bg-shell px-3.5 py-3 text-left font-mono text-[13px] leading-[1.7]">
          <span className="text-hash">{name}</span>: {message}
          <div className="text-text-dim">
            {decodeURI(location.pathname)} · {time}
          </div>
        </div>
      </Collapse>
    </div>
  );
}

/** 물결줄 위를 기어가는 벌레 */
const Bug = () => (
  <div aria-hidden="true" className="relative mx-auto h-[34px] w-[220px] lg:w-[280px]">
    <div className="crawl absolute inset-x-0 bottom-px text-hash">
      <span className="block w-fit">
        <Icon name="bug" size={22} />
      </span>
    </div>
    <div className="absolute inset-x-0 bottom-0 h-[5px] animate-draw squiggle" />
  </div>
);
