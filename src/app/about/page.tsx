import Image from "next/image";
import { getBrand } from "@/lib/brand";
import { ATMOSPHERE } from "@/lib/atmosphere";

export default async function AboutPage() {
  const brand = await getBrand();
  return (
    <div>
      <div className="relative h-[55vh] min-h-72 overflow-hidden bg-[var(--maroon-deep)]">
        <Image src={brand.craftImage || ATMOSPHERE.drape} alt="" fill className="object-cover" sizes="100vw" />
        <div className="image-veil absolute inset-0" />
        <div className="relative z-10 mx-auto flex h-full max-w-3xl flex-col justify-end px-4 pb-12 text-[var(--ivory)]">
          <p className="font-serif text-lg italic text-[var(--ivory)]">{brand.taglineEn}</p>
          <h1 className="mt-3 font-serif text-5xl">{brand.aboutTitle}</h1>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="gold-rule mb-10 max-w-xs" />
        <div className="whitespace-pre-line text-lg leading-relaxed text-[var(--muted)]">{brand.aboutBody}</div>
        <address className="mt-12 not-italic text-sm leading-relaxed">
          {brand.address}
          <br />
          {brand.supportEmail} · {brand.supportPhone}
          <br />
          GSTIN {brand.gstin}
        </address>
      </div>
    </div>
  );
}
