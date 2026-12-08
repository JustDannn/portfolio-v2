import { Suspense } from "react";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/cms/auth";

// Reads the session, so it streams inside <Suspense>; the shell renders first.
async function SignedInAs() {
  const { email } = await requireAdmin();
  return <span className="truncate text-xs text-muted-foreground">{email}</span>;
}

// No awaits here: the frame is static. Every page and Server Action runs
// requireAdmin() itself, and proxy.ts redirects visitors before this renders.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar
        user={
          <Suspense fallback={<Skeleton className="h-3 w-32" />}>
            <SignedInAs />
          </Suspense>
        }
      />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm text-muted-foreground">Portfolio CMS</span>
        </header>
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 md:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
