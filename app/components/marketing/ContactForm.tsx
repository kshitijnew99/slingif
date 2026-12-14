"use client";

import { useState } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setReady(false);
      setError("Name, email, and message are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setReady(false);
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setReady(true);
  }

  return (
    <form className="mt-6 rounded-[20px] border border-[var(--line)] bg-white p-5" onSubmit={submit} noValidate>
      <label className="block text-sm font-semibold text-[var(--ink)]">
        Name
        <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </label>
      <label className="mt-3 block text-sm font-semibold text-[var(--ink)]">
        Email
        <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </label>
      <label className="mt-3 block text-sm font-semibold text-[var(--ink)]">
        Message
        <textarea className="mt-1 min-h-32 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      {error ? <p className="mt-3 text-sm text-red-700" role="alert">{error}</p> : null}
      {ready ? <p className="mt-3 text-sm text-[var(--body)]">Your message is ready. This page does not send it, because a public contact address is not published yet.</p> : null}
      <button type="submit" className="mt-4 rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
        Prepare message
      </button>
    </form>
  );
}
