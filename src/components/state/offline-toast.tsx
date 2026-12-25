"use client";

import { useOffline } from "next/offline";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Toast } from "./toast";

/** Next.js 는 몇 초마다 연결을 확인하고, online 이벤트를 받으면 바로 확인한다 */
const checkNow = () => window.dispatchEvent(new Event("online"));

export function OfflineToast() {
  const { t } = useTranslation();
  if (!useOffline()) return null;
  return (
    <Toast
      icon={<Icon name="offline" size={20} className="text-hash" />}
      title={t("인터넷 연결이 끊겼습니다")}
      description={t("지금 보던 글은 그대로 읽을 수 있습니다. 다시 연결되면 알아서 사라집니다.")}
      actions={
        <Button variant="outline" onClick={checkNow}>
          {t("다시 연결")}
        </Button>
      }
    />
  );
}
