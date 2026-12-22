"use client";

import { useState, type ReactNode } from "react";
import { GitHubIcon, Icon } from "@/components/icons";
import { Turtle } from "@/components/state/turtle";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { site } from "@/config/site";
import type { CheckStep } from "@/hooks/use-admin";
import { cn } from "@/lib/utils";

const Card = ({ children }: { children: ReactNode }) => (
  <main className="flex min-h-dvh items-center justify-center px-safe py-8">
    <div className="w-full px-5 lg:w-[420px] lg:rounded-lg lg:border lg:bg-shell lg:p-8">{children}</div>
  </main>
);

const Avatar = () => <img src={site.avatar} alt="" width={64} height={64} className="rounded-full bg-white" />;

const Title = ({ children }: { children: ReactNode }) => (
  <h1 className="mt-[18px] mb-1.5 text-2xl leading-snug font-medium text-heading">{children}</h1>
);

const Detail = ({ children }: { children: ReactNode }) => (
  <p className="mb-[22px] text-[15px] leading-relaxed text-text-dim">{children}</p>
);

/** 화면 이동이 아니라 새로 여는 링크. 블로그의 광고 스크립트가 글 관리 화면과 섞이지 않는다 */
const BackToBlog = () => (
  // eslint-disable-next-line @next/next/no-html-link-for-pages
  <a href="/" className="mt-1.5 flex h-11 items-center justify-center text-sm text-link">
    블로그로 돌아가기
  </a>
);

export function LoginScreen({ onLogin }: { onLogin: (keep: boolean) => void }) {
  const [keep, setKeep] = useState(false);
  return (
    <Card>
      <Avatar />
      <Title>글 관리 로그인</Title>
      <Detail>글 관리는 블로그 주인만 쓸 수 있습니다. GitHub 계정으로 로그인하세요.</Detail>
      <div className="mb-5 flex items-center gap-3">
        <label htmlFor="keep-login" className="flex-1 text-sm">
          이 기기에서 로그인 유지
          <span id="keep-login-help" className="block text-xs text-text-dim">
            끄면 창을 닫을 때 로그아웃합니다
          </span>
        </label>
        <Switch id="keep-login" describedBy="keep-login-help" checked={keep} onCheckedChange={setKeep} />
      </div>
      <div className="grid">
        <Button onClick={() => onLogin(keep)}>
          <GitHubIcon />
          GitHub로 로그인
        </Button>
      </div>
      <BackToBlog />
    </Card>
  );
}

export function DeniedScreen({ onLogin }: { onLogin: () => void }) {
  return (
    <Card>
      <span className="flex size-16 items-center justify-center rounded-full bg-hash/16 text-hash">
        <Icon name="key" size={28} />
      </span>
      <Title>이 계정으로는 들어갈 수 없습니다</Title>
      <Detail>글 관리는 블로그 주인의 GitHub 계정으로만 쓸 수 있습니다. 로그인한 계정을 확인해 주세요.</Detail>
      <div className="grid">
        <Button onClick={onLogin}>
          <GitHubIcon />
          다른 계정으로 로그인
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
  const current = step === "owner" ? 1 : 2;
  return (
    <Card>
      <Avatar />
      <Title>{failed ? "로그인을 확인하지 못했습니다" : "로그인을 확인하고 있습니다"}</Title>
      <ol aria-live="polite" className="mt-5 flex flex-col gap-3 text-[15px] lg:gap-2.5 lg:text-sm">
        {STEPS.map((name, index) => {
          const { label, color, mark } = STATUS[index < current ? "done" : index > current ? "wait" : failed ? "fail" : "run"];
          return (
            <li key={name} className="flex items-center gap-2.5">
              <span className={cn("flex w-4 justify-center", color)}>{mark}</span>
              <span className="flex-1">{name}</span>
              <span className={cn("text-[13px]", color)}>{label}</span>
            </li>
          );
        })}
      </ol>
      {failed ? (
        <div className="mt-[30px] grid">
          <Button onClick={onRetry}>
            <Icon name="sync" size={15} />
            다시 시도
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
