import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductEditor } from "../product-form";
import { deleteProduct } from "../actions";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; photoWarn?: string }>;
}) {
  const { id } = await params;
  const notice = await searchParams;
  const [product, collections] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { sortOrder: "asc" } }, collections: true },
    }),
    prisma.collection.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-serif text-4xl">Edit drape</h1>
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={product.id} />
          <button type="submit" className="text-sm underline">
            Remove
          </button>
        </form>
      </div>
      {notice.saved ? (
        <p role="status" className="mt-4 border border-[var(--line)] bg-[var(--ivory-2)] px-4 py-3 text-sm">
          Drape saved.
          {notice.photoWarn
            ? " Some photos were skipped (use JPEG/PNG/WebP/GIF, 8 MB or smaller, up to 8 per field)."
            : " Photos already on this drape stay unless you queued new ones."}
        </p>
      ) : null}
      <ProductEditor
        collections={collections}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          type: product.type,
          description: product.description,
          craftStory: product.craftStory,
          artisanNote: product.artisanNote ?? "",
          giTag: product.giTag ?? "",
          pricePaise: product.pricePaise,
          mrpPaise: product.mrpPaise,
          hsn: product.hsn,
          weave: product.weave,
          fabric: product.fabric,
          work: product.work,
          occasion: product.occasion,
          color: product.color,
          motif: product.motif ?? "",
          border: product.border ?? "",
          pallu: product.pallu ?? "",
          lengthMeters: product.lengthMeters,
          blousePiece: product.blousePiece,
          weightFeel: product.weightFeel,
          care: product.care,
          featured: product.featured,
          published: product.published,
          madeToOrder: product.madeToOrder,
          variants: [...product.variants]
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((v) => ({
              id: v.id,
              color: v.color || v.name,
              hex: v.hex || "#284232",
              sku: v.sku,
              stock: v.stock,
              images: product.images.filter((img) => img.variantId === v.id).map((img) => ({ id: img.id, url: img.url })),
            })),
          collectionIds: product.collections.map((c) => c.collectionId),
          images: product.images,
        }}
      />
    </div>
  );
}
