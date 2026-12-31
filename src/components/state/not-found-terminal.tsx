import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { site } from "@/config/site";
import { useTerminalHeight } from "@/hooks/use-terminal";
import { lastSegment } from "@/lib/posts/find";
import { commonStart } from "@/lib/search/similar";

const TYPING = 0.045;
const LONGEST = 48;

const shorten = (text: string) => (text.length > LONGEST ? `${text.slice(0, LONGEST)}…` : text);

/** 잘못된 주소를 열어 보고 비슷한 글을 찾는 과정을 터미널처럼 한 줄씩 보인다 */
export function NotFoundTerminal({ address, found }: { address: string; found?: string }) {
  const { t } = useTranslation();
  const isTerminalOpen = useTerminalHeight() > 0;
  const wrong = lastSegment(address);
  const open = `open ${shorten(decodeURIComponentSafe(address))}`;
  const find = `find posts -name "${shorten((found && commonStart(wrong, found)) || wrong)}*"`;
  const failedAt = 0.4 + open.length * TYPING + 0.3;
  const foundAt = failedAt + 0.6 + find.length * TYPING + 0.4;
  // 진짜 터미널을 열면 자리를 내준다
  if (isTerminalOpen) return null;
  return (
    <div aria-hidden="true" className="border-t bg-shell">
      <div className="hidden h-[34px] items-center px-5 text-xs lg:flex">
        <span className="flex h-full items-center border-b border-accent text-text-strong">{t("터미널")}</span>
      </div>
      <div className="h-[150px] overflow-hidden px-5 pt-3.5 font-mono text-[13px] leading-[1.75] whitespace-nowrap lg:pt-1.5 lg:text-sm">
        <Prompt at={0}>
          <Typed text={open} at={0.4} />
        </Prompt>
        <Line at={failedAt} className="text-hash">
          {t("open: 그런 글이 없습니다")}
        </Line>
        <Prompt at={failedAt + 0.3}>
          <Typed text={find} at={failedAt + 0.6} />
        </Prompt>
        {found && (
          <Line at={foundAt} className="text-link">
            posts/{shorten(found)}/
          </Line>
        )}
        <Prompt at={foundAt + 0.1}>
          <span className="inline-block h-[1.1em] w-[.55em] animate-cursor bg-text align-text-bottom" />
        </Prompt>
      </div>
    </div>
  );
}

function decodeURIComponentSafe(address: string) {
  try {
    return decodeURIComponent(address);
  } catch {
    return address;
  }
}

const Line = ({ at, className, children }: { at: number; className?: string; children: ReactNode }) => (
  <div className={className}>
    <span className="animate-appear" style={{ animationDelay: `${at}s` }}>
      {children}
    </span>
  </div>
);

const Prompt = ({ at, children }: { at: number; children: ReactNode }) => (
  <Line at={at}>
    <span className="text-code">{site.title}</span> <span className="text-text-dim">%</span> {children}
  </Line>
);

const Typed = ({ text, at }: { text: string; at: number }) => (
  <span
    className="inline-block animate-typing"
    style={
      {
        animationDelay: `${at}s`,
        animationDuration: `${text.length * TYPING}s`,
        animationTimingFunction: `steps(${text.length})`,
      } as CSSProperties
    }
  >
    {text}
  </span>
);
