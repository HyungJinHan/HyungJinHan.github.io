import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

type CodeLineProps = { number: number; current?: boolean; children?: ReactNode };

export const CodeLine = ({ number, current, children }: CodeLineProps) => (
  <div
    data-line={number}
    data-current={current || undefined}
    className={cn("code-line min-h-[23px] font-mono text-sm leading-[23px] sm:min-h-[25px] sm:text-base sm:leading-[25px]", current && "bg-hover")}
  >
    {children}
  </div>
);

/** 코드처럼 보이려고 넣은 글자. 화면 낭독기는 읽지 않는다 */
const Mark = ({ className, children }: { className?: string; children: ReactNode }) => (
  <span aria-hidden="true" className={className}>
    {children}
  </span>
);

export const Declare = ({ name, open }: { name: string; open: string }) => (
  <Mark>
    <span className="text-syntax-keyword">const</span> <span className="text-syntax-class">{name}</span> = {open}
  </Mark>
);

const Field = ({ name, children }: { name: string; children: ReactNode }) => (
  <span className="pl-[2ch]">
    <Mark className="text-hash">{name}</Mark>
    <Mark>: </Mark>
    <span className="quoted text-syntax-string">{children}</span>
    <Mark>,</Mark>
  </span>
);

const INTRO = [
  site.tagline && (
    <span className="text-syntax-comment">
      <Mark>{"// "}</Mark>
      {site.tagline}
    </span>
  ),
  <Declare key="blog" name="blog" open="{" />,
  <Field key="name" name="name">
    <h1 className="inline">{site.title}</h1>
  </Field>,
  <Field key="author" name="author">
    {site.author}
  </Field>,
  site.job && (
    <Field key="job" name="job">
      {site.job}
    </Field>
  ),
].filter(Boolean);

/** 소개 코드가 끝나고 빈 줄 다음, 글 목록이 시작하는 줄 */
export const POSTS_START = INTRO.length + 3;

/** 홈 첫 쪽의 소개. 이름과 직업은 글 관리의 정보에서 고친다. lens 는 코드 위에 작게 붙는 줄이다 */
export const HomeCode = ({ lens }: { lens: ReactNode }) => (
  <div className="relative">
    <div className="flex h-6 items-center whitespace-nowrap pl-10 text-[13px] text-text-dim sm:pl-13">{lens}</div>
    <div className="sm:pr-30">
      {INTRO.map((line, index) => (
        <CodeLine key={index} number={index + 1}>
          {line}
        </CodeLine>
      ))}
    </div>
    <CodeLine number={INTRO.length + 1} current>
      <Mark>
        {"};"}
        <span className="ml-0.5 inline-block h-[1.1em] w-[.55em] animate-cursor bg-text align-text-bottom" />
      </Mark>
    </CodeLine>
    <CodeLine number={INTRO.length + 2} />
    <Avatar src={site.logo} className="absolute top-[34px] right-3 size-24 max-sm:hidden" />
  </div>
);
