import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Turtle } from "./turtle";

export function SlowNotice({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
      <div
        role="status"
        className="pointer-events-auto flex animate-toast flex-col items-center gap-4 rounded-[10px] border border-field-line bg-widget px-7 pt-6 pb-[22px] shadow-[0_8px_28px_rgb(0_0_0/.3)]"
      >
        <div className="w-[250px]">
          <Turtle />
          <p className="mt-2.5 text-center text-sm text-text-dim">
            {t("조금 오래 걸리고 있습니다.")}
            <br />
            {t("천천히, 끝까지 가져올게요.")}
          </p>
        </div>
        <Button variant="outline" onClick={onRetry}>
          {t("다시 시도")}
        </Button>
      </div>
    </div>
  );
}
