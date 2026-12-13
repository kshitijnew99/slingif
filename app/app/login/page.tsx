import { AuthForm } from "@/components/marketing/AuthForm";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";

export const metadata = pageMeta("Sign in", `Demo sign in for ${brand.name}.`, "/login", false);

export default function LoginPage() {
  return (
    <div
      className="flex min-h-screen items-center bg-[var(--canvas)] bg-cover bg-center px-4 py-12"
      style={{ backgroundImage: `linear-gradient(rgba(247,247,247,0.78), rgba(247,247,247,0.78)), url(${brand.cloudBand})` }}
    >
      <AuthForm mode="login" />
    </div>
  );
}
