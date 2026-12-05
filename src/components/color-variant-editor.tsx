"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { swatchHex } from "@/lib/colors";
import { PhotoField } from "@/components/photo-field";
import { serializeVariants, type VariantDraft } from "@/lib/variants-form";

export type ColorRow = {
  id: string;
  color: string;
  hex: string;
  sku: string;
  stock: number;
  images?: { id: string; url: string }[];
  uid?: string;
};

export type ColorUpload = { index: number; files: File[] };

export type ColorVariantEditorHandle = {
  getPayload: () => { rows: VariantDraft[]; photos: ColorUpload[] };
};

function newUid() {
  return `row-${Math.random().toString(36).slice(2, 10)}`;
}

export const ColorVariantEditor = forwardRef<ColorVariantEditorHandle, { variants: ColorRow[] }>(
  function ColorVariantEditor({ variants }, ref) {
    const [rows, setRows] = useState<ColorRow[]>(
      variants.length
        ? variants.map((v) => ({ ...v, uid: v.id || newUid() }))
        : [{ id: "", color: "", hex: "#284232", sku: "", stock: 1, uid: newUid() }],
    );
    const [photosByUid, setPhotosByUid] = useState<Record<string, File[]>>({});
    const rowsRef = useRef(rows);
    const photosRef = useRef(photosByUid);
    rowsRef.current = rows;
    photosRef.current = photosByUid;

    useImperativeHandle(
      ref,
      () => ({
        getPayload: () => {
          const current = rowsRef.current;
          return {
            rows: current.map(({ id, color, hex, sku, stock }) => ({ id, color, hex, sku, stock })),
            photos: current
              .map((row, index) => ({ index, files: photosRef.current[row.uid || ""] ?? [] }))
              .filter((p) => p.files.length > 0),
          };
        },
      }),
      [],
    );

    function addRow() {
      setRows((r) => [...r, { id: "", color: "", hex: "#284232", sku: "", stock: 1, uid: newUid() }]);
    }

    function removeRow(index: number) {
      setRows((r) => (r.length === 1 ? r : r.filter((_, i) => i !== index)));
    }

    return (
      <fieldset className="space-y-3 border border-[var(--line)] p-4">
        <legend className="px-1 text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">Colour inventory</legend>
        <p className="text-sm text-[var(--muted)]">
          Put a photo on the colour row you are adding. Do not use Shared photographs below for a single new colour.
        </p>
        <input type="hidden" name="variantsJson" value={serializeVariants(rows)} />
        {rows.map((row, i) => (
          <div key={row.uid || row.id || `new-${i}`} className="grid gap-3 border-t border-[var(--line)] pt-3 md:grid-cols-[auto_1fr_1fr_5rem_auto] md:items-end">
            <label className="block text-sm">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">Swatch</span>
              <input
                type="color"
                value={swatchHex(row.color, row.hex)}
                onChange={(e) => {
                  const hex = e.target.value;
                  setRows((r) => r.map((x, j) => (j === i ? { ...x, hex } : x)));
                }}
                className="mt-2 h-11 w-14 cursor-pointer border border-[var(--line)] bg-[var(--ivory)] p-1"
              />
            </label>
            <label className="block text-sm">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">Colour name</span>
              <input
                required
                value={row.color}
                onChange={(e) => {
                  const color = e.target.value;
                  setRows((r) => r.map((x, j) => (j === i ? { ...x, color } : x)));
                }}
                placeholder="Ruby"
                className="mt-2 min-h-11 w-full border border-[var(--line)] bg-[var(--ivory)] px-3"
              />
            </label>
            <label className="block text-sm">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">SKU</span>
              <input
                value={row.sku}
                onChange={(e) => {
                  const sku = e.target.value;
                  setRows((r) => r.map((x, j) => (j === i ? { ...x, sku } : x)));
                }}
                placeholder="blank = from name"
                className="mt-2 min-h-11 w-full border border-[var(--line)] bg-[var(--ivory)] px-3"
              />
            </label>
            <label className="block text-sm">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">Stock</span>
              <input
                type="number"
                min={0}
                value={row.stock}
                onChange={(e) => {
                  const stock = Number(e.target.value);
                  setRows((r) => r.map((x, j) => (j === i ? { ...x, stock } : x)));
                }}
                className="mt-2 min-h-11 w-full border border-[var(--line)] bg-[var(--ivory)] px-3"
              />
            </label>
            <button type="button" onClick={() => removeRow(i)} className="min-h-11 text-sm underline">
              Remove
            </button>
            <div className="md:col-span-5">
              <PhotoField
                label={`Photos for ${row.color || "this colour"} only`}
                onFiles={(files) => {
                  const uid = row.uid || "";
                  setPhotosByUid((prev) => ({ ...prev, [uid]: files }));
                }}
              />
            </div>
            {row.images?.length ? (
              <div className="flex flex-wrap gap-2 md:col-span-5">
                {row.images.map((img) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={img.id} src={img.url} alt="" className="h-16 w-12 object-cover" />
                ))}
              </div>
            ) : null}
          </div>
        ))}
        <button type="button" onClick={addRow} className="min-h-11 border border-[var(--forest)] px-4 text-sm">
          Add colour
        </button>
      </fieldset>
    );
  },
);
