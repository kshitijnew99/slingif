import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import Link from "next/link";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { BrandLockup } from "@/components/marketing/BrandLockup";

export const metadata = pageMeta("Sign in", `Sign in to ${brand.name}.`, "/login", false);

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[var(--canvas)] px-4 py-12">
      <Link href="/" className="font-display text-xl text-[var(--ink)]">
        <BrandLockup />
      </Link>
      <Suspense>
        <SignIn routing="hash" signUpUrl="/signup" fallbackRedirectUrl="/app" />
      </Suspense>
    </div>
  );
}
