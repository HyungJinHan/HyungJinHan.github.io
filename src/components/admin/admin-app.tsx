"use client";

import { isConnected } from "@/config/admin";
import { useAdmin } from "@/hooks/use-admin";
import { useRoute } from "@/hooks/use-route";
import { isDemo } from "@/lib/admin/demo";
import type { DeployedPost } from "@/lib/admin/posts";
import type { Calendar } from "@/lib/archive/calendar";
import { AdminHome } from "./admin-home";
import { AdminShell } from "./admin-shell";
import { ConnectScreen } from "./connect-screen";
import { AccountStatus } from "./demo-badge";
import { DemoScreen } from "./demo-screen";
import { ExpiredDialog } from "./expired-dialog";
import { ListScreen } from "./list-screen";
import { CheckingScreen, DeniedScreen, LoginScreen } from "./login-screens";
import { PostListSkeleton } from "./post-list-skeleton";

export function AdminApp({ deployed, calendar }: { deployed: DeployedPost[]; calendar: Calendar }) {
  const { state, login, demo, retry, logout, dismissExpired, ...repository } = useAdmin(deployed);
  const { screen } = useRoute();
  if (!isConnected && screen === "connect") return <ConnectScreen />;
  switch (state.name) {
    case "starting":
      return null;
    case "login":
      if (isDemo) return <DemoScreen onStart={demo} />;
      if (!isConnected) return <ConnectScreen />;
      return <LoginScreen onLogin={(keep) => login({ keep })} />;
    case "checking":
      return <CheckingScreen step={state.step} failed={state.failed} onRetry={retry} />;
    case "denied":
      return <DeniedScreen onLogin={() => login({ keep: false, chooseAccount: true })} />;
    case "loading": {
      const account = { login: state.session.login, onLogout: logout };
      return (
        <AdminShell account={account} screen="list" status={<AccountStatus login={account.login} />} isLoading>
          <ListScreen account={account} isLoading>
            <PostListSkeleton />
          </ListScreen>
        </AdminShell>
      );
    }
    case "ready":
      return (
        <>
          <AdminHome session={state.session} content={state.content} calendar={calendar} onLogout={logout} {...repository} />
          <ExpiredDialog
            open={state.expired !== undefined}
            onLogin={() => login({ keep: state.expired?.keep ?? false })}
            onClose={dismissExpired}
          />
        </>
      );
  }
}
