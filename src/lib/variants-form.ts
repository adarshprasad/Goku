export type VariantDraft = {
  id?: string;
  color: string;
  hex: string;
  sku: string;
  stock: number;
};

export function serializeVariants(rows: VariantDraft[]) {
  return JSON.stringify(
    rows.map((r) => ({
      id: r.id || "",
      color: r.color,
      hex: r.hex,
      sku: r.sku,
      stock: Number(r.stock) || 0,
    })),
  );
}

export function parseVariantsJson(formData: FormData): VariantDraft[] {
  const raw = String(formData.get("variantsJson") || "").trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.map((row) => {
          const r = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
          return {
            id: String(r.id || ""),
            color: String(r.color || ""),
            hex: String(r.hex || "#284232"),
            sku: String(r.sku || ""),
            stock: Math.max(0, Math.floor(Number(r.stock) || 0)),
          };
        });
      }
    } catch {
      // fall through to legacy field names
    }
  }
  const ids = formData.getAll("variantId").map(String);
  const colors = formData.getAll("variantColor").map(String);
  const hexes = formData.getAll("variantHex").map(String);
  const skus = formData.getAll("variantSku").map(String);
  const stocks = formData.getAll("variantStock").map(String);
  const count = Math.max(ids.length, colors.length);
  return Array.from({ length: count }, (_, i) => ({
    id: ids[i] || "",
    color: colors[i] || "",
    hex: hexes[i] || "#284232",
    sku: skus[i] || "",
    stock: Math.max(0, Math.floor(Number(stocks[i] || 0))),
  }));
}

/** Shared gallery uses field "photos". Colour rows use variantPhotos_0, _1, … in form order. */
export function variantIdForPhotoField(field: string, variantIds: string[]): { variantId: string | null; error?: string } {
  if (!field || field === "photos") return { variantId: null };
  const match = /^variantPhotos_(\d+)$/.exec(field);
  if (!match) return { variantId: null, error: "Unknown photo field." };
  const index = Number(match[1]);
  const variantId = variantIds[index];
  if (!variantId) return { variantId: null, error: `No colour at position ${index + 1} to attach that photo.` };
  return { variantId };
}

export function parseImageAssignments(formData: FormData): Record<string, string> {
  const raw = String(formData.get("imageVariantsJson") || "").trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return Object.fromEntries(Object.entries(parsed).map(([k, v]) => [k, String(v ?? "")]));
      }
    } catch {
      // fall through
    }
  }
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("imageVariant_") || typeof value !== "string") continue;
    out[key.slice("imageVariant_".length)] = value;
  }
  return out;
}
