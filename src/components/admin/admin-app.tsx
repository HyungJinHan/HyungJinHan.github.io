"use client";

import { useAdmin } from "@/hooks/use-admin";
import { AdminShell } from "./admin-shell";
import { CheckingScreen, DeniedScreen, LoginScreen } from "./login-screens";
import { PostList, type KnownPost } from "./post-list";

export function AdminApp({ posts }: { posts: KnownPost[] }) {
  const { state, login, retry, logout } = useAdmin();
  switch (state.name) {
    case "starting":
      return null;
    case "login":
      return <LoginScreen onLogin={(keep) => login({ keep })} />;
    case "checking":
      return <CheckingScreen step={state.step} failed={state.failed} onRetry={retry} />;
    case "denied":
      return <DeniedScreen onLogin={() => login({ keep: false, chooseAccount: true })} />;
    case "ready": {
      // 비공개 글과 아직 배포되지 않은 글은 목록을 완성할 때 다룬다
      const published = posts.filter(({ file }) => state.files.has(file));
      return (
        <AdminShell login={state.session.login} onLogout={logout} title="글 목록" postCount={published.length}>
          <PostList posts={published} />
        </AdminShell>
      );
    }
  }
}
