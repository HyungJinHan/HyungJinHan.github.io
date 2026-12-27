import { useTranslation } from "react-i18next";
import { Icon, MarkdownIcon } from "@/components/icons";
import { isRemovalKind } from "@/lib/admin/changes";
import { isStarter } from "@/lib/admin/drafts";
import { isDemo } from "@/lib/admin/demo";
import type { Upload, UploadItem } from "@/lib/admin/uploads";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { BLOG } from "../admin-shell";
import { SMALL } from "./notices";
import { Dot, STATUS, type Status } from "./step-list";

const nameOf = ({ id, kind, title }: UploadItem) => (isStarter(id) ? t("«{{title}}» 틀", { title }) : kind === "about" ? t("정보 화면") : kind === "blog" ? t("블로그 설정") : kind === "samples" || kind === "visibility" ? t("템플릿의 예시 글") : t("«{{title}}» 글", { title }));

/** 앞의 것이 어느 배포에 담겼는지 */
const nameOfAll = (items: UploadItem[]) => (items.length > 1 ? t("뒤에 올린 {{count}}개", { count: items.length }) : nameOf(items[0]));

export function statusOf({ step, failure, joined }: Upload, { id, kind, isPrivate, isRevert }: UploadItem): Status {
  if (step === "save") return failure ? { state: "fail", text: t("저장하지 못했습니다") } : { state: "run", text: t("저장하는 중입니다") };
  if (isDemo && step === "done") return { state: "done", text: t("체험이라 저장하지 않았습니다") };
  if (isStarter(id)) return { state: "done", text: isRemovalKind(kind) ? t("틀을 지웠습니다") : t("틀을 저장했습니다. 새 글을 쓸 때 고를 수 있습니다") };
  if (isPrivate) return { state: "done", text: t("비공개로 저장했습니다. 블로그에는 나오지 않습니다") };
  const name = joined && nameOfAll(joined.items);
  if (failure) {
    const text = isRemovalKind(kind) ? t("블로그에 아직 남아 있습니다") : name ? t("{{name}}과 함께 반영하려다 멈췄습니다", { name }) : t("블로그에 반영되지 않았습니다");
    return { state: "fail", text };
  }
  if (step !== "done") return { state: "run", text: name ? t("{{name}}과 함께 반영됩니다", { name }) : t("블로그를 만드는 중입니다") };
  if (isRemovalKind(kind)) return { state: "done", text: t("블로그에서 지웠습니다") };
  if (isRevert) return { state: "done", text: t("적용하기 전으로 되돌렸습니다") };
  return { state: "done", text: name ? t("{{name}}과 함께 반영됐습니다", { name }) : t("블로그에 반영됐습니다") };
}

type UploadRowProps = { upload: Upload; item: UploadItem; onRevert?: () => void };

/** 올린 것 하나가 어떻게 됐는지 */
export function UploadRow({ upload, item, onRevert }: UploadRowProps) {
  const { t, i18n } = useTranslation();
  const { state, text } = statusOf(upload, item);
  const { color, dot } = STATUS[state];
  const { kind, title, isRevert, url } = item;
  return (
    <li className="flex min-h-[60px] items-center gap-2.5 py-2 lg:min-h-0 lg:py-1.5">
      <Dot className={cn(color, dot)} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[15px] text-text-strong lg:text-sm">
          {kind === "about" ? <Icon name="info" size={14} /> : kind === "blog" ? <Icon name="sliders" size={14} /> : <MarkdownIcon />}
          <span className="truncate">{isRevert ? t("블로그 설정 되돌리기") : title}</span>
          <time className="shrink-0 text-[13px] text-text-dim tabular-nums">{new Date(upload.startedAt).toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })}</time>
        </p>
        <p className={cn("text-[13px]", state === "fail" ? "text-hash" : "text-text-dim")}>{text}</p>
      </div>
      {onRevert && (
        <button type="button" onClick={onRevert} className={cn(SMALL, "shrink-0")}>
          {t("되돌리기")}
        </button>
      )}
      {url && upload.step === "done" && !isDemo && (
        <a {...BLOG} href={url} className="flex h-11 shrink-0 items-center px-1 text-sm text-link lg:h-[30px] lg:text-[13px]">
          {kind === "about" ? t("정보 보기") : t("글 보기")}
        </a>
      )}
    </li>
  );
}
