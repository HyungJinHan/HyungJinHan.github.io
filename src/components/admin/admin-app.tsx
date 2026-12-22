"use client";

import { useAdmin } from "@/hooks/use-admin";
import type { DeployedPost } from "@/lib/admin/posts";
import { AdminHome } from "./admin-home";
import { AdminShell } from "./admin-shell";
import { ExpiredDialog } from "./expired-dialog";
import { ListScreen } from "./list-screen";
import { CheckingScreen, DeniedScreen, LoginScreen } from "./login-screens";
import { PostListSkeleton } from "./post-list-skeleton";

export function AdminApp({ deployed }: { deployed: DeployedPost[] }) {
  const { state, login, retry, logout, dismissExpired, ...repository } = useAdmin(deployed);
  switch (state.name) {
    case "starting":
      return null;
    case "login":
      return <LoginScreen onLogin={(keep) => login({ keep })} />;
    case "checking":
      return <CheckingScreen step={state.step} failed={state.failed} onRetry={retry} />;
    case "denied":
      return <DeniedScreen onLogin={() => login({ keep: false, chooseAccount: true })} />;
    case "loading": {
      const account = { login: state.session.login, onLogout: logout };
      return (
        <AdminShell account={account} screen="list" status={<span>{account.login} 로그인됨</span>} isLoading>
          <ListScreen account={account} isLoading>
            <PostListSkeleton />
          </ListScreen>
        </AdminShell>
      );
    }
    case "ready":
      return (
        <>
          <AdminHome session={state.session} content={state.content} onLogout={logout} {...repository} />
          <ExpiredDialog
            open={state.expired !== undefined}
            onLogin={() => login({ keep: state.expired?.keep ?? false })}
            onClose={dismissExpired}
          />
        </>
      );
  }
}
