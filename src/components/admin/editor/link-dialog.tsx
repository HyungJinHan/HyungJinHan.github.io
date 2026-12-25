"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { buttonStyle } from "@/components/ui/button";
import { isOutside, type FoundLink, type Link } from "@/lib/admin/link-text";
import { cn } from "@/lib/utils";
import { EditorDialog } from "./editor-dialog";
import { SwitchRow } from "./switch-row";
import { TextField } from "./text-field";

/** 새로 넣을 때는 found 가 없다 */
export type LinkRequest = Pick<Link, "name" | "url"> & { found?: FoundLink };

type LinkFormProps = { request: LinkRequest; onSubmit: (link: Link) => void; onClose: () => void };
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

function LinkForm({ request, onSubmit, onClose }: LinkFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(request.name);
  const [url, setUrl] = useState(request.url);
  /** 직접 고르기 전에는 주소를 보고 정한다 */
  const [chosen, setChosen] = useState(request.found?.isNewWindow);
  const outside = isOutside(url);
  const isNewWindow = chosen ?? outside;
  const isEmpty = !url.trim();
  const help = chosen !== undefined || isEmpty ? t("켜면 읽던 글을 그대로 두고 새 창을 엽니다") : outside ? t("다른 사이트의 주소라서 켜 두었습니다") : t("내 블로그의 주소라서 꺼 두었습니다");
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
