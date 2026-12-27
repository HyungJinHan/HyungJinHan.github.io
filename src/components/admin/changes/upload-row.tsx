import { useTranslation } from "react-i18next";
import { isRemovalKind } from "@/lib/admin/changes";
import { isStarter } from "@/lib/admin/drafts";
import { isDemo } from "@/lib/admin/demo";
import type { Upload, UploadItem } from "@/lib/admin/uploads";
import { t } from "@/lib/i18n";
import { BLOG } from "../admin-shell";
import { Mark, type Status } from "./step-list";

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
  const { t } = useTranslation();
  const { state, text } = statusOf(upload, item);
  const { kind, title, url } = item;
  const action = "text-link hover:underline max-lg:-my-2.5 max-lg:py-2.5";
  return (
    <li className="flex">
      <Mark state={state} />
      <div className="flex min-w-0 flex-1 flex-wrap gap-x-3">
        {upload.items.length > 1 && <span className="min-w-0 truncate text-text-strong">{title}</span>}
        <span className={state === "fail" ? "text-hash" : undefined}>{text}</span>
        {onRevert && (
          <button type="button" onClick={onRevert} className={action}>
            {t("되돌리기")}
          </button>
        )}
        {url && upload.step === "done" && !isDemo && (
          <a {...BLOG} href={url} className={action}>
            {kind === "about" ? t("정보 보기") : t("글 보기")}
          </a>
        )}
      </div>
    </li>
  );
}
