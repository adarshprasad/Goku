"use client";

import Link from "next/link";

export default function ShopError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl">This page did not load</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">
        You are not necessarily signed out. If you were saving a drape, open Catalog and check whether it is already
        there. Then save again with one smaller photo at a time.
      </p>
      {error.digest ? <p className="mt-2 text-xs text-[var(--muted)]">Ref {error.digest}</p> : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="min-h-11 border border-[var(--line)] px-4">
          Try again
        </button>
        <Link href="/admin/products" className="inline-flex min-h-11 items-center border border-[var(--line)] px-4">
          Catalog
        </Link>
        <Link href="/login" className="inline-flex min-h-11 items-center bg-[var(--forest)] px-4 text-[var(--ivory)]">
          Sign in
        </Link>
      </div>
    </div>
  );
}
