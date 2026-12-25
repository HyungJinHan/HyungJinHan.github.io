import { useTranslation } from "react-i18next";
import { isConnected } from "@/config/admin";
import { templateLinks } from "@/config/template";
import { isDemo, isSiteDemo } from "@/lib/admin/demo";
import { CONNECT_PATH } from "@/lib/admin/route";
import type { Upload } from "@/lib/admin/uploads";
import { cn } from "@/lib/utils";
import { Note, StepList } from "./step-list";
import { UploadRow } from "./upload-row";

type PublishStepsProps = { /** 최신순 */ uploads: Upload[]; /** 올리는 버튼에 적힌 말 */ action: string; onRevert?: { upload: string; run: () => void } };

/** 방금 올린 것의 단계와, 이 화면을 연 뒤에 올린 것 모두 */
export function PublishSteps({ uploads, action, onRevert }: PublishStepsProps) {
  const { t } = useTranslation();
  const count = uploads.reduce((sum, { items }) => sum + items.length, 0);
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,440px)_minmax(0,440px)] lg:gap-14">
      <div aria-live="polite">
        <h2 className={cn("mb-3 text-[13px] font-bold text-text-strong lg:hidden", !count && "hidden")}>{t("진행 상황")}</h2>
        {isDemo && <p className="mb-3 text-[13px] leading-relaxed text-syntax-number">{t("체험입니다. 순서만 보여 주고 실제로 저장하지 않습니다.")}</p>}
        <StepList at={uploads[0] ?? null} />
        <Result upload={uploads[0]} action={action} />
      </div>
      {count > 0 && (
        <section aria-label={t("올린 것")} className="mt-6 lg:mt-0">
          <h2 className="mb-1 text-[13px] font-bold text-text-strong">
            {t("올린 것")} <span className="font-normal text-text-dim tabular-nums">{count}</span>
          </h2>
          <ul className="divide-y break-keep">
            {uploads.flatMap((upload) =>
              upload.items.map((item) => <UploadRow key={`${upload.id} ${item.id}`} upload={upload} item={item} onRevert={item.kind === "blog" && onRevert?.upload === upload.id ? onRevert.run : undefined} />),
            )}
          </ul>
        </section>
      )}
    </div>
  );
}

function Result({ upload, action }: { upload?: Upload; action: string }) {
  const { t } = useTranslation();
  if (!upload) {
    return (
      <Note>
        {isDemo
          ? t("{{action}}를 누르면 실제와 같은 순서가 나옵니다.", { action })
          : t("{{action}}를 누르면 진행 상황이 여기에 나옵니다. 보통 몇 분 걸립니다.", { action })}
      </Note>
    );
  }
  const { step, failure } = upload;
  if (failure) {
    return (
      <Note>
        <span role="alert" className="text-hash">
          {failure.message}
        </span>
        {step !== "save" && " "}
        {step !== "save" && t("바뀐 내용은 GitHub에 저장됐지만 블로그에는 아직 이전 내용이 나옵니다.")}
        {failure.url && (
          <a href={failure.url} target="_blank" rel="noopener" className="ml-2 text-link">
            {t("GitHub에서 까닭 보기")}
          </a>
        )}
      </Note>
    );
  }
  if (step !== "done") return <Note>{t("다른 화면으로 옮겨도 이어집니다.")}</Note>;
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
    <div className="mt-3.5 flex items-center gap-x-3.5 text-sm">
      <span>{text}</span>
      {!isConnected && (
        <a href={link.href} className="shrink-0 text-link">
          {link.name}
        </a>
      )}
    </div>
  );
};
