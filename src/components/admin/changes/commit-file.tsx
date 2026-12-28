"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Bone } from "@/components/state/bone";
import { readBlob, type CommitFile } from "@/lib/admin/github";
import { parsePatch } from "@/lib/admin/patch";
import { cn } from "@/lib/utils";
import { DiffChunks } from "./diff-view";

const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;

function tagOf(status: string) {
  if (status === "added" || status === "copied") return { label: "추가", color: "text-code" };
  if (status === "removed") return { label: "삭제", color: "text-hash" };
  return { label: status === "renamed" ? "이름 변경" : "수정", color: "text-syntax-number" };
}

type CommitFileRowProps = { file: CommitFile; /** 글이면 글 제목 */ title?: string; token: string; defaultOpen: boolean };

/** 커밋에서 바뀐 파일 하나. 누르면 접고 편다 */
export function CommitFileRow({ file, title, token, defaultOpen }: CommitFileRowProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { filename, status, additions, deletions, patch } = file;
  const slash = filename.lastIndexOf("/");
  const name = filename.slice(slash + 1);
  const { label, color } = tagOf(status);
  return (
    <section aria-label={title ?? name} className="border-t">
      <h2>
        <button
          type="button"
          aria-expanded={isOpen}
          title={filename}
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-12 w-full items-center gap-2 px-4 text-left text-[15px] transition-colors hover:bg-hover lg:h-9 lg:px-5 lg:text-[13px]"
        >
          <Icon name="chevron" size={14} className={cn("shrink-0 text-text-dim transition-transform", isOpen && "rotate-90")} />
          <span className="min-w-0 truncate text-text-strong">{title ?? name}</span>
          <span className="min-w-0 flex-1 truncate text-xs text-text-dim max-lg:invisible">{title ? filename : filename.slice(0, Math.max(slash, 0))}</span>
          <span className="flex shrink-0 gap-2.5 text-[13px] tabular-nums lg:text-xs">
            {additions + deletions > 0 && (
              <>
                <span className="text-code">+{additions}</span>
                <span className="text-hash">−{deletions}</span>
              </>
            )}
            <span className={color}>{t(label)}</span>
          </span>
        </button>
      </h2>
      {isOpen && (
        <div className="pb-4">
          {patch ? (
            <DiffChunks chunks={parsePatch(patch)} />
          ) : IMAGE.test(name) && file.sha ? (
            <Photo sha={file.sha} name={name} token={token} />
          ) : (
            <Message>{status === "renamed" && !additions && !deletions ? t("이름만 바뀌었습니다.") : t("너무 길거나 글자가 아닌 파일이라 달라진 부분을 보여 드리지 않습니다.")}</Message>
          )}
        </div>
      )}
    </section>
  );
}

const Message = ({ children }: { children: string }) => <p className="px-4 text-sm leading-relaxed break-keep text-text-dim lg:pl-[42px]">{children}</p>;

/** 저장소의 사진은 공개하지 않은 것일 수도 있어 로그인한 채로 받아 온다 */
function Photo({ sha, name, token }: { sha: string; name: string; token: string }) {
  const { t } = useTranslation();
  const [url, setUrl] = useState<string | null>();
  useEffect(() => {
    let made: string | undefined;
    let stale = false;
    readBlob(token, sha).then(
      (blob) => {
        if (stale) return;
        made = URL.createObjectURL(name.endsWith(".svg") ? new Blob([blob], { type: "image/svg+xml" }) : blob);
        setUrl(made);
      },
      () => !stale && setUrl(null),
    );
    return () => {
      stale = true;
      if (made) URL.revokeObjectURL(made);
    };
  }, [sha, name, token]);
  if (url === null) return <Message>{t("파일을 불러오지 못했습니다.")}</Message>;
  return (
    <div className="px-4 pt-1 lg:pl-[42px]">
      {url ? (
        <img src={url} alt={name} onError={() => setUrl(null)} className="max-h-[420px] max-w-full rounded-md border lg:max-w-[min(100%,560px)]" />
      ) : (
        <div role="status" aria-label={t("불러오는 중")}>
          <Bone className="h-40 w-full max-w-[420px]" />
        </div>
      )}
    </div>
  );
}
