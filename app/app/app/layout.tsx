import { auth } from "@clerk/nextjs/server";
import { AppShell } from "@/components/dashboard/AppShell";

export const metadata = {
  title: "Workspace",
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await auth.protect();
  return <AppShell>{children}</AppShell>;
}
