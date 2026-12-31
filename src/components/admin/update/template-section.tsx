"use client";

import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import type { useTemplateUpdate } from "@/hooks/use-template-update";
import { UPDATE_PATH } from "@/lib/admin/route";
import { formatDate } from "@/lib/posts/date";
import { compareVersions, particleOf } from "@/lib/template/versions";
import { revertUntil } from "@/lib/update/revert";
import { cn } from "@/lib/utils";
import { ListSection } from "../changes/list-section";
import type { Confirm } from "../confirm-dialog";
import { BOX_BUTTON } from "../result-box";

export function useRevertQuestion(run: () => void): Confirm {
  const { t } = useTranslation();
  return {
    title: t("업데이트하기 전으로 되돌릴까요?"),
    description: t("새 버전에서 바뀐 파일만 되돌립니다. 그 뒤에 쓴 글과 고친 내용은 그대로 둡니다."),
    action: t("되돌리기"),
    run,
  };
}

type TemplateSectionProps = { updater: ReturnType<typeof useTemplateUpdate>; /** 열려 있는 화면의 버전 */ installed: string; onAsk: (confirm: Confirm) => void };

/** 쓰고 있는 템플릿. 업데이트한 뒤 며칠 동안은 여기에서 되돌린다 */
export function TemplateSection({ updater, installed, onAsk }: TemplateSectionProps) {
  const { t } = useTranslation();
  const question = useRevertQuestion(() => {
    void updater.revert();
    location.hash = UPDATE_PATH;
  });
  return (
    <ListSection name={t("템플릿")} className="border-t pt-1">
      <div className="px-4 pt-0.5 pb-4 text-[15px] break-keep lg:px-3.5 lg:pt-1 lg:pb-3 lg:text-[13px]">
        <Status updater={updater} installed={installed} onRevert={() => onAsk(question)} />
      </div>
    </ListSection>
  );
}

function Status({ updater: { status, progress, isRunning }, installed, onRevert }: Omit<TemplateSectionProps, "onAsk"> & { onRevert: () => void }) {
  const { t, i18n } = useTranslation();
  if (isRunning && progress) {
    return (
      <>
        <div className="flex items-center gap-3">
          <Versions {...progress} />
          <span className="ml-auto text-right text-[13px] text-link lg:text-xs">{progress.kind === "revert" ? t("되돌리는 중") : t("업데이트하는 중")}</span>
        </div>
        <a href={UPDATE_PATH} className={cn(buttonStyle("outline"), BOX_BUTTON, "mt-2.5")}>
          {progress.kind === "revert" ? t("되돌리는 내용 보기") : t("업데이트 내용 보기")}
        </a>
      </>
    );
  }
  if (!status) return <b className="font-mono text-text-strong">{installed}</b>;
  const { current, latest, applied } = status;
  if (compareVersions(latest, current) > 0) {
    return (
      <>
        <p className="text-text-strong">{t("{{version}} 버전이 릴리스되었습니다.", { version: latest })}</p>
        <a href={UPDATE_PATH} className={cn(buttonStyle(), BOX_BUTTON, "my-2")}>
          {t("업데이트 내용 보기")}
        </a>
        <p className="text-[13px] text-text-dim lg:text-xs">{t("쓰고 있는 버전은 {{version}}입니다.", { version: current })}</p>
      </>
    );
  }
  if (!applied) {
    return (
      <p className="flex items-center gap-2">
        <b className="font-mono text-text-strong">{current}</b>
        <span className="ml-auto text-[13px] text-text-dim lg:text-xs">{t("가장 새 버전입니다")}</span>
      </p>
    );
  }
  const date = new Intl.DateTimeFormat(i18n.language, { month: "long", day: "numeric" }).format(revertUntil(applied.date));
  return (
    <>
      <p className="flex items-center gap-2 font-semibold text-text-strong">
        <Icon name="check" size={15} className="shrink-0 text-code" />
        {t("{{version}}{{particle}} 업데이트했습니다", { version: applied.to, particle: particleOf(applied.to, "로") })}
      </p>
      <p className="mt-0.5 pl-[23px] text-[13px] text-text-dim lg:text-xs">
        {formatDate(new Date(applied.date))} · {t("이전 버전 {{version}}", { version: applied.from })}
      </p>
      <button type="button" onClick={onRevert} className={cn(buttonStyle("outline"), BOX_BUTTON, "mt-2.5")}>
        {t("{{version}}{{particle}} 되돌리기", { version: applied.from, particle: particleOf(applied.from, "로") })}
      </button>
      <p className="mt-2 text-[13px] leading-relaxed text-text-dim lg:text-xs lg:leading-relaxed">
        <span className="text-text">{t("{{date}}까지 되돌릴 수 있습니다.", { date })}</span> {t("업데이트한 뒤에 쓴 글은 그대로 남습니다.")}
      </p>
    </>
  );
}

const Versions = ({ from, to }: { from: string; to: string }) => (
  <p className="flex items-center gap-2 font-mono text-text-dim">
    {from}
    <Icon name="arrow" size={13} />
    <b className="text-syntax-number">{to}</b>
  </p>
);
