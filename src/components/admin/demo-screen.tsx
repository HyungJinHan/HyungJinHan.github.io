import { Icon } from "@/components/icons";
import { Button, buttonStyle } from "@/components/ui/button";
import { isConnected } from "@/config/admin";
import { CONNECT_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { BackToBlog, Card, Detail, Title } from "./card";

const POINTS = [
  { icon: "check", color: "text-code", text: "내 컴퓨터에 있는 글과 사진이 그대로 보입니다" },
  { icon: "check", color: "text-code", text: "글쓰기, 미리보기, 발행 화면을 모두 써 볼 수 있습니다" },
  { icon: "close", color: "text-hash", text: "발행해도 저장되지 않습니다. 파일도 GitHub도 바뀌지 않습니다" },
] as const;

/** 로컬에서 로그인 대신 나온다 */
export const DemoScreen = ({ onStart }: { onStart: () => void }) => (
  <Card>
    <span className="flex size-16 items-center justify-center rounded-full bg-syntax-number/16 text-syntax-number">
      <Icon name="pen" size={28} />
    </span>
    <Title>글 관리 체험하기</Title>
    <Detail>로컬에서 열었습니다. GitHub 로그인 없이 글 관리를 둘러볼 수 있습니다.</Detail>
    <ul className="mb-[22px] text-sm leading-relaxed">
      {POINTS.map(({ icon, color, text }) => (
        <li key={text} className="flex gap-2.5 py-[5px]">
          <Icon name={icon} size={15} className={cn("mt-1 shrink-0", color)} />
          {text}
        </li>
      ))}
    </ul>
    <div className="grid gap-2">
      <Button onClick={onStart}>체험 시작하기</Button>
      {!isConnected && (
        <a href={CONNECT_PATH} className={buttonStyle("outline")}>
          진짜로 연결하는 방법
        </a>
      )}
    </div>
    <BackToBlog />
  </Card>
);
