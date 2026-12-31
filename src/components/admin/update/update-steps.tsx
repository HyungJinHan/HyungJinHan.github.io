"use client";

import { useTranslation } from "react-i18next";
import { CommandLine } from "@/components/terminal/command-line";
import type { Progress } from "@/hooks/use-template-update";
import { isDemo } from "@/lib/admin/demo";
import { t } from "@/lib/i18n";
import { PublishStepList, type Status } from "../changes/step-list";

/** 업데이트나 되돌리기가 어디까지 됐는지 한 줄로 */
export function updateStatus({ step, failure }: Progress): Status {
  if (failure) return { state: "fail", text: failure.message };
  if (step === "done") return { state: "done", text: isDemo ? t("체험이라 저장하지 않았습니다") : t("블로그에 반영됐습니다") };
  return { state: "run", text: step === "save" ? t("저장하는 중입니다") : t("블로그를 만드는 중입니다") };
}

/** 터미널에 나오는 업데이트의 진행 상황 */
export const UpdateSteps = ({ progress }: { progress: Progress }) => (
  <>
    <CommandLine command={`${progress.kind} template v${progress.to}`} />
    <PublishStepList at={progress} />
    <p className="break-keep text-text-dim">
      <Result {...progress} />
    </p>
  </>
);

function Result({ failure, step }: Progress) {
  const { t } = useTranslation();
  if (failure) {
    return (
      <>
        <span className="text-hash">{failure.message}</span>
        {failure.url && (
          <a href={failure.url} target="_blank" rel="noopener" className="ml-2 text-link hover:underline">
            {t("GitHub에서 까닭 보기")}
          </a>
        )}
      </>
    );
  }
  if (step === "save") {
    return (
      <>
        <b className="text-syntax-number">{t("저장이 끝날 때까지 닫지 마세요.")}</b> {t("그 뒤에는 닫아도 이어집니다.")}
      </>
    );
  }
  if (step !== "done") return t("보통 몇 분 걸립니다. 다른 화면으로 옮겨도 이어집니다.");
  return isDemo ? t("체험이라 블로그와 파일은 그대로입니다.") : t("블로그에 반영됐습니다.");
}
