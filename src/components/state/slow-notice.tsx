import { Button } from "@/components/ui/button";

export function SlowNotice({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
      <div
        role="status"
        className="pointer-events-auto flex animate-toast flex-col items-center gap-4 rounded-[10px] border border-field-line bg-widget px-7 pt-6 pb-[22px] shadow-[0_8px_28px_rgb(0_0_0/.3)]"
      >
        <div className="w-[250px]">
          <div aria-hidden="true" className="relative h-7 overflow-hidden border-b-2 border-guide">
            <div className="walk absolute inset-x-0 bottom-[3px]">
              <span className="block w-fit text-xl leading-none">🐢</span>
            </div>
          </div>
          <div aria-hidden="true" className="walk-trail relative -mt-0.5 h-0.5 bg-accent" />
          <p className="mt-2.5 text-center text-sm text-text-dim">
            조금 오래 걸리고 있습니다.
            <br />
            천천히, 끝까지 가져올게요.
          </p>
        </div>
        <Button variant="outline" onClick={onRetry}>
          다시 시도
        </Button>
      </div>
    </div>
  );
}
