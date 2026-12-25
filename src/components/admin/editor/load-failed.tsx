import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";

export const LoadFailed = ({ title, message, onRetry }: { title?: string; message: string; onRetry: () => void }) => {
  const { t } = useTranslation();
  return (
    <div role="alert" className="m-auto max-w-[480px] px-5 text-center">
      <p className="text-lg font-medium text-heading">{title ?? t("글을 불러오지 못했습니다")}</p>
      <p className="mt-1.5 mb-5 text-[15px] leading-relaxed whitespace-pre-line text-text-dim">{message}</p>
      <div className="flex justify-center">
        <Button onClick={onRetry}>
          <Icon name="sync" size={15} />
          {t("다시 시도")}
        </Button>
      </div>
    </div>
  );
};
