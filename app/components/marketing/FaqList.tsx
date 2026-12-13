"use client";

import { useState } from "react";
import { HOME_FAQ } from "@/lib/faq";

export function FaqList() {
  const [open, setOpen] = useState(0);
  return (
    <div className="space-y-2">
      {HOME_FAQ.map((item, i) => {
        const expanded = open === i;
        return (
          <div key={item.q} className="rounded-2xl border border-[var(--line)] bg-white">
            <button
              type="button"
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[var(--ink)]"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? -1 : i)}
            >
              {item.q}
              <span aria-hidden="true">{expanded ? "–" : "+"}</span>
            </button>
            {expanded && <p className="px-4 pb-4 text-sm leading-relaxed text-[var(--body)]">{item.a}</p>}
          </div>
        );
      })}
    </div>
  );
}
