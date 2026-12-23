import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/admin-app";
import { admin, adminPolicy } from "@/config/admin";
import { getDeployedPosts } from "@/lib/admin/deployed";
import { getCalendar } from "@/lib/posts/categories";

export const metadata: Metadata = {
  title: admin.title,
  robots: { index: false, follow: false },
  referrer: "no-referrer", // 로그인하고 돌아온 주소에는 확인 코드가 붙어 있다
};

export default function AdminPage() {
  return (
    <>
      {/* 개발 모드는 eval 을 써서 막히므로 배포할 때만 넣는다 */}
      {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={adminPolicy} />}
      <AdminApp deployed={getDeployedPosts()} calendar={getCalendar()} />
    </>
  );
}
