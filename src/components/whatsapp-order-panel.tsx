"use client";

import { useState } from "react";

export function WhatsAppOrderPanel({ waUrl, text }: { waUrl: string; text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-8 text-left">
      <a
        href={waUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-12 w-full items-center justify-center bg-[var(--forest)] px-6 text-[var(--ivory)]"
      >
        Continue on WhatsApp
      </a>
      <p className="mt-4 text-sm text-[var(--muted)]">
        If the chat opens empty (or only says you are interested), paste this into WhatsApp:
      </p>
      <textarea
        readOnly
        value={text}
        rows={12}
        className="mt-2 w-full border border-[var(--line)] bg-[var(--ivory)] px-3 py-2 text-sm"
      />
      <button type="button" onClick={copy} className="mt-2 min-h-11 underline">
        {copied ? "Copied" : "Copy message"}
      </button>
    </div>
  );
}
