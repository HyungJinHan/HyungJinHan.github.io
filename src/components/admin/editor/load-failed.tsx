import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";

export const LoadFailed = ({ what = "글을", message, onRetry }: { what?: string; message: string; onRetry: () => void }) => (
  <div role="alert" className="m-auto max-w-[480px] px-5 text-center">
    <p className="text-lg font-medium text-heading">{what} 불러오지 못했습니다</p>
    <p className="mt-1.5 mb-5 text-[15px] leading-relaxed whitespace-pre-line text-text-dim">{message}</p>
    <div className="flex justify-center">
      <Button onClick={onRetry}>
        <Icon name="sync" size={15} />
        다시 시도
      </Button>
    </div>
  </div>
);
