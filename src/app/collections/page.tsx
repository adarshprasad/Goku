import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { withDb } from "@/lib/safe-db";

export default async function CollectionsIndex() {
  const collections = await withDb(() => prisma.collection.findMany({ orderBy: { sortOrder: "asc" } }), []);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--gold-deep)]">Weaves</p>
      <h1 className="mt-2 font-serif text-4xl">Collections</h1>
      <div className="gold-rule mt-4 max-w-xs" />
      <div className="mt-10 grid gap-8 sm:grid-cols-2 md:grid-cols-3">
        {collections.map((c) => (
          <Link key={c.id} href={`/collections/${c.slug}`}>
            <div className="gold-frame relative aspect-[4/5] overflow-hidden bg-[var(--maroon-deep)]">
              <Image src={c.image} alt="" fill className="object-cover" />
              <div className="image-veil absolute inset-0" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-[var(--ivory)]">
                <h2 className="font-serif text-2xl">{c.name}</h2>
                <p className="text-sm text-[var(--gold)]">{c.tagline}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
