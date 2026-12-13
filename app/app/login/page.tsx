import { AuthForm } from "@/components/marketing/AuthForm";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";

export const metadata = pageMeta("Sign in", `Demo sign in for ${brand.name}.`, "/login", false);

export default function LoginPage() {
  return (
    <div
      className="flex min-h-screen items-center bg-[var(--canvas)] px-4 py-12"
    >
      <AuthForm mode="login" />
    </div>
  );
}
