"use client";

import { isConnected } from "@/config/admin";
import { useAdmin } from "@/hooks/use-admin";
import { useAdminSide } from "@/hooks/use-admin-side";
import { useRoute } from "@/hooks/use-route";
import { isDemo } from "@/lib/admin/demo";
import type { DeployedPost } from "@/lib/admin/posts";
import type { Calendar } from "@/lib/archive/calendar";
import type { VersionInfo } from "@/lib/template/versions";
import { AdminHome } from "./admin-home";
import { AdminShell } from "./admin-shell";
import { ChangesSkeleton } from "./changes/changes-skeleton";
import { ConnectScreen } from "./connect-screen";
import { AccountStatus } from "./demo-badge";
import { DemoScreen } from "./demo-screen";
import { PostSidebarSkeleton } from "./editor/post-sidebar-skeleton";
import { ExpiredDialog } from "./expired-dialog";
import { ListScreen } from "./list-screen";
import { CheckingScreen, DeniedScreen, LoginScreen } from "./login-screens";
import { TemplateNews } from "./news/template-news";
import { PostListSkeleton } from "./post-list-skeleton";

type AdminAppProps = { deployed: DeployedPost[]; calendar: Calendar; /** 쓰고 있는 템플릿 버전 */ installed: VersionInfo };

export function AdminApp({ deployed, calendar, installed }: AdminAppProps) {
  const admin = useAdmin(deployed);
  const { screen } = useRoute();
  const isReady = admin.state.name === "ready";
  return (
    <TemplateNews installed={installed} canNotify={isReady && screen === "list"} canOpenNotes={isReady && ["list", "changes", "commit"].includes(screen)}>
      <AdminScreen {...admin} screen={screen} calendar={calendar} />
    </TemplateNews>
  );
}

type AdminScreenProps = ReturnType<typeof useAdmin> & { screen: ReturnType<typeof useRoute>["screen"]; calendar: Calendar };

function AdminScreen({ screen, calendar, state, login, demo, retry, logout, dismissExpired, ...repository }: AdminScreenProps) {
  const { side } = useAdminSide();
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
          {side === "files" && <PostSidebarSkeleton />}
          {side === "changes" && <ChangesSkeleton />}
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
