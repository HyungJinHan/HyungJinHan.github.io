import { useTranslation } from "react-i18next";
import { CommandLine } from "@/components/terminal/command-line";
import { isConnected } from "@/config/admin";
import { templateLinks } from "@/config/template";
import { isRemovalKind } from "@/lib/admin/changes";
import { isDemo, isSiteDemo } from "@/lib/admin/demo";
import { CONNECT_PATH } from "@/lib/admin/route";
import type { Upload } from "@/lib/admin/uploads";
import { t } from "@/lib/i18n";
import { PublishStepList } from "./step-list";
import { statusOf, UploadRow } from "./upload-row";

type PublishStepsProps = { /** 최신순 */ uploads: Upload[]; /** 올리는 버튼에 적힌 말 */ action: string; onRevert?: { upload: string; run: () => void } };

function commandOf({ items }: Upload) {
  const [{ kind, title, isRevert }] = items;
  const name = isRevert ? "revert" : items.every((item) => isRemovalKind(item.kind)) ? "delete" : "upload";
  return `${name} ${items.length > 1 || kind === "samples" ? t("{{count}}개", { count: items.length }) : title}`;
}

/** 이 화면을 연 뒤에 올린 것. 터미널처럼 새로 올린 것이 아래에 이어진다. 단계는 마지막 것만 보인다 */
export function PublishSteps({ uploads, action, onRevert }: PublishStepsProps) {
  const { t } = useTranslation();
  if (!uploads.length) {
    return (
      <>
        <CommandLine command="" />
        <p className="text-text-dim">
          {isDemo
            ? t("{{action}}를 누르면 실제와 같은 순서가 나옵니다.", { action })
            : t("{{action}}를 누르면 진행 상황이 여기에 나옵니다. 보통 몇 분 걸립니다.", { action })}
        </p>
      </>
    );
  }
  return uploads.toReversed().map((upload, index) => {
    const isLast = index === uploads.length - 1;
    // 하나만 올리는 중이면 단계와 같은 말이 된다
    const items = isLast && upload.items.length === 1 && statusOf(upload, upload.items[0]).state === "run" ? [] : upload.items;
    return (
      <div key={upload.id} className="not-first:pt-1">
        <CommandLine command={commandOf(upload)} />
        {isLast && <PublishStepList at={upload} />}
        <ul className="break-keep">
          {items.map((item) => (
            <UploadRow key={item.id} upload={upload} item={item} onRevert={item.kind === "blog" && onRevert?.upload === upload.id ? onRevert.run : undefined} />
          ))}
        </ul>
        {isLast && <Result upload={upload} />}
      </div>
    );
  });
}

function Result({ upload: { step, failure } }: { upload: Upload }) {
  const { t } = useTranslation();
  if (failure) {
    return (
      <p role="alert" className="text-text-dim">
        <span className="text-hash">{failure.message}</span>
        {step !== "save" && ` ${t("바뀐 내용은 GitHub에 저장됐지만 블로그에는 아직 이전 내용이 나옵니다.")}`}
        {failure.url && (
          <a href={failure.url} target="_blank" rel="noopener" className="ml-2 text-link hover:underline">
            {t("GitHub에서 까닭 보기")}
          </a>
        )}
      </p>
    );
  }
  if (step !== "done") return <p className="break-keep text-text-dim">{t("다른 화면으로 옮겨도 이어집니다.")}</p>;
  return isDemo && <DemoResult />;
}

const DemoResult = () => {
  const { t } = useTranslation();
  const text = isSiteDemo
    ? t("실제로는 이 순서로 내 블로그에 올라갑니다.")
    : isConnected
      ? t("GitHub와 파일은 그대로입니다. 개발 서버를 껐다 켜면 목록도 원래대로 돌아옵니다.")
      : t("연결하면 이 순서로 블로그에 올라갑니다.");
  const link = isSiteDemo ? { href: templateLinks.starting, name: t("내 블로그 만들기") } : { href: CONNECT_PATH, name: t("연결하는 방법") };
  return (
    <div className="flex flex-wrap gap-x-3.5">
      <span>{text}</span>
      {!isConnected && (
        <a href={link.href} className="shrink-0 text-link">
          {link.name}
        </a>
      )}
    </div>
  );
};
