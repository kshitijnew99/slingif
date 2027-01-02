import { auth } from "@clerk/nextjs/server";
import { OnboardingFlow } from "@/components/dashboard/OnboardingFlow";
import { pageMeta } from "@/lib/page-meta";

export async function generateMetadata() {
  const { userId } = await auth();
  const base = pageMeta("Onboarding", "Set targeting and sending defaults.", "/onboarding", false);
  // auth.protect() triggers notFound() when signed out, which injects its own <meta name="robots" content="noindex"/>.
  return userId ? base : { ...base, robots: undefined };
}

export default async function OnboardingPage() {
  await auth.protect();
  return <OnboardingFlow />;
}
