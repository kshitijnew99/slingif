import { auth } from "@clerk/nextjs/server";
import { OnboardingFlow } from "@/components/dashboard/OnboardingFlow";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("Onboarding", "Set targeting and sending defaults.", "/onboarding", false);

export default async function OnboardingPage() {
  await auth.protect();
  return <OnboardingFlow />;
}
