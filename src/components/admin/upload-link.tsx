import { Icon } from "@/components/icons";
import { labeledToolStyle } from "@/components/ui/button";
import { changesPath } from "@/lib/admin/route";
import { cn } from "@/lib/utils";

type UploadLinkProps = { id: string; label: string; isReady?: boolean };

/** PC 의 탭 줄 끝에서 «변경 사항» 으로 간다 */
export const UploadLink = ({ id, label, isReady = true }: UploadLinkProps) => (
  <a
    // 주소가 없는 링크는 누를 수 없다
    {...(isReady ? { href: changesPath(id) } : { role: "link", "aria-disabled": true })}
    className={cn(labeledToolStyle, "my-[3px] mr-2 ml-auto shrink-0", !isReady && "pointer-events-none opacity-45")}
  >
    <Icon name="upload" size={16} className="text-link" />
    {label}
  </a>
);
