import type { ReactNode } from "react";
import { isConnected } from "@/config/admin";
import type { Publishing } from "@/hooks/use-publish";
import { isDemo } from "@/lib/admin/demo";
import { CONNECT_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { BLOG } from "../admin-shell";

const STEPS = [
  { step: "save", name: "GitHub에 저장" },
  { step: "build", name: "블로그 새로 만들기" },
  { step: "site", name: "사이트에 반영" },
];

const STATUS = {
  wait: { label: "대기", color: "text-text-dim", dot: "" },
  run: { label: "진행 중", color: "text-link", dot: "animate-pulse" },
  done: isDemo ? { label: "체험", color: "text-syntax-number", dot: "bg-current" } : { label: "완료", color: "text-code", dot: "bg-current" },
  fail: { label: "실패", color: "text-hash", dot: "bg-current" },
};

const Note = ({ children }: { children: ReactNode }) => <div className="mt-3.5 text-[13px] leading-relaxed text-text-dim">{children}</div>;

type PublishStepsProps = { publishing: Publishing | null; /** 발행하는 버튼에 적힌 말 */ action: string };

export function PublishSteps({ publishing, action }: PublishStepsProps) {
  const current = !publishing ? -1 : publishing.step === "done" ? STEPS.length : STEPS.findIndex(({ step }) => step === publishing.step);
  return (
    <div aria-live="polite">
      {isDemo && <p className="mb-3 text-[13px] leading-relaxed text-syntax-number">체험입니다. 순서만 보여 주고 실제로 저장하지 않습니다.</p>}
      <ol className="flex flex-col gap-3 text-[15px] lg:gap-2.5 lg:text-sm">
        {STEPS.map(({ step, name }, index) => {
          const { label, color, dot } = STATUS[index < current ? "done" : index > current ? "wait" : publishing?.failure ? "fail" : "run"];
          return (
            <li key={step} className="flex items-center gap-3">
              <span aria-hidden="true" className={cn("size-[9px] shrink-0 rounded-full border-[1.5px] border-current", color, dot)} />
              <span className="flex-1">{name}</span>
              <span className={cn("text-[13px]", color)}>{label}</span>
            </li>
          );
        })}
      </ol>
      <Result publishing={publishing} action={action} />
    </div>
  );
}

function Result({ publishing, action }: PublishStepsProps) {
  if (!publishing) {
    return (
      <Note>
        {isDemo
          ? `${action}를 누르면 실제로 발행할 때와 같은 순서가 나옵니다.`
          : `${action}를 누르면 진행 상황이 여기에 나옵니다. 보통 몇 분 걸립니다.`}
      </Note>
    );
  }
  const { title, kind, isPrivate, step, url, failure } = publishing;
  const subject = kind === "profile" ? "정보 화면을" : `«${title}» 글을`;
  if (failure) {
    return (
      <Note>
        <span role="alert" className="text-hash">
          {failure.message}
        </span>
        {step !== "save" && " 바뀐 내용은 GitHub에 저장됐지만 블로그에는 아직 이전 내용이 나옵니다."}
        {failure.url && (
          <a href={failure.url} target="_blank" rel="noopener" className="ml-2 text-link">
            GitHub에서 까닭 보기
          </a>
        )}
      </Note>
    );
  }
  if (isDemo) return step === "done" && <DemoResult />;
  if (step !== "done") return <Note>{subject} {isPrivate ? "저장하고" : "발행하고"} 있습니다. 다른 화면으로 옮겨도 이어집니다.</Note>;
  return (
    <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 text-sm">
      {subject} {kind === "delete" ? "지웠습니다." : isPrivate ? "비공개로 저장했습니다. 블로그에는 나오지 않습니다." : "블로그에 반영했습니다."}
      {url && (
        <a {...BLOG} href={url} className="text-link">
          {kind === "profile" ? "정보 보기" : "글 보기"}
        </a>
      )}
    </div>
  );
}

const DemoResult = () => (
  <div className="mt-3.5 flex items-center gap-x-3.5 text-sm">
    <span>{isConnected ? "GitHub와 파일은 그대로입니다. 개발 서버를 껐다 켜면 목록도 원래대로 돌아옵니다." : "연결하면 이 순서로 블로그에 올라갑니다."}</span>
    {!isConnected && (
      <a href={CONNECT_PATH} className="shrink-0 text-link">
        연결하는 방법
      </a>
    )}
  </div>
);
