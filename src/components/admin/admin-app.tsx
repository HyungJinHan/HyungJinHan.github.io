"use client";

import { useAdmin } from "@/hooks/use-admin";
import type { DeployedPost } from "@/lib/admin/posts";
import { AdminShell } from "./admin-shell";
import { CheckingScreen, DeniedScreen, LoginScreen } from "./login-screens";
import { PostList } from "./post-list";
import { PostListSkeleton } from "./post-list-skeleton";

export function AdminApp({ deployed }: { deployed: DeployedPost[] }) {
  const { state, login, retry, logout } = useAdmin(deployed);
  switch (state.name) {
    case "starting":
      return null;
    case "login":
      return <LoginScreen onLogin={(keep) => login({ keep })} />;
    case "checking":
      return <CheckingScreen step={state.step} failed={state.failed} onRetry={retry} />;
    case "denied":
      return <DeniedScreen onLogin={() => login({ keep: false, chooseAccount: true })} />;
    case "loading":
      return (
        <AdminShell login={state.session.login} onLogout={logout} title="글 목록" isLoading>
          <PostListSkeleton />
        </AdminShell>
      );
    case "ready":
      return (
        <AdminShell login={state.session.login} onLogout={logout} title="글 목록" postCount={state.posts.length}>
          <PostList posts={state.posts} />
        </AdminShell>
      );
  }
}
