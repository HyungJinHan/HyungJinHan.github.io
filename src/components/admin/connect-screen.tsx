import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { isDemo } from "@/lib/admin/demo";
import { LIST_PATH } from "@/lib/admin/route";
import { BackToBlog, Card, Detail, Title } from "./card";

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-selected px-[5px] py-px font-mono text-[13px] whitespace-nowrap text-text-strong">{children}</code>
);

const STEPS = [
  { name: "GitHub 앱 만들기", detail: "내 블로그 저장소에만 글을 올릴 수 있게 허락합니다." },
  {
    name: "로그인 서버 올리기",
    detail: (
      <>
        <Code>login-worker</Code> 폴더를 Cloudflare에 올리고 GitHub 앱의 비밀 값을 넣습니다.
      </>
    ),
  },
  {
    name: "설정 파일에 적기",
    detail: (
      <>
        <Code>src/config/admin.ts</Code>에 저장소, GitHub 앱, 로그인 서버 주소를 적고 다시 배포합니다.
      </>
    ),
  },
];

/** 글 관리를 연결하지 않은 블로그에서 로그인 대신 나온다 */
export const ConnectScreen = () => (
  <Card wide>
    <span className="flex size-16 items-center justify-center rounded-full bg-link/16 text-link">
      <Icon name="key" size={28} />
    </span>
    <Title>글 관리를 아직 연결하지 않았습니다</Title>
    <Detail>
      연결하지 않아도 블로그는 그대로 쓸 수 있습니다. 글은 <Code>_posts</Code> 폴더에 파일로 쓰면 됩니다. 브라우저에서 글을 쓰고 발행하려면 아래 순서로
      연결하세요.
    </Detail>
    <ol className="mb-[18px] border-b">
      {STEPS.map(({ name, detail }, index) => (
        <li key={name} className="flex gap-3.5 border-t py-3">
          <span aria-hidden="true" className="w-5 shrink-0 text-right font-mono text-sm leading-[25px] text-line-number">
            {index + 1}
          </span>
          <div className="text-sm leading-relaxed text-text-dim">
            <h2 className="text-[15px] leading-[25px] font-bold text-text-strong">{name}</h2>
            {detail}
          </div>
        </li>
      ))}
    </ol>
    {isDemo ? (
      <a href={LIST_PATH} className={buttonStyle("outline")}>
        체험으로 돌아가기
      </a>
    ) : (
      <p className="text-[13px] leading-relaxed text-text-dim">
        연결하기 전에 먼저 써 보고 싶으면 내 컴퓨터에서 <Code>npm run dev</Code>를 실행하고 이 화면을 여세요.
      </p>
    )}
    <BackToBlog />
  </Card>
);
