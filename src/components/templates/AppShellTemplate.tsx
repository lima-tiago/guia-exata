import { AppSidebar } from "@/components/organisms/AppSidebar";
import type { PublicUser } from "@/domain/entities/User";

interface AppShellTemplateProps {
  user: PublicUser;
  children: React.ReactNode;
}

export function AppShellTemplate({ user, children }: AppShellTemplateProps) {
  return (
    <div className="ge-app-shell">
      <AppSidebar user={user} />
      <main className="ge-app-main">{children}</main>
    </div>
  );
}
