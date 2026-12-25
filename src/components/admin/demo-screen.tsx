import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Button, buttonStyle } from "@/components/ui/button";
import { isConnected } from "@/config/admin";
import { templateLinks } from "@/config/template";
import { isSiteDemo } from "@/lib/admin/demo";
import { CONNECT_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { BackToBlog, Card, Detail, Title } from "./card";

const POINTS = [
  { icon: "check", color: "text-code", text: isSiteDemo ? "이 사이트의 사용법 글과 사진으로 써 봅니다" : "내 컴퓨터에 있는 글과 사진이 그대로 보입니다" },
  { icon: "check", color: "text-code", text: "글쓰기, 미리보기, 업로드 화면을 모두 써 볼 수 있습니다" },
  { icon: "close", color: "text-hash", text: isSiteDemo ? "업로드해도 이 사이트는 바뀌지 않습니다. 쓰던 글은 이 브라우저에만 남고, 업로드한 것은 새로 고치면 사라집니다" : "업로드해도 저장되지 않습니다. 파일도 GitHub도 바뀌지 않습니다" },
] as const;

/** 로컬과 템플릿을 설명하는 사이트에서 로그인 대신 나온다 */
export const DemoScreen = ({ onStart }: { onStart: () => void }) => {
  const { t } = useTranslation();
  return (
    <Card>
      <span className="flex size-16 items-center justify-center rounded-full bg-syntax-number/16 text-syntax-number">
        <Icon name="pen" size={28} />
      </span>
      <Title>{t("글 관리 체험하기")}</Title>
      <Detail>{isSiteDemo ? t("이 템플릿으로 블로그를 만들면 쓰게 될 화면입니다. 로그인하지 않고 바로 써 볼 수 있습니다.") : t("로컬에서 열었습니다. GitHub 로그인 없이 글 관리를 둘러볼 수 있습니다.")}</Detail>
      <ul className="mb-[22px] text-sm leading-relaxed">
        {POINTS.map(({ icon, color, text }) => (
          <li key={text} className="flex gap-2.5 py-[5px]">
            <Icon name={icon} size={15} className={cn("mt-1 shrink-0", color)} />
            {t(text)}
          </li>
        ))}
      </ul>
      <div className="grid gap-2">
        <Button onClick={onStart}>{t("체험 시작하기")}</Button>
        {isSiteDemo ? (
          <a href={templateLinks.starting} className={buttonStyle("outline")}>
            {t("내 블로그 만들기")}
          </a>
        ) : (
          !isConnected && (
            <a href={CONNECT_PATH} className={buttonStyle("outline")}>
              {t("진짜로 연결하는 방법")}
            </a>
          )
        )}
      </div>
      <BackToBlog />
    </Card>
  );
};
