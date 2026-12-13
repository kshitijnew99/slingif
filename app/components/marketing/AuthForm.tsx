"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { readPrefs, writeSession } from "@/lib/session";
import { brand } from "@/lib/brand";
import { BrandLockup } from "@/components/marketing/BrandLockup";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function enter() {
    // TODO(real-auth): this only sets a local demo flag. It is not a secure login.
    writeSession({ email: email || `demo@${brand.domain}`, signedInAt: new Date().toISOString() });
    const prefs = readPrefs();
    router.push(prefs.onboardingDone ? "/app" : "/onboarding");
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-[24px] border border-[var(--line)] bg-white p-6 shadow-soft">
      <Link href="/" className="font-display text-xl text-[var(--ink)]">
        <BrandLockup />
      </Link>
      <h1 className="mt-4 font-display text-3xl text-[var(--ink)]">{mode === "login" ? "Sign in" : "Start free"}</h1>
      <p className="mt-2 text-sm text-[var(--muted-ink)]">Demo session only. Nothing here is a real account.</p>
      <button
        type="button"
        onClick={enter}
        className="mt-5 w-full rounded-full border border-[var(--line-cool)] py-2 text-sm font-semibold text-[var(--ink)]"
      >
        Continue with Google
      </button>
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          enter();
        }}
      >
        <label className="block text-sm font-semibold">
          Email
          <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="block text-sm font-semibold">
          Password
          <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} />
        </label>
        <button type="submit" className="w-full rounded-full bg-[var(--blue)] py-2 text-sm font-semibold text-white">
          {mode === "login" ? "Sign in" : "Create demo session"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        {mode === "login" ? (
          <>
            New here? <Link href="/signup" className="font-semibold text-[var(--blue)]">Start free</Link>
          </>
        ) : (
          <>
            Already started? <Link href="/login" className="font-semibold text-[var(--blue)]">Sign in</Link>
          </>
        )}
      </p>
    </div>
  );
}
