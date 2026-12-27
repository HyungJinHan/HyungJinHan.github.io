"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GitHubIcon, Icon } from "@/components/icons";
import { Turtle } from "@/components/state/turtle";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { CheckStep } from "@/hooks/use-admin";
import { BackToBlog, Card, Detail, Title } from "./card";
import { StepList } from "./changes/step-list";

export function LoginScreen({ onLogin }: { onLogin: (keep: boolean) => void }) {
  const { t } = useTranslation();
  const [keep, setKeep] = useState(false);
  return (
    <Card>
      <Avatar className="size-16" />
      <Title>{t("글 관리 로그인")}</Title>
      <Detail>{t("글 관리는 블로그 주인만 쓸 수 있습니다. GitHub 계정으로 로그인하세요.")}</Detail>
      <div className="mb-5 flex items-center gap-3">
        <label htmlFor="keep-login" className="flex-1 text-sm">
          {t("이 기기에서 로그인 유지")}
          <span id="keep-login-help" className="block text-xs text-text-dim">
            {t("끄면 창을 닫을 때 로그아웃합니다")}
          </span>
        </label>
        <Switch id="keep-login" describedBy="keep-login-help" checked={keep} onCheckedChange={setKeep} />
      </div>
      <div className="grid">
        <Button onClick={() => onLogin(keep)}>
          <GitHubIcon />
          {t("GitHub로 로그인")}
        </Button>
      </div>
      <BackToBlog />
    </Card>
  );
}

export function DeniedScreen({ onLogin }: { onLogin: () => void }) {
  const { t } = useTranslation();
  return (
    <Card>
      <span className="flex size-16 items-center justify-center rounded-full bg-hash/16 text-hash">
        <Icon name="key" size={28} />
      </span>
      <Title>{t("이 계정으로는 들어갈 수 없습니다")}</Title>
      <Detail>{t("글 관리는 블로그 주인의 GitHub 계정으로만 쓸 수 있습니다. 로그인한 계정을 확인해 주세요.")}</Detail>
      <div className="grid">
        <Button onClick={onLogin}>
          <GitHubIcon />
          {t("다른 계정으로 로그인")}
        </Button>
      </div>
      <BackToBlog />
    </Card>
  );
}

const STEPS = ["GitHub 로그인", "블로그 주인인지 확인", "글 목록 불러오기"];

export function CheckingScreen({ step, failed, onRetry }: { step: CheckStep; failed: boolean; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <Card>
      <Avatar className="size-16" />
      <Title>{failed ? t("로그인을 확인하지 못했습니다") : t("로그인을 확인하고 있습니다")}</Title>
      <div aria-live="polite" className="mt-5">
        <StepList names={STEPS} current={step === "owner" ? 1 : 2} failed={failed} />
      </div>
      {failed ? (
        <div className="mt-[30px] grid">
          <Button onClick={onRetry}>
            <Icon name="sync" size={15} />
            {t("다시 시도")}
          </Button>
          <BackToBlog />
        </div>
      ) : (
        <div className="mt-[30px]">
          <Turtle />
        </div>
      )}
    </Card>
  );
}
