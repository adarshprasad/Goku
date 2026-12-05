import Link from "next/link";
import { login } from "./actions";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const callbackUrl = sp.callbackUrl?.startsWith("/") && !sp.callbackUrl.startsWith("//") ? sp.callbackUrl : "/account";

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="border border-[var(--gold)] bg-[var(--maroon-deep)] px-6 py-8 text-[var(--ivory)]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--ivory)]">Atelier</p>
        <h1 className="mt-2 font-serif text-4xl">Sign in</h1>
        <p className="mt-2 text-sm text-[var(--ivory)]/75">Use the email you were given for this atelier.</p>
      </div>
      <form action={login} className="mt-8 space-y-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <input name="email" type="email" required autoComplete="email" placeholder="Email" className="min-h-11 w-full border border-[var(--line)] px-3" />
        <input name="password" type="password" required autoComplete="current-password" placeholder="Password" className="min-h-11 w-full border border-[var(--line)] px-3" />
        {sp.error ? <p className="text-sm text-red-800">Those credentials were not accepted.</p> : null}
        <button className="min-h-12 w-full bg-[var(--maroon)] text-[var(--ivory)]">Continue</button>
      </form>
      <p className="mt-6 text-sm">
        <Link href="/checkout" className="underline">
          Continue as guest at checkout
        </Link>
      </p>
    </div>
  );
}
