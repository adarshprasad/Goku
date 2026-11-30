import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";
import { getBrand } from "@/lib/brand";
import { waLink } from "@/lib/utils";
import { ATMOSPHERE } from "@/lib/atmosphere";
import { withDb } from "@/lib/safe-db";

export default async function HomePage() {
  const [brand, featured, collections, posts, banners] = await Promise.all([
    getBrand(),
    withDb(
      () =>
        prisma.product.findMany({
          where: { featured: true, published: true },
          include: { images: { orderBy: { sortOrder: "asc" } } },
          take: 8,
        }),
      [],
    ),
    withDb(() => prisma.collection.findMany({ orderBy: { sortOrder: "asc" } }), []),
    withDb(() => prisma.journalPost.findMany({ orderBy: { publishedAt: "desc" }, take: 3 }), []),
    withDb(() => prisma.banner.findMany({ where: { active: true }, orderBy: { sort: "asc" } }), []),
  ]);

  const heroSrc = banners[0]?.image || brand.craftImage || ATMOSPHERE.hero;

  return (
    <div>
      <section className="relative min-h-[92vh] overflow-hidden bg-[var(--maroon-deep)] text-[var(--ivory)]">
        <Image src={heroSrc} alt="" fill priority className="object-cover" sizes="100vw" />
        <div className="image-veil absolute inset-0" />
        <div className="relative mx-auto flex min-h-[92vh] max-w-6xl flex-col justify-end px-4 pb-32 pt-20 md:pb-20">
          <div className="gold-rule mb-8 max-w-xs" />
          <p className="font-serif text-lg italic text-[var(--ivory)] md:text-xl">{brand.taglineEn}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-6xl leading-[1.05] md:text-8xl">{brand.name}</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--ivory)]/80 md:text-lg">{brand.heroSubtitle}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href={brand.heroCtaHref}
              className="inline-flex min-h-12 items-center bg-[var(--gold)] px-7 text-[var(--maroon-deep)]"
            >
              {brand.heroCta}
            </Link>
            <Link
              href={brand.heroSecondaryHref}
              className="inline-flex min-h-12 items-center border border-[var(--gold)] px-7 text-[var(--ivory)]"
            >
              {brand.heroSecondary}
            </Link>
          </div>
        </div>
      </section>

      <section className="relative">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--muted)]">{brand.shopByLabel}</p>
          <div className="gold-rule mt-4 max-w-xs" />
          <div className="mt-10 flex gap-6 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible">
            {collections.map((c) => (
              <Link key={c.id} href={`/collections/${c.slug}`} className="min-w-[240px] shrink-0">
                <div className="gold-frame relative aspect-[4/5] overflow-hidden bg-[var(--maroon-deep)]">
                  <Image src={c.image} alt="" fill className="object-cover transition duration-700 hover:scale-105" sizes="33vw" />
                  <div className="image-veil absolute inset-0" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-[var(--ivory)]">
                    <h2 className="font-serif text-3xl">{c.name}</h2>
                    <p className="mt-1 text-sm text-[var(--ivory)]">{c.tagline}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-3xl">{brand.bestsellersTitle}</h2>
          <Link href="/shop" className="text-sm text-[var(--maroon)] underline decoration-[var(--gold)] underline-offset-4">
            All drapes
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-8">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="relative my-16 min-h-[70vh] overflow-hidden bg-[var(--maroon-deep)] text-[var(--ivory)]">
        <Image src={brand.craftImage || ATMOSPHERE.drape} alt="" fill className="object-cover" sizes="100vw" />
        <div className="image-veil absolute inset-0" />
        <div className="relative mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-end px-4 py-16 md:w-1/2 md:ml-auto">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--ivory)]">Craft</p>
          <h2 className="mt-3 font-serif text-4xl md:text-5xl">{brand.craftTitle}</h2>
          <p className="mt-5 whitespace-pre-line text-[var(--ivory)]/80 leading-relaxed">{brand.craftBody}</p>
          <Link
            href="/about"
            className="mt-8 inline-flex min-h-11 items-center text-[var(--ivory)] underline decoration-[var(--gold)] underline-offset-4"
          >
            Meet the atelier
          </Link>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-serif text-3xl">{brand.journalHomeTitle}</h2>
          <div className="gold-rule mt-4 max-w-xs" />
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.id} href={`/journal/${p.slug}`} className="group">
                <div className="gold-frame relative aspect-[16/10] overflow-hidden bg-[var(--maroon-deep)]">
                  <Image src={p.image} alt="" fill className="object-cover transition duration-700 group-hover:scale-105" sizes="33vw" />
                  <div className="image-veil absolute inset-0" />
                  <h3 className="absolute inset-x-0 bottom-0 p-4 font-serif text-xl text-[var(--ivory)]">{p.title}</h3>
                </div>
                <p className="mt-3 text-sm text-[var(--muted)]">{p.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--maroon-deep)] py-20 text-[var(--ivory)]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-4">
          {[
            [brand.promise1Title, brand.promise1Body],
            [brand.promise2Title, brand.promise2Body || `HSN on every silk. GSTIN ${brand.gstin}.`],
            [brand.promise3Title, brand.promise3Body || brand.shippingIndia],
            [brand.promise4Title, brand.promise4Body],
          ].map(([t, d]) => (
            <div key={t} className="border border-[var(--gold)]/40 p-6">
              <h3 className="font-serif text-xl text-[var(--ivory)]">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ivory)]/75">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="py-12 text-center text-sm">
        <a
          href={waLink("I would like a draping appointment.", brand.whatsapp)}
          className="text-[var(--maroon)] underline decoration-[var(--gold)] underline-offset-4"
        >
          {brand.drapingCta}
        </a>
      </p>
    </div>
  );
}
