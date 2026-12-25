"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GitHubIcon, Icon } from "@/components/icons";
import { Turtle } from "@/components/state/turtle";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { CheckStep } from "@/hooks/use-admin";
import { cn } from "@/lib/utils";
import { BackToBlog, Card, Detail, Title } from "./card";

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

const STATUS = {
  done: { label: "완료", color: "text-code", mark: <Icon name="check" size={15} /> },
  run: { label: "확인 중", color: "text-link", mark: <Icon name="sync" size={14} className="animate-spin" /> },
  fail: { label: "실패", color: "text-hash", mark: <Icon name="close" size={15} /> },
  wait: { label: "대기", color: "text-text-dim", mark: <span className="size-[9px] rounded-full border-[1.5px] border-current" /> },
};

const STEPS = ["GitHub 로그인", "블로그 주인인지 확인", "글 목록 불러오기"];

export function CheckingScreen({ step, failed, onRetry }: { step: CheckStep; failed: boolean; onRetry: () => void }) {
  const { t } = useTranslation();
  const current = step === "owner" ? 1 : 2;
  return (
    <Card>
      <Avatar className="size-16" />
      <Title>{failed ? t("로그인을 확인하지 못했습니다") : t("로그인을 확인하고 있습니다")}</Title>
      <ol aria-live="polite" className="mt-5 flex flex-col gap-3 text-[15px] lg:gap-2.5 lg:text-sm">
        {STEPS.map((name, index) => {
          const { label, color, mark } = STATUS[index < current ? "done" : index > current ? "wait" : failed ? "fail" : "run"];
          return (
            <li key={name} className="flex items-center gap-2.5">
              <span className={cn("flex w-4 justify-center", color)}>{mark}</span>
              <span className="flex-1">{t(name)}</span>
              <span className={cn("text-[13px]", color)}>{t(label)}</span>
            </li>
          );
        })}
      </ol>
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
