"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { saveProduct, uploadProductPhoto, deleteProductImage } from "./actions";
import { ColorVariantEditor, type ColorRow, type ColorVariantEditorHandle } from "@/components/color-variant-editor";
import { PhotoField } from "@/components/photo-field";
import { compressImageFile } from "@/lib/compress-image";
import { serializeVariants } from "@/lib/variants-form";

type CollectionOpt = { id: string; name: string };

export type ProductEditorValue = {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  type: string;
  description: string;
  craftStory: string;
  artisanNote: string;
  giTag: string;
  pricePaise: number;
  mrpPaise: number;
  hsn: string;
  weave: string;
  fabric: string;
  work: string;
  occasion: string;
  color: string;
  motif: string;
  border: string;
  pallu: string;
  lengthMeters: number;
  blousePiece: boolean;
  weightFeel: string;
  care: string;
  featured: boolean;
  published: boolean;
  madeToOrder: boolean;
  variants: ColorRow[];
  collectionIds: string[];
  images: { id: string; url: string; alt: string; variantId?: string | null }[];
};

const empty: ProductEditorValue = {
  name: "",
  slug: "",
  sku: "",
  type: "Saree",
  description: "",
  craftStory: "",
  artisanNote: "",
  giTag: "",
  pricePaise: 0,
  mrpPaise: 0,
  hsn: "6211",
  weave: "Kanjivaram",
  fabric: "Silk",
  work: "Zari",
  occasion: "Wedding",
  color: "",
  motif: "",
  border: "",
  pallu: "",
  lengthMeters: 6.2,
  blousePiece: true,
  weightFeel: "Medium",
  care: "Dry clean only",
  featured: false,
  published: true,
  madeToOrder: false,
  variants: [{ id: "", color: "", hex: "#284232", sku: "", stock: 1 }],
  collectionIds: [],
  images: [],
};

function Inp({
  name,
  label,
  defaultValue,
  type = "text",
  textarea,
  step,
  min,
  max,
}: {
  name: string;
  label: string;
  defaultValue?: string | number;
  type?: string;
  textarea?: boolean;
  step?: string;
  min?: string;
  max?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">{label}</span>
      {textarea ? (
        <textarea name={name} rows={4} defaultValue={defaultValue} className="mt-2 w-full border border-[var(--line)] bg-[var(--ivory)] px-3 py-2" />
      ) : (
        <input
          name={name}
          type={type}
          defaultValue={defaultValue}
          step={step}
          min={min}
          max={max}
          className="mt-2 min-h-11 w-full border border-[var(--line)] bg-[var(--ivory)] px-3"
        />
      )}
    </label>
  );
}

function SaveButton({ pending, label }: { pending: boolean; label: string }) {
  return (
    <button type="submit" disabled={pending} className="min-h-12 bg-[var(--forest)] px-8 text-[var(--ivory)] disabled:opacity-60">
      {pending ? label : "Save drape"}
    </button>
  );
}

function RemovePhotoButton({ imageId, productId }: { imageId: string; productId: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        const fd = new FormData();
        fd.set("imageId", imageId);
        fd.set("productId", productId);
        start(() => deleteProductImage(fd));
      }}
      className="text-xs underline disabled:opacity-60"
    >
      {pending ? "Removing…" : "Remove photo"}
    </button>
  );
}

