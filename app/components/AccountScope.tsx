"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { bindAccountStorage } from "@/lib/session";
import { loadWorkspace } from "@/lib/workspace-sync";

const WorkspaceReadyContext = createContext(false);

export function useWorkspaceReady() {
  return useContext(WorkspaceReadyContext);
}

export function AccountScope({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const [readyFor, setReadyFor] = useState<string | null>(null);

  if (typeof window !== "undefined" && isLoaded) {
    bindAccountStorage(isSignedIn && userId ? userId : null);
  }

  useEffect(() => {
    if (!isLoaded) return;
    bindAccountStorage(isSignedIn && userId ? userId : null);
    if (!isSignedIn || !userId) {
      setReadyFor(null);
      return;
    }
    let cancelled = false;
    loadWorkspace()
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setReadyFor(userId);
      });
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, userId]);

  const ready = Boolean(isLoaded && (!isSignedIn || (userId && readyFor === userId)));

  return <WorkspaceReadyContext.Provider value={ready}>{children}</WorkspaceReadyContext.Provider>;
}
