"use client";

import { useOffline } from "next/offline";
import { useShell } from "@/components/editor/shell-context";
import { MarkdownIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useUpdate } from "@/hooks/use-update";
import { Toast } from "./toast";

export function UpdateToast() {
  const { folders } = useShell();
  const { update, dismiss } = useUpdate(folders);
  const offline = useOffline();
  if (!update || offline) return null;
  return (
    <Toast
      icon={<MarkdownIcon size={18} />}
      title={update.message}
      description={update.detail}
      actions={
        <>
          <Button variant="outline" onClick={dismiss}>
            나중에
          </Button>
          <Button onClick={() => location.reload()}>업데이트</Button>
        </>
      }
    />
  );
}
