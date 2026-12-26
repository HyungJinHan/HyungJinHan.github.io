import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { T } from "@/components/ui/t";
import { site } from "@/config/site";
import type { HomeIntro } from "@/lib/template/home";
import { cn } from "@/lib/utils";

type CodeLineProps = { number: number; current?: boolean; children?: ReactNode };

export const CodeLine = ({ number, current, children }: CodeLineProps) => (
  <div
    data-line={number}
    data-current={current || undefined}
    className={cn("code-line min-h-[23px] font-mono text-sm leading-[23px] max-[359px]:text-[13px] sm:min-h-[25px] sm:text-base sm:leading-[25px]", current && "bg-hover")}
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

type DeclareProps = { name: string; type: string; open: string };

export const Declare = ({ name, type, open }: DeclareProps) => (
  <Mark>
    <span className="text-syntax-keyword">const</span> <span className="text-syntax-class">{name}</span>: <span className="text-syntax-function">{type}</span>
    {open === "[" && "[]"} = {open}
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

const toLines = ({ tagline, author, job }: HomeIntro) => [
  tagline && (
    <span className="text-syntax-comment">
      <Mark>{"// "}</Mark>
      {tagline}
    </span>
  ),
  <Declare key="blog" name="blog" type="Blog" open="{" />,
  <Field key="name" name="name">
    <h1 className="inline">{site.title}</h1>
  </Field>,
  <Field key="author" name="author">
    {author}
  </Field>,
  job && (
    <Field key="job" name="job">
      {job}
    </Field>
  ),
].filter(Boolean);

/** 소개 코드가 끝나고 게시글 구역을 여는 줄까지 지나, 글 목록이 시작하는 줄 */
export const POSTS_START = toLines(site).length + 5;

/** 게시글 구역을 닫는 줄. number 는 그 앞 빈 줄의 번호다 */
export const RegionEnd = ({ number }: { number: number }) => (
  <>
    <CodeLine number={number} />
    <CodeLine number={number + 1}>
      <Mark className="text-syntax-comment">{"// #endregion"}</Mark>
    </CodeLine>
  </>
);

/** 홈 첫 쪽의 소개. 이름과 직업은 글 관리의 정보에서 고친다. lens 는 코드 위에 작게 붙는 줄이다 */
export const HomeCode = ({ lens, intro = site }: { lens: ReactNode; intro?: HomeIntro }) => {
  const lines = toLines(intro);
  return (
    <div className="relative">
      <div className="flex h-6 items-center whitespace-nowrap pl-10 text-[13px] text-text-dim sm:pl-13">{lens}</div>
      <div className="sm:pr-30">
        {lines.map((line, index) => (
          <CodeLine key={index} number={index + 1}>
            {line}
          </CodeLine>
        ))}
      </div>
      <CodeLine number={lines.length + 1} current>
        <Mark>
          {"};"}
          <span className="ml-0.5 inline-block h-[1.1em] w-[.55em] animate-cursor bg-text align-text-bottom" />
        </Mark>
      </CodeLine>
      <CodeLine number={lines.length + 2} />
      <CodeLine number={lines.length + 3}>
        <Mark className="block overflow-hidden whitespace-nowrap text-syntax-comment">
          {"// #region "}
          <T k="게시글" /> {"-".repeat(200)}
        </Mark>
      </CodeLine>
      <CodeLine number={lines.length + 4} />
      {site.avatar && <Avatar className="absolute top-[34px] right-3 size-24 border border-field-line max-sm:hidden" />}
    </div>
  );
};