export function ProductEditor({
  product,
  collections,
}: {
  product?: ProductEditorValue;
  collections: CollectionOpt[];
}) {
  const p = product ?? empty;
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [progress, setProgress] = useState("Saving drape…");
  const [imageAssign, setImageAssign] = useState<Record<string, string>>(() =>
    Object.fromEntries(p.images.map((img) => [img.id, img.variantId ?? ""])),
  );
  const colorsRef = useRef<ColorVariantEditorHandle>(null);
  const [sharedPhotos, setSharedPhotos] = useState<File[]>([]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    setProgress("Saving drape…");
    try {
      const form = e.currentTarget;
      const raw = new FormData(form);
      const meta = new FormData();
      for (const [key, value] of raw.entries()) {
        if (value instanceof File) continue;
        meta.append(key, value);
      }
      const payload = colorsRef.current?.getPayload();
      const liveRows = payload?.rows ?? [];
      if (liveRows.length) meta.set("variantsJson", serializeVariants(liveRows));
      const saved = await saveProduct(null, meta);
      if (saved?.error || !saved?.id) {
        setError(saved?.error || "Could not save this drape.");
        return;
      }
      const variantIds = saved.variantIds ?? [];
      if (liveRows.length && variantIds.length < liveRows.length) {
        setError(`Saved ${variantIds.length} colour(s) but the form has ${liveRows.length}. Save again.`);
        return;
      }
      let photoWarn = false;
      const jobs: { variantId: string | null; file: File }[] = [];
      for (const file of sharedPhotos) jobs.push({ variantId: null, file });
      for (const item of payload?.photos ?? []) {
        const variantId = variantIds[item.index];
        if (!variantId) {
          photoWarn = true;
          continue;
        }
        for (const file of item.files) jobs.push({ variantId, file });
      }
      for (let i = 0; i < jobs.length; i++) {
        setProgress(`Uploading photo ${i + 1} of ${jobs.length}…`);
        const compressed = await compressImageFile(jobs[i].file);
        const photo = new FormData();
        photo.set("productId", saved.id);
        const colourId = jobs[i].variantId;
        photo.set("field", colourId ? "colour" : "photos");
        if (colourId) photo.set("variantId", colourId);
        photo.set("file", compressed);
        const up = await uploadProductPhoto(photo);
        if (up.error) photoWarn = true;
      }
      const q = new URLSearchParams({ saved: "1" });
      if (photoWarn) q.set("photoWarn", "1");
      router.push(`/admin/products/${saved.id}?${q.toString()}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error && /unexpected response/i.test(err.message)
          ? "The save was blocked before it reached the shop (too many colour fields). Pull the latest code and save again — colours now go as one list, so 11+ is fine."
          : err instanceof Error
            ? err.message
            : "The save did not finish. Open Catalog — the drape may already be there. If not, save again with one smaller photo.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      {p.id ? <input type="hidden" name="id" value={p.id} /> : null}
      {error ? (
        <p role="alert" className="border border-[var(--forest)] bg-[var(--ivory-2)] px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2">
        <Inp name="name" label="Name" defaultValue={p.name} />
        <Inp name="sku" label="Base SKU" defaultValue={p.sku} />
        <Inp name="slug" label="URL slug (blank = from name)" defaultValue={p.slug} />
        <Inp name="type" label="Type" defaultValue={p.type} />
        <Inp name="price" label="Price ₹" type="number" defaultValue={Math.round(p.pricePaise / 100) || ""} />
        <Inp name="mrp" label="MRP ₹" type="number" defaultValue={Math.round(p.mrpPaise / 100) || ""} />
        <Inp name="hsn" label="HSN" defaultValue={p.hsn} />
        <Inp name="weave" label="Weave" defaultValue={p.weave} />
        <Inp name="fabric" label="Fabric" defaultValue={p.fabric} />
        <Inp name="work" label="Work" defaultValue={p.work} />
        <Inp name="occasion" label="Occasion" defaultValue={p.occasion} />
        <Inp name="weightFeel" label="Weight" defaultValue={p.weightFeel} />
        <Inp name="lengthMeters" label="Length (m)" type="number" step="0.1" min="0" max="12" defaultValue={p.lengthMeters} />
        <Inp name="care" label="Care" defaultValue={p.care} />
      </div>
      <Inp name="description" label="Description" defaultValue={p.description} textarea />
      <Inp name="craftStory" label="Craft story" defaultValue={p.craftStory} textarea />
      <div className="grid gap-5 md:grid-cols-2">
        <Inp name="artisanNote" label="Artisan note" defaultValue={p.artisanNote} />
        <Inp name="giTag" label="GI tag" defaultValue={p.giTag} />
        <Inp name="motif" label="Motif" defaultValue={p.motif} />
        <Inp name="border" label="Border" defaultValue={p.border} />
        <Inp name="pallu" label="Pallu" defaultValue={p.pallu} />
      </div>
      <ColorVariantEditor ref={colorsRef} variants={p.variants} />
      <fieldset>
        <legend className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">Collections</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {collections.map((c) => (
            <label key={c.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="collectionId" value={c.id} defaultChecked={p.collectionIds.includes(c.id)} />
              {c.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="published" defaultChecked={p.published} /> Live
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={p.featured} /> Bestseller
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="blousePiece" defaultChecked={p.blousePiece} /> Blouse piece
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="madeToOrder" defaultChecked={p.madeToOrder} /> Made to order
        </label>
      </div>
      {p.images.length ? (
        <div className="grid grid-cols-3 gap-3 md:grid-cols-4">
          <input type="hidden" name="imageVariantsJson" value={JSON.stringify(imageAssign)} />
          {p.images.map((img) => (
            <div key={img.id} className="border border-[var(--line)] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.alt} className="aspect-[3/4] w-full object-cover" />
              <label className="mt-2 block text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Shown for
                <select
                  value={imageAssign[img.id] ?? ""}
                  onChange={(e) => setImageAssign((prev) => ({ ...prev, [img.id]: e.target.value }))}
                  className="mt-1 min-h-9 w-full border border-[var(--line)] bg-[var(--ivory)] px-1 text-sm normal-case tracking-normal"
                >
                  <option value="">All colours</option>
                  {p.variants.filter((v) => v.id).map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.color || "Colour"}
                    </option>
                  ))}
                </select>
              </label>
              {p.id ? <RemovePhotoButton imageId={img.id} productId={p.id} /> : null}
            </div>
          ))}
        </div>
      ) : null}
      <PhotoField
        label="Shared photographs (all colours)"
        hint="Leave empty when adding a photo for one new colour. A photo here shows for every colour that does not have its own photos."
        onFiles={setSharedPhotos}
      />
      <SaveButton pending={pending} label={progress} />
    </form>
  );
}
