"use client";

import { useTranslation } from "react-i18next";
import { Button, buttonStyle } from "@/components/ui/button";
import { templateLinks } from "@/config/template";
import type { useTemplateUpdate } from "@/hooks/use-template-update";
import { isDemo } from "@/lib/admin/demo";
import { CONTACT_PATH, LIST_PATH } from "@/lib/admin/route";
import { particleOf } from "@/lib/template/versions";
import { REVERT_DAYS } from "@/lib/update/revert";
import { cn } from "@/lib/utils";
import { BLOG } from "../admin-shell";
import { Box, BOX_BUTTON as BUTTON, LinkButton } from "../result-box";

export function useActionName(kind: "update" | "revert" = "update") {
  const { t } = useTranslation();
  if (kind === "revert") return t("되돌리기");
  return isDemo ? t("업데이트해 보기") : t("업데이트하기");
}

type UpdateFormProps = { updater: ReturnType<typeof useTemplateUpdate>; onRevert: () => void };

/** 지금 할 수 있는 일 하나와 그 까닭 */
export function UpdateForm({ updater: { plan, progress, isLatest, isRunning, remaining, apply, reload }, onRevert }: UpdateFormProps) {
  const { t } = useTranslation();
  const isRevert = (progress ?? plan)?.kind === "revert";
  const action = useActionName(isRevert ? "revert" : "update");
  const revertButton = (variant?: "outline") => (
    <button type="button" onClick={onRevert} className={cn(buttonStyle(variant), BUTTON)}>
      {t("되돌리기")}
    </button>
  );

  if (isLatest) {
    return (
      <Box tone="done" title={t("가장 새 버전입니다")} text={t("새 버전이 나오면 글 목록에서 알려 드립니다.")}>
        <a href={LIST_PATH} className={cn(buttonStyle("outline"), BUTTON)}>
          {t("글 목록")}
        </a>
      </Box>
    );
  }
  if (progress?.step === "done") {
    const version = { version: progress.to, particle: particleOf(progress.to, "로") };
    return isRevert ? (
      <Box tone="done" title={t("{{version}}{{particle}} 되돌렸습니다", version)} text={t("업데이트한 뒤에 쓴 글은 그대로 있습니다.")}>
        <LinkButton href={BLOG.href}>{t("블로그 보기")}</LinkButton>
        <button type="button" onClick={reload} className={cn(buttonStyle("outline"), BUTTON)}>
          {t("다시 업데이트하기")}
        </button>
      </Box>
    ) : (
      <Box tone="done" title={t("{{version}}{{particle}} 바꿨습니다", version)} text={t("{{count}}일 안에 이전 버전으로 되돌릴 수 있습니다. 그 뒤에 쓴 글은 그대로 남습니다.", { count: REVERT_DAYS })}>
        <LinkButton href={BLOG.href}>{t("블로그 보기")}</LinkButton>
        {revertButton("outline")}
      </Box>
    );
  }
  if (progress?.failure) {
    const contact = (
      <LinkButton href={CONTACT_PATH} variant="outline">
        {t("문의하기")}
      </LinkButton>
    );
    if (progress.step === "save") {
      return (
        <Box tone="failed" title={isRevert ? t("되돌리지 못했습니다") : t("업데이트하지 못했습니다")} text={t("저장하지 못해 블로그와 파일은 그대로입니다.")}>
          <button type="button" onClick={reload} className={cn(buttonStyle(), BUTTON)}>
            {t("다시 확인하기")}
          </button>
          {contact}
        </Box>
      );
    }
    return isRevert ? (
      <Box tone="failed" title={t("되돌리지 못했습니다")} text={t("파일은 되돌렸지만 블로그를 새로 만들지 못했습니다. 블로그는 마지막으로 만든 모습 그대로 열립니다.")}>
        {contact}
      </Box>
    ) : (
      <Box
        tone="failed"
        title={t("업데이트하지 못했습니다")}
        text={
          <>
            {t("새 버전으로 블로그를 만드는 중에 멈췄습니다.")} <b className="text-text-strong">{t("블로그는 {{version}} 그대로 열립니다.", { version: progress.from })}</b>{" "}
            {t("되돌리면 파일도 업데이트하기 전으로 돌아갑니다.")}
          </>
        }
      >
        {revertButton()}
        {contact}
      </Box>
    );
  }
  if (!plan && !progress) return null;
  if (plan?.permission.isAllowed === false && !isRunning) {
    const { allowUrl, approveUrl } = plan.permission;
    return (
      <Box
        tone="warning"
        title={t("권한이 하나 더 필요합니다")}
        text={t("이번 버전은 배포 설정 파일도 바꿉니다. GitHub 앱의 «Workflows» 권한을 «Read and write»로 바꾸고, 바꾼 권한을 승인해 주세요. 돌아오면 이어서 할 수 있습니다.")}
      >
        <LinkButton href={allowUrl}>{t("GitHub에서 허용하기")}</LinkButton>
        <LinkButton href={approveUrl} variant="outline">
          {t("바꾼 권한 승인하기")}
        </LinkButton>
        <LinkButton href={templateLinks.updating} variant="outline">
          {t("직접 바꾸는 방법 보기")}
        </LinkButton>
      </Box>
    );
  }
  return (
    <div className="flex flex-col gap-3 lg:gap-2.5">
      <div className="grid lg:[&>button]:h-8">
        <Button onClick={apply} disabled={isRunning || remaining > 0}>
          {isRunning ? (isRevert ? t("되돌리는 중…") : t("업데이트하는 중…")) : action}
        </Button>
      </div>
      {remaining > 0 && !isRunning && (
        <Box
          tone="warning"
          title={t("골라야 할 곳이 {{count}}군데 있습니다", { count: remaining })}
          text={isRevert ? t("업데이트한 뒤에 고친 줄과 겹칩니다. 모두 고르면 되돌릴 수 있습니다.") : t("같은 줄을 나도 고치고 새 버전도 고쳤습니다. 모두 고르면 업데이트할 수 있습니다.")}
        />
      )}
    </div>
  );
}
