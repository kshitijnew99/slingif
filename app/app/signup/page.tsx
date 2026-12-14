import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import Link from "next/link";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { BrandLockup } from "@/components/marketing/BrandLockup";

export const metadata = pageMeta("Start free", `Create a ${brand.name} account.`, "/signup", false);

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[var(--canvas)] px-4 py-12">
      <Link href="/" className="font-display text-xl text-[var(--ink)]">
        <BrandLockup />
      </Link>
      <Suspense>
        <SignUp routing="hash" signInUrl="/login" fallbackRedirectUrl="/onboarding" />
      </Suspense>
    </div>
  );
}
