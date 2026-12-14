"use client";

import { useAuth } from "@clerk/nextjs";
import { bindAccountStorage } from "@/lib/session";

export function AccountScope({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, userId } = useAuth();
  if (typeof window !== "undefined" && isLoaded) {
    bindAccountStorage(isSignedIn && userId ? userId : null);
  }
  return children;
}
