import type { ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { templateLinks } from "@/config/template";
import { isDemo } from "@/lib/admin/demo";
import { LIST_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { BackToBlog, Card, Detail, Title } from "./card";

const Code = ({ children }: { children?: ReactNode }) => (
  <code className="rounded bg-selected px-[5px] py-px font-mono text-[13px] whitespace-nowrap text-text-strong">{children}</code>
);

const CODE = { code: <Code /> };

const STEPS = [
  { name: "로그인 서버 만들기", detail: "로그인을 확인해 주는 작은 서버를 Cloudflare에 만듭니다." },
  { name: "GitHub 앱 만들기", detail: "내 블로그 저장소에만 글을 올릴 수 있게 허락하고, 앱의 값을 서버에 넣습니다." },
  {
    name: "설정 파일에 적기",
    detail: "<code>blog.config.json</code>의 <code>admin</code>에 로그인 서버 주소와 Client ID를 적습니다.",
  },
];

/** 글 관리를 연결하지 않은 블로그에서 로그인 대신 나온다 */
export const ConnectScreen = () => {
  const { t } = useTranslation();
  return (
    <Card wide>
      <span className="flex size-16 items-center justify-center rounded-full bg-link/16 text-link">
        <Icon name="key" size={28} />
      </span>
      <Title>{t("글 관리를 아직 연결하지 않았습니다")}</Title>
      <Detail>
        <Trans i18nKey="연결하지 않아도 블로그는 그대로 쓸 수 있습니다. 글은 <code>_posts</code> 폴더에 파일로 쓰면 됩니다. 브라우저에서 글을 쓰고 업로드하려면 아래 순서로 연결하세요." components={CODE} />
      </Detail>
      <ol className="mb-[18px] border-b">
        {STEPS.map(({ name, detail }, index) => (
          <li key={name} className="flex gap-3.5 border-t py-3">
            <span aria-hidden="true" className="w-5 shrink-0 text-right font-mono text-sm leading-[25px] text-line-number">
              {index + 1}
            </span>
            <div className="text-sm leading-relaxed text-text-dim">
              <h2 className="text-[15px] leading-[25px] font-bold text-text-strong">{t(name)}</h2>
              <Trans i18nKey={detail} components={CODE} />
            </div>
          </li>
        ))}
      </ol>
      <a href={templateLinks.connecting} target="_blank" rel="noopener" className={cn(buttonStyle(), "mb-3.5 w-full")}>
        <Icon name="external" size={15} />
        {t("자세한 안내 보기")}
      </a>
      {isDemo ? (
        <a href={LIST_PATH} className={cn(buttonStyle("outline"), "w-full")}>
          {t("체험으로 돌아가기")}
        </a>
      ) : (
        <p className="text-[13px] leading-relaxed text-text-dim">
          <Trans i18nKey="연결하기 전에 먼저 써 보고 싶으면 내 컴퓨터에서 <code>npm run dev</code>를 실행하고 이 화면을 여세요." components={CODE} />
        </p>
      )}
      <BackToBlog />
    </Card>
  );
};
