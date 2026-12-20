"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export function ContactForm() {
  const t = useTranslations("contactPage.form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setSentTo("");
      setError(t("errRequired"));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setSentTo("");
      setError(t("errEmail"));
      return;
    }

    setError("");
    setSentTo("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          message: cleanMessage,
          company,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? t("errFailed"));
        return;
      }

      setName("");
      setEmail("");
      setMessage("");
      setCompany("");
      setSentTo(cleanEmail);
    } catch {
      setError(t("errNetwork"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-6 rounded-[20px] border border-[var(--line)] bg-white p-5" onSubmit={submit} noValidate>
      <div className="hidden" aria-hidden="true">
        <label>
          {t("company")}
          <input tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
        </label>
      </div>
      <label className="block text-sm font-semibold text-[var(--ink)]">
        {t("name")}
        <input
          className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          maxLength={120}
          disabled={submitting}
        />
      </label>
      <label className="mt-3 block text-sm font-semibold text-[var(--ink)]">
        {t("email")}
        <input
          className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          maxLength={254}
          disabled={submitting}
        />
      </label>
      <label className="mt-3 block text-sm font-semibold text-[var(--ink)]">
        {t("message")}
        <textarea
          className="mt-1 min-h-32 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={5000}
          disabled={submitting}
        />
      </label>
      {error ? <p className="mt-3 text-sm text-red-700" role="alert">{error}</p> : null}
      {sentTo ? (
        <p className="mt-3 text-sm text-emerald-700" role="status">
          {t("sentPrefix")} {sentTo}.
        </p>
      ) : null}
      <button
        type="submit"
        disabled={submitting}
        className="mt-4 rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {submitting ? t("sending") : t("send")}
      </button>
    </form>
  );
}
